from django.http import HttpResponseRedirect
from apps.dashboard.models import BannedUser


class BanMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # === ШЛЯХИ, ЯКІ ЗАВЖДИ ДОЗВОЛЕНІ ===
        always_allowed = [
            '/ban/', '/banned/',
            '/user/logout/',
            '/user/check-session/',
            '/user/check-csrf/',
            '/user/me/',
            '/static/',
        ]

        # OAuth callback-и
        oauth_paths = [
            '/user/auth/google/',
            '/user/auth/github/',
            '/user/auth/google/callback/',
            '/user/auth/github/callback/',
            '/user/login/',
        ]

        if any(request.path.startswith(p) for p in always_allowed + oauth_paths):
            return self.get_response(request)

        # Перевірка бана
        if request.user.is_authenticated:
            ban = BannedUser.objects.filter(user=request.user, active=True).first()

            if ban:
                return HttpResponseRedirect('http://localhost:3000/banned/')

        return self.get_response(request)