# Learnova E-Learning Platform

A full-stack e-learning platform built with Django, React, and PostgreSQL.

## Features

- **Role-based Authentication**: Student and Instructor roles with JWT tokens
- **Course Management**: Instructors can create, edit, and publish courses
- **Video Streaming**: HLS support for smooth video playback
- **Progress Tracking**: Students can track their course progress per lecture
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **Docker Support**: Fully containerized for easy deployment

## Tech Stack

- **Backend**: Django 4.2 + Django REST Framework
- **Frontend**: React 18 + Vite
- **Database**: PostgreSQL 15
- **Media Storage**: Cloudflare R2 (or local file storage)
- **Containerization**: Docker + Docker Compose
- **Web Server**: Nginx + Gunicorn

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Git

### 1. Clone and Setup

```bash
git clone <repo-url>
cd learnova
cp .env.example .env
# Edit .env with your configuration
```

### 2. Build and Start Services

```bash
docker compose up -d --build
```

### 3. Run Migrations

```bash
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py collectstatic --noinput
```

### 4. Create Superuser

```bash
docker compose exec backend python manage.py createsuperuser
```

### 5. Load Seed Data (Optional)

```bash
docker compose exec backend python seed.py
```

This creates:
- Instructor account: `instructor1` / `password123`
- Student account: `student1` / `password123`
- 3 sample courses with lectures

### 6. Access the Platform

- Frontend: http://localhost
- Admin Panel: http://localhost/admin
- API: http://localhost/api

## Project Structure

```
learnova/
├── docker-compose.yml
├── .env.example
├── nginx/
│   └── default.conf
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── learnova/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── wsgi.py
│   │   └── asgi.py
│   └── apps/
│       ├── users/
│       ├── courses/
│       └── progress/
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
```

## API Endpoints

### Authentication
- `POST /api/auth/register/` - Register new user
- `POST /api/auth/login/` - Login and get JWT tokens
- `POST /api/auth/token/refresh/` - Refresh access token
- `GET /api/auth/me/` - Get current user profile

### Courses
- `GET /api/courses/` - List published courses
- `POST /api/courses/` - Create course (instructor only)
- `GET /api/courses/{id}/` - Get course details
- `PUT /api/courses/{id}/` - Update course (instructor only)
- `DELETE /api/courses/{id}/` - Delete course (instructor only)
- `GET /api/courses/instructor/my-courses/` - Get instructor's courses

### Lectures
- `POST /api/courses/{course_pk}/lectures/` - Create lecture
- `GET /api/courses/lectures/{id}/` - Get lecture details
- `PUT /api/courses/lectures/{id}/` - Update lecture
- `DELETE /api/courses/lectures/{id}/` - Delete lecture

### Enrollments
- `POST /api/courses/enroll/` - Enroll in a course
- `GET /api/courses/my-enrollments/` - Get user's enrollments

### Progress
- `POST /api/progress/update/` - Update lecture progress
- `GET /api/progress/course/{course_pk}/` - Get course progress

## Environment Variables

See `.env.example` for all available options. Key variables:

```
DEBUG=False
SECRET_KEY=your-secret-key
DB_NAME=learnova
DB_USER=learnova
DB_PASSWORD=strongpassword
CORS_ALLOWED_ORIGINS=http://localhost:5173,https://yourdomain.com
```

## Development

### Backend Development

```bash
# Install dependencies
pip install -r backend/requirements.txt

# Run migrations
python backend/manage.py migrate

# Start development server
python backend/manage.py runserver
```

### Frontend Development

```bash
# Install dependencies
cd frontend
npm install

# Start dev server
npm run dev
```

## Deployment

### Using Docker Compose

1. Update `.env` with production values
2. Run: `docker compose -f docker-compose.yml up -d --build`
3. Run migrations: `docker compose exec backend python manage.py migrate`
4. Collect static files: `docker compose exec backend python manage.py collectstatic --noinput`

### Production Checklist

- [ ] Set `DEBUG=False`
- [ ] Generate a strong `SECRET_KEY`
- [ ] Configure `ALLOWED_HOSTS`
- [ ] Set up database backups
- [ ] Configure Cloudflare R2 for media storage
- [ ] Set up HTTPS/SSL
- [ ] Configure domain name
- [ ] Set up monitoring and logging

## Troubleshooting

### Database Connection Error
```bash
# Check if postgres service is running
docker compose ps

# View logs
docker compose logs db
```

### Port Already in Use
```bash
# Change port in docker-compose.yml or
# Kill process using port 80
sudo lsof -i :80
```

### Media Files Not Uploading
- Check R2 credentials in `.env`
- Verify bucket permissions
- Check media volume mounts in docker-compose.yml

## License

MIT
