# auth_views.py (core/api/).
#*Імпорт модулів.
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.views.decorators.csrf import ensure_csrf_cookie
from django.http import JsonResponse
from core.permissions.permissions import BannedUser


#Перевірка CSRF cookie.
@api_view (["GET"])
@ensure_csrf_cookie
@permission_classes ([AllowAny])
def csrf_check (request):
    return JsonResponse ({"detail": "CSRF cookie set"})

#Перевірка сесії.
@api_view (["GET"])
@permission_classes ([AllowAny])
def check_session (request):
    if not request.user.is_authenticated:
        return Response ({"authenticated": False})

    is_banned = BannedUser.objects.filter (
        user = request.user, 
        active = True
    ).exists()

    if is_banned:
        return Response ({
            "authenticated": True,
            "banned": True,
            "redirect": "/banned"
        })

    return Response ({
        "authenticated": True,
        "banned": False
    })

"""
4. На фронтенді (React)
У місці, де ти перевіряєш сесію (check_session), роби так:
TypeScriptconst checkAuth = async () => {
    try {
        const res = await axios.get('/user/check-session/');
        
        if (res.data.banned) {
            window.location.href = '/ban';   // або navigate('/ban')
            return;
        }

        // нормальний користувач
        setIsAuthenticated(true);
    } catch (err) {
        setIsAuthenticated(false);
    }
};

Додатково (дуже рекомендую):
Створи middleware, щоб автоматично редиректило забанених користувачів на /ban при кожному запиті. Але для початку вистачить перевірки в check_session + CurrentUserView.
Хочеш, щоб я зробив повний варіант з middleware?
Або залишити тільки через check_session + permission? Скажи, як зручніше.
"""