# Learnova E-Learning Platform — Agent Build Plan

> **For Haiku 4.5:** Read this entire file before writing a single line of code. Follow the build order exactly. Every section is a contract — do not deviate from structure, naming, or stack decisions.

---

## 1. Project Overview

Build a fully functional e-learning platform called **Learnova** with two user roles: **Student** and **Instructor**. The platform allows students to browse courses, enroll, watch video lectures, and track progress. Instructors can create, edit, and publish courses with video uploads and downloadable resources.

**Design language (Learnova UI Design System):**

**Global / Base Colors:**
- Main background: `#0A0F1C`
- Secondary background: `#0D1422`
- Card background: `#111827`
- Elevated card/hover: `#1A2333`
- Border/divider: `#253044`

**Primary Brand (Amber System):**
- Primary amber: `#FFB703`
- Amber hover: `#FFC94D`
- Amber dark: `#CC8A00`

**Typography Colors:**
- Text primary: `#FFFFFF`
- Text secondary: `#CBD5E1`
- Text muted: `#94A3B8`
- Disabled text: `#64748B`

**Status Colors:**
- Success: `#22C55E`
- Warning: `#F59E0B`
- Error: `#EF4444`
- Info: `#3B82F6`

**Progress & Course Elements:**
- Progress background: `#253044`
- Progress fill: `#FFB703` (amber)
- Completed indicator: `#22C55E` (green)
- Course card hover: `#182033`

**Typography:**
- Font: DM Sans (Google Fonts)
- Weights: 400 (body), 500 (labels), 600 (section titles), 700 (headings)
- Border radius: 16px (cards), 12px (buttons), 10px (small elements)

**Layout:**
- Sidebar width: `220px`
- Mobile breakpoint: `768px`

---

## 2. Tech Stack (Fixed — Do Not Change)

| Layer | Choice |
|---|---|
| Backend | Django 4.2 + Django REST Framework |
| Frontend | React 18 + Vite |
| Database | PostgreSQL 15 |
| Media Storage | Cloudflare R2 (boto3 + django-storages) |
| Video Streaming | HLS via `django-hls-video` or serve .m3u8 from R2 |
| Auth | JWT via `djangorestframework-simplejwt` |
| Styling | Tailwind CSS v3 |
| HTTP Client | Axios |
| Routing | React Router v6 |
| State | React Context + useReducer |
| Containerization | Docker + Docker Compose |
| Web Server | Nginx (serves React build + proxies /api) |
| Process Manager | Gunicorn |

---

## 3. Repository Structure

```
learnova/
├── docker-compose.yml
├── .env.example
├── nginx/
│   └── default.conf
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── manage.py
│   ├── learnova/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── wsgi.py
│   │   └── asgi.py
│   └── apps/
│       ├── users/
│       │   ├── models.py
│       │   ├── serializers.py
│       │   ├── views.py
│       │   ├── urls.py
│       │   └── admin.py
│       ├── courses/
│       │   ├── models.py
│       │   ├── serializers.py
│       │   ├── views.py
│       │   ├── urls.py
│       │   └── admin.py
│       └── progress/
│           ├── models.py
│           ├── serializers.py
│           ├── views.py
│           └── urls.py
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/
        │   └── axios.js
        ├── context/
        │   └── AuthContext.jsx
        ├── components/
        │   ├── Sidebar.jsx
        │   ├── MobileSidebar.jsx
        │   ├── Navbar.jsx
        │   ├── CourseCard.jsx
        │   ├── ProgressBar.jsx
        │   ├── VideoPlayer.jsx
        │   └── ResourceItem.jsx
        └── pages/
            ├── Login.jsx
            ├── Register.jsx
            ├── StudentDashboard.jsx
            ├── CourseDetail.jsx
            ├── MyCourses.jsx
            ├── CourseBrowse.jsx
            ├── InstructorDashboard.jsx
            ├── CourseManager.jsx
            ├── LectureUpload.jsx
            └── NotFound.jsx
```

---

## 4. Docker Setup

