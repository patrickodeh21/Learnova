# Learnova Deployment Guide

## Quick Start (Local Development)

### Prerequisites
- Docker & Docker Compose (for containerized deployment)
- Python 3.11+ & Node.js 20+ (for local development)
- PostgreSQL 15 (if running locally)

---

## Option 1: Docker Compose (Recommended)

### Step 1: Setup Environment
```bash
cp .env.example .env
```

Edit `.env` and configure:
```
SECRET_KEY=your-very-secure-key-here
DEBUG=False
ALLOWED_HOSTS=localhost,127.0.0.1,yourdomain.com
DB_PASSWORD=strongpassword
CORS_ALLOWED_ORIGINS=http://localhost:5173,https://yourdomain.com
```

### Step 2: Build & Start Services
```bash
docker compose up -d --build
```

This starts:
- **PostgreSQL** on internal network
- **Django Backend** on `http://localhost:8000/api`
- **React Frontend** (built)
- **Nginx** on `http://localhost`

### Step 3: Run Migrations
```bash
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py collectstatic --noinput
docker compose exec backend python manage.py createsuperuser
```

### Step 4: Load Seed Data (Optional)
```bash
docker compose exec backend python seed.py
```

Test accounts:
- **Student**: `student1` / `password123`
- **Instructor**: `instructor1` / `password123`

### Step 5: Access
- Frontend: http://localhost
- Admin: http://localhost/admin
- API: http://localhost/api

---

## Option 2: Local Development

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Configure environment:
```bash
export DEBUG=True
export SECRET_KEY=dev-key-unsafe
export DB_HOST=localhost
```

Run migrations:
```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py seed.py  # Optional
```

Start server:
```bash
python manage.py runserver
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Frontend will be available at `http://localhost:5173`

---

## Deployment Checklist

### Before Production
- [ ] Change `DEBUG=False`
- [ ] Generate strong `SECRET_KEY`
- [ ] Set `ALLOWED_HOSTS` to your domain
- [ ] Configure `CORS_ALLOWED_ORIGINS`
- [ ] Set up PostgreSQL backups
- [ ] Configure Cloudflare R2 credentials
- [ ] Set up SSL/HTTPS certificate
- [ ] Configure domain DNS
- [ ] Set up monitoring & logging

### Environment Variables
```
# Security
SECRET_KEY=your-production-secret-key
DEBUG=False

# Database
DB_NAME=learnova
DB_USER=learnova
DB_PASSWORD=strong-secure-password
DB_HOST=db
DB_PORT=5432

# Media Storage (Cloudflare R2)
R2_ACCOUNT_ID=your-account-id
R2_ACCESS_KEY_ID=your-access-key
R2_SECRET_ACCESS_KEY=your-secret-key
R2_BUCKET_NAME=learnova-media
R2_ENDPOINT_URL=https://account-id.r2.cloudflarestorage.com

# CORS
CORS_ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Hosts
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
```

### Docker Compose Production
```bash
# Build and start
docker compose up -d --build

# View logs
docker compose logs -f

# Update migrations
docker compose exec backend python manage.py migrate

# Collect static files
docker compose exec backend python manage.py collectstatic --noinput

# Create admin user
docker compose exec backend python manage.py createsuperuser
```

---

## Troubleshooting

### Port Already in Use
```bash
# Find process using port 80
sudo lsof -i :80

# Kill process
sudo kill -9 <PID>
```

### Database Connection Error
```bash
# Check PostgreSQL is running
docker compose ps

# View database logs
docker compose logs db
```

### Media Upload Not Working
- Verify R2 credentials in `.env`
- Check bucket permissions
- Ensure `MEDIA_URL` is correct
- Check media volume mount in docker-compose.yml

### Static Files Not Loading
```bash
docker compose exec backend python manage.py collectstatic --noinput --clear
```

---

## Monitoring & Logs

### View All Logs
```bash
docker compose logs -f
```

### View Specific Service
```bash
docker compose logs -f backend      # Django
docker compose logs -f frontend     # React build
docker compose logs -f nginx        # Web server
docker compose logs -f db           # PostgreSQL
```

### Collect Nginx Logs
```bash
docker compose exec nginx tail -f /var/log/nginx/error.log
```

---

## Backup & Maintenance

### Database Backup
```bash
docker compose exec db pg_dump -U learnova learnova > backup.sql
```

### Restore Database
```bash
docker compose exec -T db psql -U learnova learnova < backup.sql
```

### Update Application
```bash
# Pull latest code
git pull

# Rebuild containers
docker compose up -d --build

# Run migrations
docker compose exec backend python manage.py migrate
```

---

## Support

For issues, check:
1. README.md for feature documentation
2. Backend logs: `docker compose logs backend`
3. Frontend console: Browser DevTools (F12)
4. API status: `http://localhost/api/auth/me/`
