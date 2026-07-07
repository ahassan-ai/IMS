# Deployment Guide

## Prerequisites
- Node.js 22 LTS
- PostgreSQL 16+
- Redis 7.x (optional, in-memory fallback available)
- Docker & Docker Compose (for containerized deployment)
- A domain name with SSL certificate (for production)

## Environment Variables

All required environment variables are documented in `.env.example` (root level).
Copy and fill before deploying:

```bash
cp .env.example .env
```

### Required Variables

| Variable | Description | Requirements |
|----------|-------------|-------------|
| `JWT_SECRET` | JWT signing secret | Min 32 random characters |
| `JWT_REFRESH_SECRET` | Refresh token secret | Min 32 random characters |
| `CSRF_SECRET` | CSRF protection secret | Min 32 random characters |
| `DB_PASSWORD` | PostgreSQL backend user password | Strong password |
| `POSTGRES_PASSWORD` | PostgreSQL superuser password | Strong password |
| `ENCRYPTION_KEY` | Data encryption key | Min 32 random characters |

### Generate Secure Secrets

```bash
# Linux/macOS
openssl rand -hex 32  # For JWT_SECRET, JWT_REFRESH_SECRET, CSRF_SECRET

# Windows PowerShell
# Use the secrets generated automatically in backend/.env
```

## Deployment Options

### Option 1: Docker (Recommended)

```bash
# 1. Set required environment variables
export POSTGRES_PASSWORD="your_secure_password"
export DB_PASSWORD="your_secure_password"
export JWT_SECRET="your_64_char_hex_secret"
export JWT_REFRESH_SECRET="your_64_char_hex_secret"
export CSRF_SECRET="your_64_char_hex_secret"

# Or use a .env file at the project root
# (see .env.example for all variables)

# 2. Build and start
docker compose -f docker/docker-compose.yml -f docker/docker-compose.prod.yml up -d

# 3. Run migrations
docker exec ims-backend node dist/apps/api/src/database/migration:run

# 4. Seed data (optional)
docker exec ims-backend node dist/apps/api/src/database/seed
```

### Option 2: PM2 (Standalone)

```bash
# 1. Build backend
cd backend
npm ci
npm run build

# 2. Build frontend
cd ../frontend
npm ci
npm run build

# 3. Start with PM2
cd ..
pm2 start ecosystem.config.json
pm2 save

# 4. Serve frontend via nginx
# Copy frontend/dist to /var/www/ims/
# Configure nginx with docker/nginx.ssl.conf
```

### Option 3: Manual

```bash
# Backend
cd backend
npm ci
npm run build
NODE_ENV=production node dist/apps/api/main.js

# Frontend
cd frontend
npm ci
npm run build
# Serve dist/ directory via nginx
```

## Database Setup

### Migrations
```bash
# Run pending migrations
cd backend
npm run migration:run

# Generate new migration (if entities changed)
npm run migration:generate -- src/database/migrations/MigrationName
```

### Seed Data
```bash
cd backend
npm run seed
```

### Backup & Restore
```powershell
# Windows
cd database
.\backup-db.ps1
.\restore-db.ps1 -BackupFile "backups/ims_db_backup_YYYYMMDD_HHMMSS.sql"
```

```bash
# Linux/macOS
cd database
./backup-db.sh
./restore-db.sh backups/ims_db_backup_YYYYMMDD_HHMMSS.sql
```

## SSL / HTTPS

For production, use `docker/nginx.ssl.conf` as a base and:
1. Obtain SSL certificate (Let's Encrypt / Certbot)
2. Replace `ssl_certificate` and `ssl_certificate_key` paths
3. Update `server_name` with your domain
4. Deploy with `docker/nginx.ssl.conf` mounted as `/etc/nginx/conf.d/default.conf`

## Monitoring

After deployment, verify:

| Service | URL | Purpose |
|---------|-----|---------|
| API Health | `https://yourdomain.com/api/v1/health` | Overall system health |
| Liveness | `https://yourdomain.com/api/v1/health/liveness` | Kubernetes liveness probe |
| Readiness | `https://yourdomain.com/api/v1/health/readiness` | Kubernetes readiness probe |
| Metrics | `https://yourdomain.com/api/v1/metrics` | Prometheus metrics |
| Prometheus | `http://your-server:9090` | Metrics aggregation |
| Grafana | `http://your-server:3001` | Dashboards |

## Post-Deployment Checklist

- [ ] All environment variables set (no defaults)
- [ ] SSL certificate installed and auto-renewal configured
- [ ] Database migrations run successfully
- [ ] Seed data loaded (if needed)
- [ ] Health endpoints return 200
- [ ] Frontend accessible via browser
- [ ] Mobile app points to production API URL
- [ ] Grafana admin password changed from default
- [ ] Backups scheduled (cron job for `database/backup-db.sh`)
- [ ] Monitoring alerts configured
