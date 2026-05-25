from rest_framework import generics, permissions
from rest_framework.response import Response
from .models import LectureProgress
from .serializers import LectureProgressSerializer
from apps.courses.models import Lecture, Enrollment, Course


class UpdateProgressView(generics.CreateAPIView):
    serializer_class = LectureProgressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        lecture = Lecture.objects.get(pk=self.request.data.get('lecture'))
        obj, _ = LectureProgress.objects.update_or_create(
            student=self.request.user,
            lecture=lecture,
            defaults={
                'completed': self.request.data.get('completed', False),
                'last_position_seconds': self.request.data.get('last_position_seconds', 0),
            }
        )
        return obj


class CourseProgressView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, course_pk):
        course = Course.objects.get(pk=course_pk)
        total = course.lectures.count()
        completed = LectureProgress.objects.filter(
            student=request.user,
            lecture__course=course,
            completed=True
        ).count()
        percent = int((completed / total) * 100) if total > 0 else 0
        return Response({'total': total, 'completed': completed, 'percent': percent})