### `docker-compose.yml`
```yaml
version: '3.9'

services:
  db:
    image: postgres:15
    restart: always
    env_file: .env
    environment:
      POSTGRES_DB: ${DB_NAME}
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql/data

  backend:
    build: ./backend
    restart: always
    env_file: .env
    depends_on:
      - db
    volumes:
      - ./backend:/app
      - media_volume:/app/media
    command: gunicorn learnova.wsgi:application --bind 0.0.0.0:8000 --workers 3

  frontend:
    build: ./frontend
    restart: always
    volumes:
      - frontend_build:/app/dist

  nginx:
    image: nginx:alpine
    restart: always
    ports:
      - "80:80"
    volumes:
      - ./nginx/default.conf:/etc/nginx/conf.d/default.conf
      - frontend_build:/usr/share/nginx/html
      - media_volume:/media
    depends_on:
      - backend
      - frontend

volumes:
  pgdata:
  media_volume:
  frontend_build:
```

### `nginx/default.conf`
```nginx
server {
    listen 80;

    location / {
        root /usr/share/nginx/html;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://backend:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        client_max_body_size 500M;
    }

    location /media/ {
        alias /media/;
    }
}
```

### `backend/Dockerfile`
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
```

### `frontend/Dockerfile`
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM alpine:latest
COPY --from=builder /app/dist /app/dist
VOLUME /app/dist
CMD ["sh", "-c", "cp -r /app/dist/* /dist/"]
```

### `.env.example`
```
SECRET_KEY=your-secret-key-here
DEBUG=False
ALLOWED_HOSTS=localhost,127.0.0.1,yourdomain.com

DB_NAME=learnova
DB_USER=learnova
DB_PASSWORD=strongpassword
DB_HOST=db
DB_PORT=5432

R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=learnova-media
R2_ENDPOINT_URL=https://<account_id>.r2.cloudflarestorage.com

CORS_ALLOWED_ORIGINS=http://localhost:5173,https://yourdomain.com
```

---

## 5. Backend — Django

### `backend/requirements.txt`
```
Django==4.2
djangorestframework==3.15
djangorestframework-simplejwt==5.3
django-cors-headers==4.3
django-storages==1.14
boto3==1.34
Pillow==10.3
gunicorn==21.2
psycopg2-binary==2.9
python-decouple==3.8
```

### `learnova/settings.py` (key sections)

```python
from decouple import config
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
SECRET_KEY = config('SECRET_KEY')
DEBUG = config('DEBUG', default=False, cast=bool)
ALLOWED_HOSTS = config('ALLOWED_HOSTS', default='').split(',')

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'rest_framework_simplejwt',
    'corsheaders',
    'storages',
    'apps.users',
    'apps.courses',
    'apps.progress',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': config('DB_NAME'),
        'USER': config('DB_USER'),
        'PASSWORD': config('DB_PASSWORD'),
        'HOST': config('DB_HOST', default='db'),
        'PORT': config('DB_PORT', default='5432'),
    }
}

AUTH_USER_MODEL = 'users.User'

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.IsAuthenticated',
    ),
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 12,
}

CORS_ALLOWED_ORIGINS = config('CORS_ALLOWED_ORIGINS', default='').split(',')

# Cloudflare R2
DEFAULT_FILE_STORAGE = 'storages.backends.s3boto3.S3Boto3Storage'
AWS_ACCESS_KEY_ID = config('R2_ACCESS_KEY_ID')
AWS_SECRET_ACCESS_KEY = config('R2_SECRET_ACCESS_KEY')
AWS_STORAGE_BUCKET_NAME = config('R2_BUCKET_NAME')
AWS_S3_ENDPOINT_URL = config('R2_ENDPOINT_URL')
AWS_S3_FILE_OVERWRITE = False
AWS_DEFAULT_ACL = 'public-read'
MEDIA_URL = f"{config('R2_ENDPOINT_URL')}/{config('R2_BUCKET_NAME')}/"

STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
```

