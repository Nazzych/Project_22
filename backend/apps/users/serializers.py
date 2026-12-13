# serializers.py (user).
from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Profile
from apps.dashboard.models import BannedUser

class ProfileSerializer (serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = ["address", "youtube", "linkedin", "twitter", "git", "bio", "avatar_url", "global_rank", "total_points", "problems_solved", "current_streak"]

class UserSerializer (serializers.ModelSerializer):
    profile = ProfileSerializer (read_only = True)
    ban_info = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "first_name", "last_name", "username", "email", "date_joined", "is_staff", "is_superuser", "profile", "ban_info"]
        read_only_fields = ["id", "date_joined", "is_staff", "is_superuser"]

    def get_ban_info (self, obj):
        ban = getattr (obj, "ban_info", None)
        if ban and ban.active:
            return {
                "reason": ban.reason,
                "is_permanent": ban.is_permanent,
                "banned_until": ban.expires_at.isoformat() if ban.expires_at else None,
            }
        return None
