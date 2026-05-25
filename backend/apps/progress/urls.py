from django.urls import path
from .views import UpdateProgressView, CourseProgressView

urlpatterns = [
    path('update/', UpdateProgressView.as_view(), name='update-progress'),
    path('course/<int:course_pk>/', CourseProgressView.as_view(), name='course-progress'),
]
