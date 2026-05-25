from rest_framework import serializers
from .models import LectureProgress


class LectureProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = LectureProgress
        fields = ['id', 'lecture', 'completed', 'last_position_seconds', 'updated_at']
        read_only_fields = ['student']