### `learnova/urls.py`
```python
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.users.urls')),
    path('api/courses/', include('apps.courses.urls')),
    path('api/progress/', include('apps.progress.urls')),
]
```

---

## 6. Backend — Models

### `apps/users/models.py`
```python
from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    ROLE_CHOICES = [('student', 'Student'), ('instructor', 'Instructor')]
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='student')
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
    bio = models.TextField(blank=True)

    def is_instructor(self):
        return self.role == 'instructor'
```

### `apps/courses/models.py`
```python
from django.db import models
from apps.users.models import User

class Category(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)

    def __str__(self):
        return self.name

class Course(models.Model):
    STATUS_CHOICES = [('draft', 'Draft'), ('published', 'Published')]
    instructor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='courses')
    title = models.CharField(max_length=255)
    description = models.TextField()
    thumbnail = models.ImageField(upload_to='thumbnails/')
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    price = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

    @property
    def lecture_count(self):
        return self.lectures.count()

    @property
    def student_count(self):
        return self.enrollments.count()

class Lecture(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='lectures')
    title = models.CharField(max_length=255)
    video_file = models.FileField(upload_to='lectures/videos/', blank=True, null=True)
    video_url = models.URLField(blank=True)  # fallback external URL
    duration_seconds = models.IntegerField(default=0)
    order = models.PositiveIntegerField(default=0)
    is_published = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f"{self.course.title} — {self.title}"

class Resource(models.Model):
    lecture = models.ForeignKey(Lecture, on_delete=models.CASCADE, related_name='resources')
    title = models.CharField(max_length=255)
    file = models.FileField(upload_to='resources/')
    file_type = models.CharField(max_length=10, blank=True)  # pdf, zip, etc.

    def __str__(self):
        return self.title

class Enrollment(models.Model):
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='enrollments')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='enrollments')
    enrolled_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('student', 'course')
```

### `apps/progress/models.py`
```python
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
```

---

## 7. Backend — Serializers

### `apps/users/serializers.py`
```python
from rest_framework import serializers
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    role = serializers.ChoiceField(choices=['student', 'instructor'])

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'password', 'role']

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 'avatar', 'bio']
```

### `apps/courses/serializers.py`
```python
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
```

### `apps/progress/serializers.py`
```python
from rest_framework import serializers
from .models import LectureProgress

class LectureProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = LectureProgress
        fields = ['id', 'lecture', 'completed', 'last_position_seconds', 'updated_at']
        read_only_fields = ['student']
```

---

## 8. Backend — Views

### `apps/users/views.py`
```python
from rest_framework import generics, permissions
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth import get_user_model
from .serializers import RegisterSerializer, UserSerializer

User = get_user_model()

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user
```

### `apps/users/urls.py`
```python
from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import RegisterView, MeView

urlpatterns = [
    path('register/', RegisterView.as_view()),
    path('login/', TokenObtainPairView.as_view()),
    path('token/refresh/', TokenRefreshView.as_view()),
    path('me/', MeView.as_view()),
]
```

### `apps/courses/views.py`
```python
from rest_framework import generics, permissions, status, filters
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .models import Course, Lecture, Resource, Enrollment
from .serializers import (
    CourseListSerializer, CourseDetailSerializer,
    LectureSerializer, ResourceSerializer, EnrollmentSerializer
)

class IsInstructor(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'instructor'

class IsInstructorOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.role == 'instructor'

class CourseListCreateView(generics.ListCreateAPIView):
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description', 'instructor__username']
    ordering_fields = ['created_at', 'price']

    def get_serializer_class(self):
        return CourseListSerializer

    def get_queryset(self):
        qs = Course.objects.filter(status='published')
        category = self.request.query_params.get('category')
        if category:
            qs = qs.filter(category__slug=category)
        return qs

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsInstructor()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        serializer.save(instructor=self.request.user)

class CourseDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Course.objects.all()
    permission_classes = [IsInstructorOrReadOnly]

    def get_serializer_class(self):
        return CourseDetailSerializer

class InstructorCoursesView(generics.ListAPIView):
    serializer_class = CourseListSerializer
    permission_classes = [IsInstructor]

    def get_queryset(self):
        return Course.objects.filter(instructor=self.request.user)

class LectureCreateView(generics.CreateAPIView):
    serializer_class = LectureSerializer
    permission_classes = [IsInstructor]

    def perform_create(self, serializer):
        course = Course.objects.get(pk=self.kwargs['course_pk'], instructor=self.request.user)
        serializer.save(course=course)

class LectureDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = LectureSerializer
    permission_classes = [IsInstructor]

    def get_queryset(self):
        return Lecture.objects.filter(course__instructor=self.request.user)

class EnrollView(generics.CreateAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(student=self.request.user)

class MyEnrollmentsView(generics.ListAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return self.request.user.enrollments.select_related('course').all()
```

