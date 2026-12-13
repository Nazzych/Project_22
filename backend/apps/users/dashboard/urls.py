# urls.py (user/dashboard/).
#*Підключення бібліотек.
from django.urls import path
from .views import UserDashboardView


#Налаштування силок.
urlpatterns = [
    path ("dashboard/", UserDashboardView.as_view(), name = "user-dashboard")
]