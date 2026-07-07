# System Architecture

## Three-Tier Architecture
1. **Frontend** - React 18 SPA with Vite, Tailwind CSS, Zustand state management
2. **Backend** - NestJS 11 monorepo with TypeORM, PostgreSQL 17
3. **Infrastructure** - Docker Compose with Nginx reverse proxy, Redis, Prometheus, Grafana

## Key Design Decisions
- **Monorepo structure** using NestJS workspaces (`apps/` and `libs/`)
- **TypeORM** for database ORM with migration-based schema management
- **JWT** for stateless authentication with refresh token rotation
- **RBAC** with roles, permissions, and guards for authorization
- **Bull/Redis** for background job processing with in-memory fallback
- **i18n** for English/Arabic with RTL support
- **Monitoring** via Prometheus metrics and Grafana dashboards