### `apps/courses/urls.py`
```python
from django.urls import path
from .views import (
    CourseListCreateView, CourseDetailView, InstructorCoursesView,
    LectureCreateView, LectureDetailView, EnrollView, MyEnrollmentsView
)

urlpatterns = [
    path('', CourseListCreateView.as_view()),
    path('<int:pk>/', CourseDetailView.as_view()),
    path('instructor/my-courses/', InstructorCoursesView.as_view()),
    path('<int:course_pk>/lectures/', LectureCreateView.as_view()),
    path('lectures/<int:pk>/', LectureDetailView.as_view()),
    path('enroll/', EnrollView.as_view()),
    path('my-enrollments/', MyEnrollmentsView.as_view()),
]
```

### `apps/progress/views.py`
```python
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
```

### `apps/progress/urls.py`
```python
from django.urls import path
from .views import UpdateProgressView, CourseProgressView

urlpatterns = [
    path('update/', UpdateProgressView.as_view()),
    path('course/<int:course_pk>/', CourseProgressView.as_view()),
]
```

---

## 9. Frontend — Setup

### `frontend/package.json` (key deps)
```json
{
  "name": "learnova-frontend",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.0",
    "axios": "^1.6.0",
    "hls.js": "^1.5.0",
    "lucide-react": "^0.383.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "tailwindcss": "^3.4.0",
    "vite": "^5.0.0"
  }
}
```

### `frontend/tailwind.config.js`
```js
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          main: '#0A0F1C',
          secondary: '#0D1422',
          card: '#111827',
          'card-hover': '#1A2333',
          elevated: '#182033',
        },
        amber: {
          primary: '#FFB703',
          hover: '#FFC94D',
          dark: '#CC8A00',
          glow: 'rgba(255,183,3,0.25)',
        },
        text: {
          primary: '#FFFFFF',
          secondary: '#CBD5E1',
          muted: '#94A3B8',
          disabled: '#64748B',
        },
        border: {
          default: '#253044',
        },
        success: '#22C55E',
        warning: '#F59E0B',
        error: '#EF4444',
        info: '#3B82F6',
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        button: '12px',
        sm: '10px',
      },
      boxShadow: {
        soft: '0 4px 20px rgba(0,0,0,0.25)',
        medium: '0 8px 30px rgba(0,0,0,0.35)',
        strong: '0 12px 40px rgba(0,0,0,0.45)',
      }
    }
  },
  plugins: [],
}
```

### `frontend/src/index.css`
```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background-color: #0D0E1A;
  color: #FFFFFF;
  font-family: 'Inter', sans-serif;
}

::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-track { background: #13152A; }
::-webkit-scrollbar-thumb { background: #6C63FF; border-radius: 4px; }
```

### `frontend/src/api/axios.js`
```js
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401) {
      const refresh = localStorage.getItem('refresh_token');
      if (refresh) {
        try {
          const { data } = await axios.post('/api/auth/token/refresh/', { refresh });
          localStorage.setItem('access_token', data.access);
          err.config.headers.Authorization = `Bearer ${data.access}`;
          return axios(err.config);
        } catch {
          localStorage.clear();
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(err);
  }
);

export default api;
```

