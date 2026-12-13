# models.py (courses/).
#*Підключення бібліотек.
from django.core.exceptions import PermissionDenied
from django.db.models.signals import post_delete
from django.db import models, transaction
from django.dispatch import receiver
from django.conf import settings


#Клас рівня для курсу.
class CourseLevel (models.TextChoices):
    BEGINNER = "beginner", "Beginner"
    INTERMEDIATE = "intermediate", "Intermediate"
    ADVANCED = "advanced", "Advanced"

#Клас категорії для курсу.
class Category(models.TextChoices):
    PROGRAMMING = "programming", "Programming"
    WEB = "web", "Web Development"
    MOBILE = "mobile", "Mobile Development"
    DATA = "data", "Data Science"
    ALGO = "algo", "Algorithms & Data Structures"
    DEVOPS = "devops", "DevOps & Infrastructure"
    OTHER = "other", "Other"

#Клас курсу.
class Course (models.Model):
    author = models.ForeignKey (settings.AUTH_USER_MODEL, on_delete = models.CASCADE, related_name = "courses")
    title = models.CharField (max_length = 255)
    description = models.TextField()
    tags = models.CharField (max_length = 255, null = True, blank = True)
    points = models.PositiveIntegerField (default = 0)
    level = models.CharField (max_length = 20, choices = CourseLevel.choices, default = CourseLevel.BEGINNER)
    category = models.CharField (max_length = 100, choices = Category.choices, default = Category.OTHER)
    image = models.URLField (null = True, blank = True)
    created_at = models.DateTimeField (auto_now_add = True)
    updated_at = models.DateTimeField (auto_now = True)

    class Meta:
        ordering = ["-created_at"]

    def __str__ (self):
        return self.title

    def get_available_lessons (self, user):
        lessons = self.lessons.all()
        if not lessons.exists() and not user.is_staff:
            raise PermissionDenied ("This course in work.")
        return lessons

#Клас уроку.
class Lesson (models.Model):
    course = models.ForeignKey (Course, on_delete = models.CASCADE, related_name = "lessons")
    title = models.CharField (max_length = 255)
    content = models.TextField()
    order = models.PositiveIntegerField()
    url = models.URLField (null = True, blank = True)
    created_at = models.DateTimeField (auto_now_add = True)
    updated_at = models.DateTimeField (auto_now = True)

    class Meta:
        ordering = ["order"]
        unique_together = ("course", "order")

    def __str__ (self):
        return f"{self.course.title} - {self.title}"

    def save(self, *args, **kwargs):
            """Просте автопризначення черговості лише для нових уроків"""
            if self.pk is None:
                if self.order is None or self.order == 0:
                    max_order = Lesson.objects.filter(course=self.course).aggregate(
                        models.Max('order')
                    )['order__max'] or 0
                    self.order = max_order + 1
            super().save(*args, **kwargs)

    @receiver(post_delete, sender='courses.Lesson')
    def reorder_lessons_on_delete(sender, instance, **kwargs):
        """При видаленні уроку просто зсуваємо наступні без колізій"""
        with transaction.atomic():
            # Сортуємо за зростанням, щоб SQLite оновлювала їх послідовно
            lessons_to_update = Lesson.objects.filter(
                course=instance.course,
                order__gt=instance.order
            ).order_by('order')
            
            for lesson in lessons_to_update:
                lesson.order -= 1
                lesson.save(update_fields=['order'])

#Клас прогресу курсу.
class UserLessonProgress (models.Model):
    user = models.ForeignKey (settings.AUTH_USER_MODEL, on_delete = models.CASCADE, related_name = "lesson_progress")
    lesson = models.ForeignKey (Lesson, on_delete = models.CASCADE, related_name = "progress")
    is_unlocked = models.BooleanField (default = False)
    is_completed = models.BooleanField (default = False)
    completed_at = models.DateTimeField (null = True, blank = True)

    class Meta:
        unique_together = ("user", "lesson")

    def __str__ (self):
            return f"{self.user.username} - {self.lesson.title}"