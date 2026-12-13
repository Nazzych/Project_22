# views.py (user/dashboard/).
#*Підключення бібліотек.
from rest_framework import serializers
from django.contrib.auth import get_user_model
from apps.users.serializers import ProfileSerializer

#*Отримання користувача.
User = get_user_model()


#Деф для топ-3 користувачів.
class LeaderboardUserSerializer (serializers.ModelSerializer):
    profile = ProfileSerializer (read_only = True)

    class Meta:
        model = User
        fields = ["id", "username", "first_name", "last_name", "profile"]