### `frontend/src/context/AuthContext.jsx`
```jsx
import { createContext, useContext, useReducer, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

const initialState = { user: null, loading: true };

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER': return { ...state, user: action.payload, loading: false };
    case 'LOGOUT': return { ...state, user: null, loading: false };
    case 'LOADING': return { ...state, loading: true };
    default: return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      api.get('/auth/me/').then(({ data }) => {
        dispatch({ type: 'SET_USER', payload: data });
      }).catch(() => {
        dispatch({ type: 'LOGOUT' });
      });
    } else {
      dispatch({ type: 'LOGOUT' });
    }
  }, []);

  const login = async (username, password) => {
    const { data } = await api.post('/auth/login/', { username, password });
    localStorage.setItem('access_token', data.access);
    localStorage.setItem('refresh_token', data.refresh);
    const me = await api.get('/auth/me/');
    dispatch({ type: 'SET_USER', payload: me.data });
    return me.data;
  };

  const logout = () => {
    localStorage.clear();
    dispatch({ type: 'LOGOUT' });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
```

---

## 10. Frontend — Components

### `src/components/Sidebar.jsx`
Render a fixed left sidebar (220px wide, hidden on mobile) with:
- Logo "Learnova" at top with gradient icon
- Nav items with `lucide-react` icons:
  - Dashboard → `/dashboard`
  - My Courses → `/my-courses`
  - Browse → `/browse`
  - Wishlist (static)
  - Certificates (static)
  - Messages (static)
  - Settings (static)
- Active state: `bg-navy-700 text-white border-l-2 border-accent-purple`
- Inactive state: `text-text-muted hover:text-white`
- User avatar + name at bottom above Logout
- Instructor-only: show "Course Manager" link

```jsx
// Sidebar uses useAuth() to get user.role
// Uses NavLink from react-router-dom for active class
// Full example structure:
const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/my-courses', icon: BookOpen, label: 'My Courses' },
  { to: '/browse', icon: Search, label: 'Browse' },
  { to: '/wishlist', icon: Heart, label: 'Wishlist' },
  { to: '/certificates', icon: Award, label: 'Certificates' },
  { to: '/messages', icon: MessageSquare, label: 'Messages' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];
```

### `src/components/MobileSidebar.jsx`
Bottom tab bar (fixed, visible only on mobile `md:hidden`):
- Show 5 icons: Home, My Courses, Browse, Wishlist, Profile
- Active tab: accent purple icon + label
- Height: 64px, background navy-800, border-top navy-600

### `src/components/Navbar.jsx`
Top bar (visible on mobile only, hidden on desktop where sidebar handles it):
- Logo left, search input center, notification bell + avatar right
- On desktop: top content area header with breadcrumbs and user greeting

### `src/components/CourseCard.jsx`
Props: `{ course, showProgress, progressPercent }`
- Thumbnail image (aspect-video, rounded-card)
- Course title (font-semibold)
- Instructor name (text-muted, small)
- If `showProgress`: render ProgressBar below
- Star rating placeholder
- Category badge top-right

### `src/components/ProgressBar.jsx`
Props: `{ percent, color }`
```jsx
// Thin bar, height 4px, background navy-600, fill accent-green or accent-purple
// Show percent label right-aligned above bar
```

### `src/components/VideoPlayer.jsx`
Props: `{ src, videoUrl, onTimeUpdate, onEnded }`
- Use `hls.js` if `src` ends in `.m3u8`, else use `<video>` directly
- On `timeupdate`: call parent with current time (debounced 5s)
- On `ended`: call parent to mark lecture complete
- Controls: native HTML5 video controls
- Style: `w-full aspect-video bg-black rounded-card`

```jsx
import Hls from 'hls.js';
import { useEffect, useRef } from 'react';

export default function VideoPlayer({ src, onTimeUpdate, onEnded }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (!src) return;
    const video = videoRef.current;
    if (src.includes('.m3u8') && Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(src);
      hls.attachMedia(video);
      return () => hls.destroy();
    }
  }, [src]);

  return (
    <video
      ref={videoRef}
      src={src?.includes('.m3u8') ? undefined : src}
      controls
      className="w-full aspect-video bg-black rounded-xl"
      onTimeUpdate={(e) => onTimeUpdate?.(e.target.currentTime)}
      onEnded={onEnded}
    />
  );
}
```

