#!/usr/bin/env python
import os
import sys
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'learnova.settings')
django.setup()

from apps.users.models import User
from apps.courses.models import Course, Lecture, Category, Enrollment

# Clear existing data (optional)
print("Creating seed data...")

# Create instructor
instructor, created = User.objects.get_or_create(
    username='instructor1',
    defaults={
        'email': 'instructor@learnova.com',
        'role': 'instructor',
        'first_name': 'Olivia',
        'last_name': 'Blue'
    }
)
if created:
    instructor.set_password('password123')
    instructor.save()
    print(f"✓ Created instructor: {instructor.username}")
else:
    print(f"✓ Instructor already exists: {instructor.username}")

# Create student
student, created = User.objects.get_or_create(
    username='student1',
    defaults={
        'email': 'student@learnova.com',
        'role': 'student',
        'first_name': 'Alex',
        'last_name': 'Morgan'
    }
)
if created:
    student.set_password('password123')
    student.save()
    print(f"✓ Created student: {student.username}")
else:
    print(f"✓ Student already exists: {student.username}")

# Create categories
categories = [
    {'name': 'UI/UX Design', 'slug': 'ui-ux-design'},
    {'name': 'JavaScript', 'slug': 'javascript'},
    {'name': 'Data Structures', 'slug': 'data-structures'},
]

cat_objects = {}
for cat_data in categories:
    cat, created = Category.objects.get_or_create(**cat_data)
    cat_objects[cat_data['slug']] = cat
    if created:
        print(f"✓ Created category: {cat.name}")

# Create courses
courses_data = [
    {
        'title': 'UI/UX Design Masterclass',
        'description': 'Learn the complete UI/UX design process from research to prototyping.',
        'category_slug': 'ui-ux-design',
        'price': 49.99,
    },
    {
        'title': 'JavaScript Fundamentals',
        'description': 'Master core JavaScript from variables to async/await.',
        'category_slug': 'javascript',
        'price': 39.99,
    },
    {
        'title': 'Data Structures & Algorithms',
        'description': 'Essential CS fundamentals for technical interviews.',
        'category_slug': 'data-structures',
        'price': 59.99,
    },
]

courses = []
for course_data in courses_data:
    cat_slug = course_data.pop('category_slug')
    course, created = Course.objects.get_or_create(
        title=course_data['title'],
        instructor=instructor,
        defaults={
            'description': course_data['description'],
            'category': cat_objects[cat_slug],
            'status': 'published',
            'price': course_data['price'],
        }
    )
    courses.append(course)
    if created:
        print(f"✓ Created course: {course.title}")

# Create lectures for first course
lecture_titles = [
    'Introduction to UI/UX Design',
    'What is Design Thinking?',
    'The Design Thinking Process',
    'Empathize Stage',
    'Define Stage',
    'Ideate Stage'
]

for i, title in enumerate(lecture_titles, 1):
    lecture, created = Lecture.objects.get_or_create(
        course=courses[0],
        order=i,
        defaults={
            'title': title,
            'video_url': 'https://www.w3schools.com/html/mov_bbb.mp4',
            'is_published': True,
            'duration_seconds': i * 120,
        }
    )
    if created:
        print(f"✓ Created lecture: {lecture.title}")

# Create enrollments
for course in courses[:2]:
    enrollment, created = Enrollment.objects.get_or_create(
        student=student,
        course=course
    )
    if created:
        print(f"✓ Enrolled {student.username} in {course.title}")

print("\n✅ Seed data complete!")
print(f"Student Login: {student.username} / password123")
print(f"Instructor Login: {instructor.username} / password123")
