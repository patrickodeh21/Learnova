from django.db import models
from apps.users.models import User
from apps.courses.models import Lecture


class LectureProgress(models.Model):
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='lecture_progress')
    lecture = models.ForeignKey(Lecture, on_delete=models.CASCADE, related_name='progress')
    completed = models.BooleanField(default=False)
    last_position_seconds = models.IntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('student', 'lecture')
        db_table = 'progress_lectureprogress'
