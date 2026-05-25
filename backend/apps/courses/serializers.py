from rest_framework import serializers
from .models import Course, Lecture, Resource, Enrollment, Category
from apps.users.serializers import UserSerializer


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug']


class ResourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resource
        fields = ['id', 'title', 'file', 'file_type']


class LectureSerializer(serializers.ModelSerializer):
    resources = ResourceSerializer(many=True, read_only=True)

    class Meta:
        model = Lecture
        fields = ['id', 'title', 'video_file', 'video_url', 'duration_seconds', 'order', 'is_published', 'resources']


class CourseListSerializer(serializers.ModelSerializer):
    instructor = UserSerializer(read_only=True)
    lecture_count = serializers.ReadOnlyField()
    student_count = serializers.ReadOnlyField()

    class Meta:
        model = Course
        fields = ['id', 'title', 'description', 'thumbnail', 'status', 'price',
                  'instructor', 'lecture_count', 'student_count', 'category', 'created_at']


class CourseDetailSerializer(CourseListSerializer):
    lectures = LectureSerializer(many=True, read_only=True)

    class Meta(CourseListSerializer.Meta):
        fields = CourseListSerializer.Meta.fields + ['lectures']


class EnrollmentSerializer(serializers.ModelSerializer):
    course = CourseListSerializer(read_only=True)
    course_id = serializers.PrimaryKeyRelatedField(
        queryset=Course.objects.all(), source='course', write_only=True
    )

    class Meta:
        model = Enrollment
        fields = ['id', 'course', 'course_id', 'enrolled_at']
