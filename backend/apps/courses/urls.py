from django.urls import path
from .views import (
    CourseListCreateView, CourseDetailView, InstructorCoursesView,
    LectureCreateView, LectureDetailView, EnrollView, MyEnrollmentsView
)

urlpatterns = [
    path('', CourseListCreateView.as_view(), name='course-list-create'),
    path('<int:pk>/', CourseDetailView.as_view(), name='course-detail'),
    path('instructor/my-courses/', InstructorCoursesView.as_view(), name='instructor-courses'),
    path('<int:course_pk>/lectures/', LectureCreateView.as_view(), name='lecture-create'),
    path('lectures/<int:pk>/', LectureDetailView.as_view(), name='lecture-detail'),
    path('enroll/', EnrollView.as_view(), name='enroll'),
    path('my-enrollments/', MyEnrollmentsView.as_view(), name='my-enrollments'),
]
