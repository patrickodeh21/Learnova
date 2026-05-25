from django.contrib import admin
from .models import LectureProgress


@admin.register(LectureProgress)
class LectureProgressAdmin(admin.ModelAdmin):
    list_display = ['student', 'lecture', 'completed', 'last_position_seconds', 'updated_at']
    list_filter = ['completed', 'lecture__course', 'updated_at']
    search_fields = ['student__username', 'lecture__title', 'lecture__course__title']
    readonly_fields = ('updated_at',)
