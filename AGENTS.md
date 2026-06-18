# IMS Platform — Developer Guide

## Architecture Overview

```
ims-platform/
├── backend/          # NestJS monorepo (TypeORM + PostgreSQL)
├── frontend/         # React + Vite + Tailwind (PWA)
├── database/         # Migrations and seeds
├── docker/           # Docker Compose + Dockerfiles
├── docs/             # Architecture documentation
└── .github/          # CI/CD pipelines
```

## Development Commands

### Backend
```bash
cd backend
npm install
npm run start:dev          # Watch mode on port 3000

# Database
npm run migration:run      # Run pending migrations
npm run migration:generate # Generate new migration
npm run seed              # Seed initial data
```

### Frontend
```bash
cd frontend
npm install
npm run dev                # Vite dev server on port 5173
npm run build              # Production build
```

### Database Backup & Restore
```powershell
# Windows PowerShell
cd database
.\backup-db.ps1              # Create timestamped backup in ./backups
.\restore-db.ps1 -BackupFile "backups/ims_db_backup_YYYYMMDD_HHMMSS.sql"
```

```bash
# Linux/macOS
cd database
./backup-db.sh               # Create timestamped backup in ./backups
./restore-db.sh backups/ims_db_backup_YYYYMMDD_HHMMSS.sql
```

### Docker
```bash
# Ensure required environment variables are set (see .env.example)
docker compose -f docker/docker-compose.yml up -d
```

### Monitoring & Health
| Service | URL | Notes |
|---------|-----|-------|
| Health | http://localhost:3000/api/v1/health | DB + service health |
| Liveness | http://localhost:3000/api/v1/health/liveness | Kubernetes-style liveness |
| Readiness | http://localhost:3000/api/v1/health/readiness | Kubernetes-style readiness |
| Metrics | http://localhost:3000/api/v1/metrics | Prometheus metrics |
| Prometheus | http://localhost:9090 | Metrics aggregation |
| Grafana | http://localhost:3001 | Dashboards (admin/admin default) |

> **Security Note**: `docker-compose.yml` no longer contains default secrets. You must provide `JWT_SECRET`, `JWT_REFRESH_SECRET`, `POSTGRES_PASSWORD`, and `DB_PASSWORD` via environment variables or a `.env` file. Swagger UI is disabled in production (`NODE_ENV=production`).

## Key Conventions

- **Modules**: Each backend module has controller, service, module, entities/, dto/
- **Frontend features**: Each feature has page component + optional sub-components
- **API prefix**: All endpoints under `/api/v1`
- **Auth**: JWT Bearer token in Authorization header
- **i18n**: English (en) + Arabic (ar), RTL supported
- **RBAC**: Roles and permissions checked via guards and decorators
- **Auto-numbering**: AUD/FND/NCR/CAPA-{YEAR}-{SEQUENCE}

## Testing
```bash
cd backend && npm test     # Jest unit tests
cd frontend && npm test    # Vitest
```
