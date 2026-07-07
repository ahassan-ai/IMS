# IMS Platform — Integrated Management System

An enterprise-grade **Quality Management System (QMS)** platform for managing internal audits, non-conformities, corrective actions, documents, risks, and compliance across ISO standards.

## System Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                    ┌─────────────────────┐                       │
│                    │   Mobile App (RN)   │                       │
│                    │  IMS Auditor (PWA)  │                       │
│                    └─────────┬───────────┘                       │
│                              │ HTTP/REST                         │
│                    ┌─────────▼───────────┐                       │
│  ┌──────────────┐  │   Frontend (React)  │  ┌──────────────────┐ │
│  │  Prometheus   │◄─┤   Vite + Tailwind  ├─►│     Grafana      │ │
│  │  Metrics      │  │   TanStack Query   │  │   Dashboards     │ │
│  └──────────────┘  └─────────┬───────────┘  └──────────────────┘ │
│                              │ Proxy (Nginx)                      │
│                    ┌─────────▼───────────┐                       │
│                    │   Backend (NestJS)  │                       │
│                    │    Express v5 API   │                       │
│                    │    14 Domains       │                       │
│                    └──┬──────────────┬───┘                       │
│              ┌────────▼──┐    ┌──────▼────────┐                  │
│              │ PostgreSQL │    │    Redis      │                  │
│              │    (16)    │    │  (Queue/Cache)│                  │
│              └────────────┘    └───────────────┘                  │
└──────────────────────────────────────────────────────────────────┘
```

## Features

| Module | Description |
|--------|-------------|
| **Audit Management** | Plan, schedule, conduct, and report internal audits |
| **Findings & NCRs** | Log non-conformities, assign corrective actions |
| **CAPA** | Corrective & Preventive Action tracking |
| **Document Control** | Versioned document management with approval workflows |
| **Risk Management** | Risk register, assessment, and treatment plans |
| **Management Review** | Input/output tracking, meeting minutes, reporting |
| **Supplier Management** | Supplier evaluation and performance monitoring |
| **Training Management** | Training records, certifications, competence tracking |
| **Asset Management** | Asset registry with barcode scanning |
| **AI Assistant** | AI-powered root cause analysis and report generation |
| **Digital Signatures** | Electronic signatures with capture pad |
| **Workflow Designer** | Custom approval matrices and business workflows |
| **Mobile App** | Field auditor toolkit with offline support |

## Quick Start

### Prerequisites
- Node.js 22 LTS
- PostgreSQL 16+
- Redis 7.x (optional)

### Development Setup

```bash
# 1. Backend
cd backend
cp .env.example .env    # Edit with your DB credentials
npm install
npm run migration:run
npm run seed
npm run start:dev       # http://localhost:3000

# 2. Frontend
cd frontend
npm install
npm run dev             # http://localhost:5173
```

### Docker Deployment

```bash
# Set required environment variables
set POSTGRES_PASSWORD=your_secure_password
set DB_PASSWORD=your_secure_password
set JWT_SECRET=your_jwt_secret_32_chars_min
set JWT_REFRESH_SECRET=your_refresh_secret_32_chars_min
set CSRF_SECRET=your_csrf_secret_32_chars_min

# Start all services
docker compose -f docker/docker-compose.yml -f docker/docker-compose.prod.yml up -d
```

### Default Login
- **Email**: `admin@ims-system.com`
- **Password**: Set via `SEED_DEMO_PASSWORD` environment variable

## Test Status

| Component | Suites | Tests | Status |
|-----------|--------|-------|--------|
| Backend | 71 | 653 | ✅ Passing |
| Frontend | 202 | 917 | ✅ Passing |
| Mobile | 7 | 41 | ✅ Passing |
| **Total** | **280** | **1611** | **✅ All Passing** |

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 22 LTS |
| Backend | NestJS 11 + Express v5 |
| Database | PostgreSQL 16 + TypeORM |
| Frontend | React 19 + Vite 8 + Tailwind CSS 4 |
| Mobile | React Native 0.86 |
| Cache/Queue | Redis 7 + Bull |
| Monitoring | Prometheus + Grafana |
| CI/CD | GitHub Actions |
| i18n | English + Arabic (RTL) |

## Deployment Options

1. **Docker** — Recommended for production (see `docker/docker-compose.prod.yml`)
2. **PM2** — Process manager for Node.js (see `ecosystem.config.json`)
3. **Manual** — Build and run with nginx reverse proxy

## Documentation

- `docs/SYSTEM_ARCHITECTURE.md` — Full system architecture
- `docs/deployment/DEPLOYMENT_GUIDE.md` — Deployment instructions
- `docs/api/README.md` — API documentation
- `docs/workflows/WORKFLOWS.md` — Business workflows

## Security

- JWT authentication with refresh token rotation
- RBAC with fine-grained permissions
- Rate limiting (100 req/60s per IP)
- CSRF protection
- Helmet security headers
- Input validation via class-validator
- No default secrets in source code

## License

Proprietary — All rights reserved.