### `src/components/ResourceItem.jsx`
Props: `{ resource }`
- File icon (PDF/ZIP based on file_type)
- Title + file size
- Download button (anchor tag with download attribute)

---

## 11. Frontend — Pages

### `src/pages/Login.jsx`
- Centered card on dark background
- Learnova logo top
- Username + Password fields
- Submit button with purple gradient
- Link to Register
- On success: redirect based on `user.role` — student → `/dashboard`, instructor → `/instructor`

### `src/pages/Register.jsx`
- Same card style
- Fields: First name, Last name, Username, Email, Password
- Role selector: Student / Instructor toggle buttons
- On success: auto-login and redirect

### `src/pages/StudentDashboard.jsx`
Layout: Sidebar left + main content
Main content sections:
1. **Welcome header**: "Welcome back, {first_name} 👋" + subtitle
2. **Continue Learning** (horizontal scroll on mobile): last 3 enrolled courses with progress
3. **My Enrolled Courses**: list view with progress bars, instructor name, percent complete
4. **Recommended for You**: grid of 3-4 published courses (not enrolled)

Data calls:
```js
GET /api/courses/my-enrollments/       → enrolled courses
GET /api/progress/course/{id}/         → per-course progress
GET /api/courses/?limit=4              → recommendations
```

### `src/pages/CourseBrowse.jsx`
- Search bar top
- Category filter pills (horizontal scroll)
- Grid of CourseCard components (3 cols desktop, 2 tablet, 1 mobile)
- Pagination

### `src/pages/CourseDetail.jsx`
Two-column layout (desktop):
- **Left (65%)**: VideoPlayer + course info + Resources list
- **Right (35%)**: Course Content panel — list of lectures, clickable, shows duration, checkmark if completed

State: `activeLecture` (index), fetch progress on mount, update on lecture end.

```
GET /api/courses/{id}/           → course with lectures
GET /api/progress/course/{id}/   → student progress
POST /api/progress/update/       → mark lecture complete
```

Mobile: stacked — video top, course content below (collapsible accordion), resources at bottom.

### `src/pages/InstructorDashboard.jsx`
Layout: same sidebar (with instructor role check)
Sections:
1. **Stats row**: Total Courses, Total Students, Total Lectures, Total Earnings (placeholder)
2. **My Courses table**: title, status badge, student count, lecture count, actions (Edit / View)
3. **Quick Upload** button → navigate to `/instructor/course/new`

Data:
```js
GET /api/courses/instructor/my-courses/
```

### `src/pages/CourseManager.jsx`
Props: edit or create mode (based on route param `courseId`)
Sections:
- **Tabs**: Lectures | Curriculum | Settings | Analytics (Analytics = placeholder)
- **Settings tab**: Course title, description, thumbnail upload, category, price, status toggle (Draft/Published)
- **Lectures tab**: list of lectures with toggle (published/unpublished), edit/delete, drag handle for reorder (visual only)
- **Upload New Lecture** button → opens `LectureUpload` modal

Design reference: right panel of screenshot — lecture list with toggle switches, edit pencil, drag handle.

### `src/pages/LectureUpload.jsx`
Modal (centered overlay):
- Lecture title input
- Video file upload (drag-and-drop zone): "Drag and drop your video file here or click to browse. Supports MP4, MOV, AVI (Max 2GB)"
- Resource attachments (PDF, ZIP, etc.)
- Order number
- Published toggle
- Save button

---

## 12. Frontend — Routing (`src/App.jsx`)

```jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import CourseBrowse from './pages/CourseBrowse';
import CourseDetail from './pages/CourseDetail';
import MyCourses from './pages/MyCourses';
import InstructorDashboard from './pages/InstructorDashboard';
import CourseManager from './pages/CourseManager';

function PrivateRoute({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/dashboard" />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<PrivateRoute><StudentDashboard /></PrivateRoute>} />
        <Route path="/browse" element={<CourseBrowse />} />
        <Route path="/courses/:id" element={<PrivateRoute><CourseDetail /></PrivateRoute>} />
        <Route path="/my-courses" element={<PrivateRoute><MyCourses /></PrivateRoute>} />
        <Route path="/instructor" element={<PrivateRoute role="instructor"><InstructorDashboard /></PrivateRoute>} />
        <Route path="/instructor/course/new" element={<PrivateRoute role="instructor"><CourseManager /></PrivateRoute>} />
        <Route path="/instructor/course/:courseId" element={<PrivateRoute role="instructor"><CourseManager /></PrivateRoute>} />
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="*" element={<div className="text-center py-20 text-text-muted">404 — Page not found</div>} />
      </Routes>
    </BrowserRouter>
  );
}
```

---

## 13. Layout Shell

All authenticated pages must use a shared layout shell:

```jsx
// src/components/Layout.jsx
import Sidebar from './Sidebar';
import MobileSidebar from './MobileSidebar';

export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen bg-navy-900">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-[220px] flex-shrink-0">
        <Sidebar />
      </aside>
      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-16 md:pb-0 p-6">
        {children}
      </main>
      {/* Mobile bottom nav */}
      <MobileSidebar />
    </div>
  );
}
```

Every page wraps its content in `<Layout>`.

---

## 14. Design Tokens — Quick Reference

Use these Tailwind classes throughout, never hardcode hex in JSX:

| Element | Classes |
|---|---|
| Page background | `bg-bg-main` |
| Card/surface | `bg-bg-card rounded-card` |
| Elevated/hover state | `bg-bg-card-hover` |
| Border | `border border-border-default` |
| Primary button | `bg-amber-primary hover:bg-amber-hover text-bg-main px-4 py-2 rounded-button font-semibold` |
| Secondary button | `bg-bg-card-hover hover:bg-bg-elevated border border-border-default text-text-primary px-4 py-2 rounded-button` |
| Primary text | `text-text-primary` |
| Secondary text | `text-text-secondary` |
| Muted text | `text-text-muted text-sm` |
| Heading | `text-text-primary font-bold text-lg` |
| Badge success | `bg-success/20 text-success text-xs px-2 py-0.5 rounded-full` |
| Badge warning | `bg-warning/20 text-warning text-xs px-2 py-0.5 rounded-full` |
| Progress bar track | `bg-border-default rounded-full h-2` |
| Progress bar fill | `bg-amber-primary rounded-full h-2` |

---

## 15. Mobile Responsiveness Rules

Apply these patterns consistently:

```
Grid layouts:    grid-cols-1 sm:grid-cols-2 lg:grid-cols-3
Sidebar:         hidden md:flex (desktop) / fixed bottom-0 md:hidden (mobile)
CourseDetail:    flex-col md:flex-row
Padding:         p-4 md:p-6
Font sizes:      text-sm md:text-base for body text
Video:           always w-full aspect-video
Course content panel: h-64 overflow-y-auto md:h-auto md:max-h-screen
```

---

## 16. Admin Registration

In `apps/users/admin.py`, `apps/courses/admin.py`, and `apps/progress/admin.py`:
```python
from django.contrib import admin
from .models import *
# Register all models
admin.site.register(User)        # users app
admin.site.register(Course)      # courses app
admin.site.register(Lecture)
admin.site.register(Resource)
admin.site.register(Enrollment)
admin.site.register(LectureProgress)  # progress app
```

---

## 17. Seed Data Script

