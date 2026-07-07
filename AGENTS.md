# IMS Platform — Developer Guide

## Architecture Overview

```
ims-platform/
├── backend/          # NestJS monorepo (TypeORM + PostgreSQL)
├── frontend/         # React + Vite + Tailwind (PWA)
├── mobile/           # React Native app
├── database/         # Seeds, backup/restore scripts
├── docker/           # Docker Compose + Dockerfiles
├── docs/             # Architecture documentation
├── .github/          # CI/CD pipelines
└── scripts/          # Utility scripts
```

## Domain Architecture (Backend)

```
app.module.ts
├── InfrastructureDomainModule   # health, cache, queue, metrics, secrets, events
├── AuthDomainModule             # auth, users, roles
├── AuditDomainModule            # audit-program, audits, checklists, auditors
├── QualityDomainModule          # findings, ncrs, capa, root-cause-analysis
├── DocumentDomainModule         # documents, approvals, digital-signatures, attachments
├── RiskDomainModule             # risks
├── ManagementDomainModule       # management-review, reporting, advanced-reporting, dashboard
├── AiDomainModule               # ai, predictive-analytics
├── IntegrationDomainModule      # integrations, public-api, webhooks
├── NotificationDomainModule     # notifications, activity-log, mail, whatsapp
├── BusinessDomainModule         # suppliers, customer-satisfaction, assets, meetings, training, ohs, privacy
├── WorkflowDomainModule         # workflow-designer, approval-matrix
└── ReferenceDomainModule        # departments, sites, projects, organizations, iso-standards, certificates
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

> **Security Note**: `docker-compose.yml` no longer contains default secrets. You **must** provide `JWT_SECRET`, `JWT_REFRESH_SECRET`, `CSRF_SECRET`, `POSTGRES_PASSWORD`, and `DB_PASSWORD` via environment variables or a `.env` file. These are validated at startup and will fail if missing or too short. Swagger UI is disabled in production (`NODE_ENV=production`).

## Key Conventions

- **Modules**: Each backend module has controller, service, module, entities/, dto/
- **Frontend features**: Each feature has page component + optional sub-components
- **API prefix**: All endpoints under `/api/v1`
- **Auth**: JWT Bearer token in Authorization header
- **i18n**: English (en) + Arabic (ar), RTL supported
- **RBAC**: Roles and permissions checked via guards and decorators
- **Auto-numbering**: AUD/FND/NCR/CAPA-{YEAR}-{SEQUENCE}

## Test Status (July 2026)
```
Backend:  71 suites, 653 tests — ✅ ALL PASSING
Frontend: 202 suites, 917 tests — ✅ ALL PASSING
Mobile:    7 spec files, 41 tests  — ✅ ALL PASSING
Total:    280 suites, 1611 tests — ✅ ALL PASSING
```

## Frontend Coverage
```
✅ Fully covered:  all 38 feature modules
❌ Remaining:  none (100% feature coverage achieved)
```

## Testing
```bash
cd backend && npm test     # Jest unit tests (71 suites, 653 tests)
cd frontend && npm test    # Vitest (202 suites, 917 tests)
cd mobile && npm test      # Jest (7 spec files, 41 tests)
```

## Critical Notes

### Express v5
- This project uses **Express v5.2.1** (not v4). The `router` package (separate npm module) processes middleware differently.
- `app.use(fn)` with 4-param error handlers: `handleRequest` skips them via `next()`, but error propagation differs from Express v4.

### `@nestjs/serve-static` REMOVED
- `ServeStaticModule` was removed from `app.module.ts` due to Express v5 incompatibility.
- The error handler middleware in `@nestjs/serve-static` intercepts ALL non-GET requests (POST/PATCH/DELETE) and returns 404 `Cannot <METHOD> <path>`.
- Run frontend separately in dev: `cd frontend && npm run dev` (port 5173).
- For production, serve the frontend build via nginx or similar reverse proxy.

### Running Backend Locally
```bash
cd backend
# Build:
npm run build
# Output path: dist/apps/api/main.js
# Start (background):
start /B node dist\apps\api\main.js
# Or use npm run start:dev for watch mode
```

### Tech Stack (Updated June 2026)
| Layer | Technology | Version |
|-------|-----------|---------|
| Runtime | Node.js | **22 LTS** |
| Backend | NestJS | **11.x** with Express **v5** |
| ORM | TypeORM | **1.0.0** |
| Frontend | React | **19.x** |
| Build | Vite | **8.x** (Rolldown) |
| CSS | Tailwind CSS | **4.3.x** |
| Mobile | React Native | **0.86** |
| Linter | ESLint | **10.x** (Flat Config) |
| Language | TypeScript | **6.0.3** |

### Database
- `DB_PASSWORD=ims_db_pass` (required by env validation schema)
- PostgreSQL 17, localhost:5432, database: `ims_db`
- Seed admin: `admin@ims-system.com` / `SEED_DEMO_PASSWORD` (env var)
- Seed demo users: `SEED_DEMO_PASSWORD` (env var - set a strong unique password)
