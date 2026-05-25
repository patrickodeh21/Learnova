from django.contrib import admin
from .models import Category, Course, Lecture, Resource, Enrollment


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug']
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ['title', 'instructor', 'status', 'price', 'created_at']
    list_filter = ['status', 'category', 'created_at']
    search_fields = ['title', 'description', 'instructor__username']
    fieldsets = (
        ('Course Info', {'fields': ('title', 'description', 'instructor', 'category')}),
        ('Media', {'fields': ('thumbnail',)}),
        ('Publishing', {'fields': ('status', 'price')}),
        ('Timestamps', {'fields': ('created_at', 'updated_at')}),
    )
    readonly_fields = ('created_at', 'updated_at')


@admin.register(Lecture)
class LectureAdmin(admin.ModelAdmin):
    list_display = ['title', 'course', 'order', 'is_published', 'created_at']
    list_filter = ['is_published', 'course', 'created_at']
    search_fields = ['title', 'course__title']
    fieldsets = (
        ('Lecture Info', {'fields': ('course', 'title', 'order')}),
        ('Video', {'fields': ('video_file', 'video_url', 'duration_seconds')}),
        ('Publishing', {'fields': ('is_published',)}),
        ('Timestamps', {'fields': ('created_at',)}),
    )
    readonly_fields = ('created_at',)


@admin.register(Resource)
class ResourceAdmin(admin.ModelAdmin):
    list_display = ['title', 'lecture', 'file_type']
    list_filter = ['file_type', 'lecture__course']
    search_fields = ['title', 'lecture__title']


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ['student', 'course', 'enrolled_at']
    list_filter = ['course', 'enrolled_at']
    search_fields = ['student__username', 'course__title']
    readonly_fields = ('enrolled_at',)