Create `backend/seed.py` (run via `python seed.py` inside container):
```python
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'learnova.settings')
django.setup()

from apps.users.models import User
from apps.courses.models import Course, Lecture, Category, Enrollment

# Create instructor
instructor = User.objects.create_user(
    username='instructor1', password='password123',
    email='instructor@learnova.com', role='instructor',
    first_name='Olivia', last_name='Blue'
)

# Create student
student = User.objects.create_user(
    username='student1', password='password123',
    email='student@learnova.com', role='student',
    first_name='Alex', last_name='Morgan'
)

# Categories
cat1 = Category.objects.create(name='UI/UX Design', slug='ui-ux-design')
cat2 = Category.objects.create(name='JavaScript', slug='javascript')
cat3 = Category.objects.create(name='Data Structures', slug='data-structures')

# Courses
c1 = Course.objects.create(
    instructor=instructor, title='UI/UX Design Masterclass',
    description='Learn the complete UI/UX design process from research to prototyping.',
    category=cat1, status='published', price=49.99
)
c2 = Course.objects.create(
    instructor=instructor, title='JavaScript Fundamentals',
    description='Master core JavaScript from variables to async/await.',
    category=cat2, status='published', price=39.99
)
c3 = Course.objects.create(
    instructor=instructor, title='Data Structures & Algorithms',
    description='Essential CS fundamentals for technical interviews.',
    category=cat3, status='published', price=59.99
)

# Lectures
for i, title in enumerate(['Introduction to UI/UX Design', 'What is Design Thinking?',
                             'The Design Thinking Process', 'Empathize Stage',
                             'Define Stage', 'Ideate Stage'], 1):
    Lecture.objects.create(course=c1, title=title, order=i,
                           video_url='https://www.w3schools.com/html/mov_bbb.mp4',
                           is_published=True, duration_seconds=i*120)

# Enroll student
Enrollment.objects.create(student=student, course=c1)
Enrollment.objects.create(student=student, course=c2)

print("Seed complete. Login: student1/password123 or instructor1/password123")
```

---

## 18. Deployment Commands

```bash
# First time
cp .env.example .env
# Fill in .env values

docker compose up -d --build

# Run migrations
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py collectstatic --noinput
docker compose exec backend python manage.py createsuperuser

# Optional: seed data
docker compose exec backend python seed.py

# Logs
docker compose logs -f backend
docker compose logs -f nginx
```

---

## 19. Build Order for Haiku

Follow this exact sequence. Do not skip ahead.

1. Create full directory structure
2. Write `docker-compose.yml`, `nginx/default.conf`, both `Dockerfile`s, `.env.example`
3. Write all backend files: `settings.py`, `urls.py`, then models → migrations → serializers → views → urls for each app (users, courses, progress)
4. Register all models in admin files
5. Write `requirements.txt`
6. Write frontend: `package.json`, `vite.config.js`, `tailwind.config.js`, `index.css`
7. Write `axios.js` and `AuthContext.jsx`
8. Write all components: `Layout`, `Sidebar`, `MobileSidebar`, `Navbar`, `CourseCard`, `ProgressBar`, `VideoPlayer`, `ResourceItem`
9. Write all pages in order: `Login`, `Register`, `StudentDashboard`, `CourseBrowse`, `CourseDetail`, `MyCourses`, `InstructorDashboard`, `CourseManager`, `LectureUpload`
10. Write `App.jsx` and `main.jsx`
11. Write `seed.py`
12. Verify all imports are consistent — no missing files

**At each step, confirm the file is complete before moving to the next.**

---

## 20. Quality Checklist

Before declaring done, verify:
- [ ] All API endpoints match between Django urls.py and React axios calls
- [ ] JWT token is sent on every protected request
- [ ] Role-based routing works: instructors see instructor pages, students see student pages
- [ ] Video player handles both direct video URL and HLS `.m3u8`
- [ ] Mobile bottom nav renders on small screens, sidebar hidden on mobile
- [ ] Course progress updates on lecture end
- [ ] All cards use `bg-navy-800 rounded-card` pattern
- [ ] No hardcoded hex colors in JSX — use Tailwind custom classes
- [ ] CourseDetail shows correct lecture list and activates clicked lecture
- [ ] Enrollment creates properly and shows in student dashboard
- [ ] Docker compose starts all 4 services without errors
- [ ] Seed data produces working login credentials
