# urls.py (backend).
from django.shortcuts import redirect
from django.urls import path, include
#* from django.contrib import admin

urlpatterns = [
    #* path ("admin/", admin.site.urls),
    path ("user/", include ("apps.users.urls")),
    path ("project/", include ("apps.projects.urls")),
    path ("task/", include ("apps.task.urls")),
    path ("course/", include ("apps.courses.urls")),
    path ("forum/", include ("apps.forum.urls")),
    path ("banned/", lambda r: redirect ("/banned"), name = "ban_page"),
    path ("admin/", include ("apps.dashboard.urls")),
]
