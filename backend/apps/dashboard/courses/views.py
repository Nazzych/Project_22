# views.py (apps/dashboard/courses/).
#*Підключення бібліотек.
from django.shortcuts import get_object_or_404
from django.db import models, transaction
from rest_framework.pagination import PageNumberPagination
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import viewsets, status, filters
from apps.courses.models import Course, Lesson
from ..permissions import IsAdminOrReadOnly
from ..models import AuditLog
from .serializers import (
    CourseListSerializer, 
    CourseDetailSerializer, 
    CourseCreateUpdateSerializer,
    LessonSerializer
)
import logging

#Клас пагінації для курсів.
class AdminCoursePagination (PageNumberPagination):
    page_size = 15
    page_size_query_param = "page_size"
    max_page_size = 50

#Клас для керування курсами в адмінці.
class CourseViewSet (viewsets.ModelViewSet):
    """ViewSet для керування курсами в адмінці"""
    queryset = Course.objects.select_related ("author").prefetch_related ("lessons").all()
    permission_classes = [IsAdminOrReadOnly]
    pagination_class = AdminCoursePagination
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["title", "category"]
    ordering = ["-created_at"]

    def get_serializer_class (self):
        if self.action == "list":
            return CourseListSerializer
        if self.action == "retrieve":
            return CourseDetailSerializer
        return CourseCreateUpdateSerializer  #? create, update, partial_update

    def perform_create (self, serializer):
        course = serializer.save (author = self.request.user)
        AuditLog.objects.create (
            admin = self.request.user,
            action = "create",
            target_model = "Course",
            target_id = course.id,
            details = {"title": course.title},
            ip_address = self.request.META.get ("REMOTE_ADDR")
        )

    def perform_destroy (self, instance):
        title = instance.title
        instance_id = instance.id
        instance.delete()

        AuditLog.objects.create (
            admin = self.request.user,
            action = "delete",
            target_model = "Course",
            target_id = instance_id,
            details = {"title": title}
        )

    # ==================== СТВОРЕННЯ НОВИХ УРОКІВ ====================
    @action (detail = True, methods = ["POST"], url_path = "lessons")
    def lessons (self, request, pk = None):
        """Створення урока"""
        course = self.get_object()
        lessons_data = request.data

        if not isinstance (lessons_data, list):
            logging.getLogger (__name__).error ("lessons POST expected list, got: %s (type: %s)", lessons_data, type (lessons_data))
            return Response ({"type": "error", "message": "Expected a list of lessons"}, status = status.HTTP_400_BAD_REQUEST)

        result = []
        with transaction.atomic():
            max_order = Lesson.objects.filter (course = course).aggregate (
                models.Max ("order")
            )["order__max"] or 0

            current_order = max_order + 1

            for item in lessons_data:
                item.pop ("id", None)
                requested_order = item.pop ("order", None)

                if requested_order is not None:
                    try:
                        requested_order = int (requested_order)
                    except (TypeError, ValueError):
                        return Response ({"type": "error", "message": "Invalid 'order' value"}, status = status.HTTP_400_BAD_REQUEST)

                    if requested_order < 1:
                        requested_order = 1
                    if requested_order > (max_order + 1):
                        requested_order = max_order + 1

                    self._shift_lesson_range (course, requested_order, max_order, 1)
                    current_order_for_item = requested_order
                    max_order += 1
                else:
                    current_order_for_item = current_order

                serializer = LessonSerializer (data = item)
                if serializer.is_valid():
                    serializer.save (course = course, order = current_order_for_item)
                    result.append (serializer.data)
                    if requested_order is None:
                        current_order += 1
                else:
                    logging.getLogger (__name__).error ("lessons POST serializer invalid for item %s -> %s", item, serializer.errors)
                    return Response ({"type": "error", "errors": serializer.errors}, status = status.HTTP_400_BAD_REQUEST)

            try:
                self._force_reorder_lessons (course)
            except Exception:
                logging.getLogger (__name__).exception ("Failed to force reorder lessons after create for course %s", course.id)

        return Response ({
            "type": "success",
            "message": f"{len (result)} lessons created successfully",
            "lessons": result
        }, status = status.HTTP_201_CREATED)

    # ==================== ПОВНЕ ОНОВЛЕННЯ УРОКІВ ====================
    @action(detail=True, methods=["PUT"], url_path="lessons-update")
    def update_lessons(self, request, pk=None):
        """Повне оновлення всіх уроків із захистом від UNIQUE constraint в SQLite"""
        course = self.get_object()
        lessons_data = request.data

        if not isinstance(lessons_data, list):
            return Response({"type": "error", "message": "Expected a list of lessons"}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            # КРОК 1: Тимчасово скидаємо order всіх існуючих уроків у великі значення (наприклад, +1000)
            # Це повністю звільняє індекси 1, 2, 3... для нових та оновлених уроків
            existing_lessons = Lesson.objects.filter(course=course)
            for lesson in existing_lessons:
                lesson.order += 1000
                lesson.save(update_fields=['order'])

            # КРОК 2: Записуємо нові значення, надіслані з фронтенду
            for index, item in enumerate(lessons_data, start=1):
                lesson_id = item.get("id")
                # Гарантуємо, що порядок буде чітким відповідно до позиції в масиві з фронту
                item['order'] = index 

                if lesson_id:
                    lesson = get_object_or_404(Lesson, id=lesson_id, course=course)
                    serializer = LessonSerializer(lesson, data=item, partial=True)
                else:
                    serializer = LessonSerializer(data=item)

                if serializer.is_valid():
                    serializer.save(course=course)
                else:
                    return Response({
                        "type": "error",
                        "message": "Validation error during mass update",
                        "errors": serializer.errors
                    }, status=status.HTTP_400_BAD_REQUEST)

        # Повертаємо чистий відсортований список
        final_lessons = Lesson.objects.filter(course=course).order_by("order")
        final_serializer = LessonSerializer(final_lessons, many=True)

        return Response({
            "type": "success",
            "message": "Lessons updated successfully",
            "lessons": final_serializer.data
        }, status=status.HTTP_200_OK)
    def _force_reorder_lessons(self, course):
        """Перераховує порядок усіх уроків (1, 2, 3...)"""
        lessons = list(course.lessons.all().order_by('order'))
        
        for new_order, lesson in enumerate(lessons, start=1):
            if lesson.order != new_order:
                Lesson.objects.filter(id=lesson.id).update(order=new_order)
    def _shift_lesson_range (self, course, start, end, delta):
        """Shift lesson orders in [start, end] by delta safely to avoid unique constraint errors.
        If delta > 0, update from end->start. If delta < 0, update from start->end."""
        if delta == 0 or start > end:
            return

        if delta > 0:
            qs = Lesson.objects.filter (course = course, order__gte = start, order__lte = end).order_by ("-order")
        else:
            qs = Lesson.objects.filter (course = course, order__gte = start, order__lte = end).order_by ("order")

        for lesson in qs.select_for_update():
            Lesson.objects.filter (id = lesson.id).update (order = lesson.order + delta)

#Видалення уроку з курсу.
    @action (detail = True, methods = ["DELETE"], url_path = "lessons/(?P<lesson_id>\\d+)")
    def delete_lesson (self, request, pk = None, lesson_id = None):
        """Видаляє урок з курсу за його ID."""
        course = self.get_object()
        lesson = get_object_or_404 (Lesson, id = lesson_id, course = course)
        lesson.delete()
        # After deletion, ensure orders are contiguous
        try:
            self._force_reorder_lessons(course)
        except Exception:
            logging.getLogger(__name__).exception("Failed to reorder lessons after delete for course %s", course.id)

        return Response ({
            "type": "success",
            "message": f"Lesson with id {lesson_id} deleted successfully"
        }, status = status.HTTP_204_NO_CONTENT)