from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count, Q
from django.db.models.functions import Coalesce
from django.contrib.auth import get_user_model

from apps.users.serializers import UserSerializer
from apps.task.models import UserChallengeProgress
from .serializers import LeaderboardUserSerializer

User = get_user_model()


class UserDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        top_users = list(
            User.objects.select_related("profile")
            .exclude(id=user.id)
            .annotate(
                total_points=Coalesce("profile__total_points", 0),
                global_rank=Coalesce("profile__global_rank", 0),
            )
            .order_by("-total_points", "username")[:3]
        )

        # 2. Рахуємо ЗАГАЛЬНУ кількість виконаних челенджів поточного користувача
        total_completed = UserChallengeProgress.objects.filter(
            user=user, 
            status="completed"
        ).count()

        # 3. Отримуємо топ-3 мов користувача за виконаними задачами
        top_languages = []
        if total_completed > 0:
            languages_query = UserChallengeProgress.objects.filter(
                user=user, 
                status="completed"
            ).values(
                "challenge__language"
            ).annotate(
                count=Count("challenge__language")
            ).order_by("-count")[:3]

            for lang in languages_query:
                name = lang["challenge__language"]
                count = lang["count"]
                percentage = round((count / total_completed) * 100)
                
                top_languages.append({
                    "language": name,
                    "value": percentage
                })

        # 4. Активні челенджі (які користувач БРАВ у роботу, але ще НЕ створив статус completed)
        # Отримуємо останні 2 активні таски
        active_progress = UserChallengeProgress.objects.filter(
            user=user,
            status__in=["in_progress", "failed"]
        ).select_related("challenge")[:2]
        
        # Формуємо список активних челенджів для фронтенду
        active_challenges = []
        for progress in active_progress:
            active_challenges.append({
                "id": progress.challenge.id,
                "title": progress.challenge.title,
                "description": progress.challenge.description,
                "language": progress.challenge.language,
                "status": progress.status
                # додавай сюди будь-які інші потрібні поля челенджу
            })

        # Збираємо до купи всі дані
        dashboard_data = {
            "user": UserSerializer(user).data,
            "top_users": LeaderboardUserSerializer(top_users, many=True).data,
            "top_languages": top_languages,
            "active_challenges": active_challenges,  # Тепер фронт зможе розмапити реальні таски!
        }
        
        return Response(dashboard_data)