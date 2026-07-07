# API Documentation

## Overview
IMS Platform exposes a RESTful API under the `/api/v1` prefix.
Swagger documentation is available at `/api/docs` when `NODE_ENV` is not `production`.

## Authentication
- JWT Bearer token via `Authorization` header
- Refresh token mechanism available at `POST /api/v1/auth/refresh`
- API Key authentication via `X-API-Key` header

## Core Endpoints
| Module | Prefix | Description |
|--------|--------|-------------|
| Auth | `/api/v1/auth` | Login, register, refresh, profile |
| Users | `/api/v1/users` | User management |
| Roles | `/api/v1/roles` | Role-based access control |
| Audits | `/api/v1/audits` | Audit management |
| Findings | `/api/v1/findings` | Audit findings |
| NCRs | `/api/v1/ncrs` | Non-conformance reports |
| CAPA | `/api/v1/capa` | Corrective/preventive actions |
| Documents | `/api/v1/documents` | Document control |
| Risks | `/api/v1/risks` | Risk management |
| Reports | `/api/v1/reports` | Reporting & exports |
| Health | `/api/v1/health` | Health checks |
