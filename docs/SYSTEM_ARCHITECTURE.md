# IMS Platform — System Architecture Document

## 1. System Architecture

### 1.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Browser (PWA)                            │
│         React 18 + TypeScript + Tailwind CSS                │
│         react-router-dom v6 (lazy routes)                   │
│         Zustand (state) / TanStack Query (server state)     │
│         i18next (EN/AR RTL) / recharts (charts)             │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP (REST JSON)
                           │ Vite proxy → localhost:3000
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                 NestJS API Server (port 3000)               │
│                                                             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │
│  │ Auth     │ │ Audit    │ │ Findings │ │ NCRs         │  │
│  │ JWT+RBAC │ │ Program  │ │          │ │              │  │
│  ├──────────┤ ├──────────┤ ├──────────┤ ├──────────────┤  │
│  │ CAPA     │ │ Risks    │ │ Docs     │ │ Mgmt Review  │  │
│  ├──────────┤ ├──────────┤ ├──────────┤ ├──────────────┤  │
│  │ AI       │ │ Reports  │ │ Notif    │ │ Integrations │  │
│  │ Assistant│ │ & Charts │ │          │ │ (SAP/Oracle) │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────┘  │
│                                                             │
│  Global Guards: JwtAuthGuard → RolesGuard                   │
│  Global Pipe: ValidationPipe (whitelist + transform)        │
│  Middleware: helmet, rate-limit, Swagger                    │
│  Module count: 27 feature modules + 3 cross-cutting         │
└────────────────────────────────┬────────────────────────────┘
                                 │ TypeORM
                                 ▼
┌─────────────────────────────────────────────────────────────┐
│                PostgreSQL 16 (ims_db)                       │
│  58 tables — synchronize:true (dev)                         │
│  Extensions: pgcrypto (UUID gen)                            │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Deployment Architecture

```
┌──────────────────┐     ┌──────────────────┐     ┌──────────────┐
│   Nginx / LB     │────▶│  Node.js (NestJS)│────▶│  PostgreSQL  │
│   Reverse Proxy  │     │  Container        │     │  Container   │
└──────────────────┘     └──────────────────┘     └──────────────┘
         │                        │
         ▼                        ▼
┌──────────────────┐     ┌──────────────────┐
│  Static Assets   │     │  Azure Blob /    │
│  (Vite build)    │     │  AWS S3          │
│  Served by NestJS│     │  (Attachments)   │
└──────────────────┘     └──────────────────┘
```

- **Production**: Docker Compose (3 services: backend, frontend via NestJS static, PostgreSQL)
- **Dev**: Vite dev server (port 5173) proxies `/api` → NestJS (port 3000)
- **CI/CD**: GitHub Actions → build → test → push image → deploy

---

## 2. Database ERD

### 2.1 Core Entity Relationships

```
Users ──┐                    Departments ──┐
        │ roles (M:M)                      │ parent (self-ref)
        │ departmentId                     │
        │ siteId                           │
        │ createdAudits                   Sites ──┐
        │ createdFindings                       Projects ──┐
        │ responsibleNcrs                                     │
        │ responsibleCapas                                    │
                                                            │
Roles ──┐                                                    │
        │ permissions (M:M)                                  │
                                                             │
IsoStandards ──┐                                             │
               │ clauses (1:M)                               │
                                                             │
AuditProgram ──┐                                             │
               │ programDepartments (1:M)                    │
               │ schedules (1:M)                             │
                                                             │
Audit ─────────┐                                             │
               │ programId                                   │
               │ departmentId ───────────────────────────────┘
               │ siteId ─────────────────────┘
               │ projectId ───────────────────┘
               │ auditors (M:M)
               │ auditees (M:M)
               │ clauses (M:M)
               │ agendas (1:M)
               │ risks (1:M)
               │ findings (1:M)
               │ ncrs (1:M)
               │ responses (1:M)

ChecklistTemplate ──┐
                    │ sections (1:M)
                    │ questions (1:M) ── responses (1:M)

Finding ────────────┐
                    │ auditId
                    │ clauseId
                    │ departmentId
                    │ responsibleUserId
                    │ ncr (1:1)

NCR ────────────────┐
                    │ findingId
                    │ auditId
                    │ clauseId
                    │ responsibleOwnerId
                    │ capa (1:1)
                    │ investigations (1:M)
                    │ verifications (1:M)

CapaRecord ─────────┐
                    │ ncrId
                    │ responsiblePersonId
                    │ actions (1:M)
                    │ evaluations (1:M)

Risk ───────────────┐
                    │ ownerId
                    │ findingLinks (M:M)
                    │ escalations (1:M)

Opportunity ────────┐
                    │ ownerId

ComplianceObligation─┐
                    │ ownerId
                    │ clauseId

Document ───────────┐
                    │ departmentId
                    │ ownerId
                    │ isoClauseId
                    │ versions (1:M)
                    │ auditLinks (M:M)

ManagementReview ───┐
                    │ conductedById
                    │ inputs (1:M)
                    │ outputs (1:M)

Approval ───────────┐
                    │ sourceType (polymorphic)
                    │ sourceId
                    │ requestedById
                    │ approvedById
                    │ signatureId

DigitalSignature ───┐
                    │ sourceType (polymorphic)
                    │ sourceId
                    │ userId

Attachment ─────────┐
                    │ sourceType (polymorphic)
                    │ sourceId
                    │ uploadedById

Notification ───────┐
                    │ userId
                    │ sourceType
                    │ sourceId

ActivityLog ────────┐
                    │ userId
                    │ entityType
                    │ entityId
```

### 2.2 Key Relationships Summary

| Entity | Relations |
|--------|-----------|
| **User** | M:M Role, M:1 Department, M:1 Site, 1:M Audit (lead), 1:M Finding (creator), 1:M NCR (owner), 1:M CAPA (owner) |
| **Role** | M:M User, M:M Permission |
| **Permission** | M:M Role |
| **Audit** | M:1 Program, M:1 Department, M:1 Site, M:1 Project, M:M User (auditors), M:M User (auditees), M:M IsoClause, 1:M Agenda, 1:M Risk, 1:M Finding, 1:M NCR, 1:M ChecklistResponse |
| **Finding** | 1:1 NCR, M:1 Audit, M:1 IsoClause, M:1 Department, M:1 User (responsible) |
| **NCR** | 1:1 Finding, 1:1 CAPA, 1:M Investigation, 1:M Verification |
| **CAPA** | 1:1 NCR, 1:M Action, 1:M EffectivenessEvaluation |
| **ChecklistTemplate** | 1:M Section → 1:M Question → 1:M Response → 1:M Evidence |
| **Risk** | M:M Finding (link), 1:M Escalation |
| **Document** | 1:M Version, M:M Audit (link) |
| **ManagementReview** | 1:M Input, 1:M Output |

---

## 3. UI/UX Design

### 3.1 Design System

- **Framework**: Tailwind CSS utility classes
- **Icons**: lucide-react (consistent icon set)
- **Charts**: recharts (line, bar, pie, heatmap, progress ring)
- **Calendar**: react-big-calendar
- **Layout**: Fixed sidebar (collapsible 64px / 256px) + sticky top header + scrollable content
- **Theme**: Light/dark mode (persisted in Zustand `ims-ui`)
- **RTL**: Full Arabic support via `document.dir = 'rtl'`, sidebar auto-flip, CSS logical properties
- **Responsive**: Collapsible sidebar → hamburger on mobile, stacked layouts

### 3.2 Page Structure

```
Login (/login)
Register (/register)
│
Dashboard Layout ──────────────────────────────────────────────
├─ Sidebar (collapsible, grouped nav items)
├─ TopHeader (search, theme toggle, language, notifications, user menu)
├─ Breadcrumb
└─ <Outlet /> (lazy-loaded content)
   │
   ├─ /dashboard
   │   ├─ KPI Row (cards: audit completion %, open findings, NCRs, etc.)
   │   ├─ Charts (trend, heatmap, department bar, pie, progress rings)
   │   ├─ Compliance Scorecard
   │   └─ Audit Calendar
   │
   ├─ /audit-programs
   │   ├─ List view (table with CRUD)
   │   ├─ /new, /:id/edit (form)
   │   ├─ /schedule (calendar + drag-drop)
   │   └─ /matrix (frequency matrix view)
   │
   ├─ /audits
   │   ├─ List view (filterable table with status badges)
   │   ├─ /new, /:id/edit (form with scope, objectives, auditors, clauses)
   │   └─ /:id (detail with tabs: overview, agenda, checklist, findings, NCRs)
   │
   ├─ /audit-planning/:id/plan, /agenda, /opening-meeting, /closing-meeting
   │
   ├─ /checklists
   │   ├─ Template list
   │   ├─ Template builder (dynamic sections/questions with drag-reorder)
   │   ├─ /:id/execute (mobile-friendly audit mode)
   │   └─ /:id/responses (response review)
   │
   ├─ /findings (list, form, detail)
   ├─ /ncrs (list, kanban board, form, detail with workflow)
   ├─ /capa (list, form, detail with effectiveness evaluation)
   ├─ /auditors (list, form, detail with certs/training/competence tabs)
   ├─ /documents (list, form, detail with version compare)
   ├─ /risks (register, form, detail with escalation)
   ├─ /opportunities, /compliance-obligations, /risk-matrix
   ├─ /management-review (list, form, detail with auto-generate inputs)
   ├─ /reports (generator, preview)
   ├─ /ai-assistant (chat interface + quick action buttons)
   ├─ /settings
   └─ /profile
```

### 3.3 Responsive Breakpoints

| Breakpoint | Sidebar | Layout |
|------------|---------|--------|
| < 768px (mobile) | Hidden, slide-over overlay | Stacked |
| 768-1024px (tablet) | Collapsed (64px) | Sidebar + content |
| > 1024px (desktop) | Expanded (256px) | Sidebar + content |

---

## 4. Complete Workflow Diagrams

### 4.1 Audit Lifecycle

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│  DRAFT   │───▶│ PLANNED  │───▶│SCHEDULED │───▶│IN-PROGRES│
└──────────┘    └──────────┘    └──────────┘    └──────────┘
     ▲                                               │
     │                                               ▼
     │                                          ┌──────────┐
     │                                          │COMPLETED │
     │                                          └─────┬────┘
     │                                                │
     │                                      ┌─────────┴─────────┐
     │                                      │                   │
     │                                      ▼                   ▼
     │                               ┌──────────────┐    ┌──────────┐
     │                               │AWAITING      │    │  CLOSED  │
     │                               │FOLLOW-UP     │───▶│          │
     │                               └──────────────┘    └──────────┘
     │                                      ▲
     └──────────────────────────────────────┘
           (re-open for follow-up audit)

Status transitions:
  DRAFT       → PLANNED       (auditor assigned, plan created)
  PLANNED     → SCHEDULED     (dates confirmed, resources allocated)
  SCHEDULED   → IN_PROGRESS   (checklist execution begins)
  IN_PROGRESS → COMPLETED     (all checklist items done, closing meeting held)
  COMPLETED   → AWAITING_FOLLOWUP (findings/NCRs issued, CAPA in progress)
  AWAITING_FOLLOWUP → CLOSED (all CAPAs verified effective)
  COMPLETED   → CLOSED        (no findings, direct closure)
  AWAITING_FOLLOWUP → SCHEDULED (follow-up audit needed)
```

### 4.2 NCR Workflow

```
┌──────────┐    ┌──────────────┐    ┌────────────────┐
│   OPEN   │───▶│ INVESTIGATION│───▶│ CORRECTIVE     │
│          │    │              │    │ ACTION          │
└──────────┘    └──────────────┘    └───────┬────────┘
     ▲                                      │
     │                                      ▼
     │                               ┌──────────────┐    ┌──────────┐
     │                               │ VERIFICATION  │───▶│  CLOSURE │
     │                               └──────────────┘    └──────────┘
     │                                      │
     └──────────────────────────────────────┘
           (reject verification → re-open)

Status transitions:
  OPEN            → INVESTIGATION    (root cause analysis begins)
  INVESTIGATION   → CORRECTIVE_ACTION (action plan defined)
  CORRECTIVE_ACTION → VERIFICATION   (action implemented, ready for review)
  VERIFICATION    → CLOSURE          (verified effective)
  VERIFICATION    → OPEN             (verification failed, re-open)
```

### 4.3 CAPA Workflow

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  IDENTIFIED   │───▶│ INVESTIGATION│───▶│ ACTION       │
│              │    │              │    │ PLANNED       │
└──────────────┘    └──────────────┘    └───────┬──────┘
                                                │
                                                ▼
                                        ┌──────────────┐    ┌──────────────┐
                                        │  IN PROGRESS  │───▶│ VERIFICATION │
                                        └──────────────┘    └──────┬───────┘
                                                                    │
                                                                    ▼
                                                            ┌──────────────┐
                                                            │    CLOSED    │
                                                            └──────────────┘

Methods available at investigation stage:
  - 5 Whys
  - Fishbone (Ishikawa) Diagram
  - Pareto Analysis
  - FMEA (Failure Mode & Effects Analysis)
  - Risk-Based Thinking
```

### 4.4 User Authentication Flow

```
┌──────────┐    ┌──────────────────┐    ┌──────────────────┐
│  LOGIN   │───▶│  JWT Validation  │───▶│  Token Response  │
│  /login  │    │  (email+password)│    │  accessToken     │
└──────────┘    └──────────────────┘    │  refreshToken    │
     ▲                                  │  user + roles    │
     │                                  └────────┬─────────┘
     │                                           │
     │                                           ▼
     │                                  ┌──────────────────┐
     │                                  │  Store in        │
     │                                  │  Zustand persist │
     │                                  │  localStorage    │
     │                                  └────────┬─────────┘
     │                                           │
     │                                           ▼
     │                                  ┌──────────────────┐
     │                                  │  Redirect to     │
     │                                  │  /dashboard      │
     │                                  └──────────────────┘
     │
     └──────────────────────────────────┐
                                        │
     Token refresh on 401:              │
     ┌──────────────────┐               │
     │ 401 from API     │───────────────┘
     └────────┬─────────┘
              │
              ▼
     ┌──────────────────┐    ┌──────────────────┐
     │  POST /auth/     │───▶│  New tokens      │
     │  refresh         │    │  stored, request │
     │  (refreshToken)  │    │  retried         │
     └──────────────────┘    └──────────────────┘
              │
              │ on failure
              ▼
     ┌──────────────────┐
     │  logout()        │
     │  redirect /login │
     └──────────────────┘
```

---

## 5. User Roles Matrix

| Role | Slug | Permissions | Description |
|------|------|-------------|-------------|
| **System Administrator** | `admin` | ALL (create/read/update/delete/approve on ALL modules) | Full system access, user management, configuration |
| **Quality Manager** | `quality_manager` | audit.*, finding.*, ncr.*, capa.*, program.*, checklist.*, report.*, risk.*, document.* | Manages QMS, reviews all audits and CAPAs |
| **Lead Auditor** | `lead_auditor` | audit.*, finding.*, checklist.* (create/read/update), ncr.* (create/read/update), report.* (read) | Leads audit teams, writes findings, reviews evidence |
| **Internal Auditor** | `internal_auditor` | audit.* (read), checklist.* (read/execute), finding.* (create/read), ncr.* (create/read) | Executes assigned audits, fills checklists, reports findings |
| **Department Manager** | `dept_manager` | finding.* (read, update assigned), ncr.* (read, update assigned), capa.* (create/read/update), risk.* (read) | Manages department corrective actions, assigns resources |
| **Auditee** | `auditee` | checklist.* (read responses), finding.* (read assigned) | Participates in audits, responds to auditor requests |
| **Process Owner** | `process_owner` | risk.* (create/read/update own), finding.* (read), document.* (read/update own) | Owns process risks and document updates |
| **Top Management** | `top_management` | management-review.*, report.* (read), dashboard.* (read) | Reviews management review inputs, makes strategic decisions |
| **Document Controller** | `doc_controller` | document.* (create/read/update/delete/approve) | Manages document lifecycle, controlled copies |
| **Viewer** | `viewer` | audit.*, finding.*, ncr.*, capa.*, report.*, risk.*, document.* (read-only) | Read-only access for external auditors or consultants |

Permission structure: `<module>.<action>` where actions = `create`, `read`, `update`, `delete`, `approve`.

---

## 6. API Structure

### 6.1 Endpoint Map

All endpoints under `/api/v1/` (with automatic redirect from `/api/`).

| Module | Endpoints |
|--------|-----------|
| **Auth** | `POST /auth/login`, `POST /auth/register`, `POST /auth/refresh`, `GET /auth/profile` |
| **Dashboard** | `GET /dashboard/kpis`, `/audit-progress`, `/findings-summary`, `/overdue-items`, `/department-performance`, `/trends`, `/clause-heatmap`, `/calendar` |
| **Audit Programs** | CRUD + `/:id/generate-schedule`, `/:id/matrix`, `/:id/resource-report` |
| **Audits** | CRUD + `/:id/status`, `/:id/auditors`, `/:id/clauses`, `/:id/report`, `/:id/agendas/*`, `/:id/risks/*` |
| **Checklists** | `templates/*`, `sections/*`, `questions/*`, `responses/*`, `evidence/*` |
| **Findings** | CRUD + `/by-audit/:id`, `/by-department/:id`, `/:id/close` |
| **NCRs** | CRUD + `/:id/status`, `/:id/investigation`, `/:id/verification` |
| **CAPA** | CRUD + `/:id/status`, `/:id/actions`, `/:id/effectiveness` |
| **Auditors** | CRUD + `/:id/certifications`, `/:id/training`, `/:id/competence`, `/available` |
| **Documents** | CRUD + `/:id/status`, `/:id/versions`, `/:id/links` |
| **Risks** | `risks/*`, `opportunities/*`, `compliance-obligations/*`, `/:id/escalate`, `/:id/link-finding` |
| **Management Review** | CRUD + `/:id/inputs`, `/:id/outputs`, `/:id/generate-inputs` |
| **Reporting** | `GET /reports/audit`, `/ncr`, `/capa`, `/clause-compliance`, `/department-performance`, `/auditor-performance`, `/executive-summary`, `POST /export` |
| **AI** | `POST /ai/*` (9 endpoints: write-finding, suggest-clauses, generate-ncr, root-cause-analysis, suggest-corrective-action, predict-recurring, generate-audit-report, identify-high-risk-departments, generate-checklist) |
| **Departments** | CRUD + `/tree` |
| **Sites** | CRUD |
| **ISO Standards** | CRUD + `/:id/clauses/*`, `/clauses/all`, `/:id/clause-tree` |
| **Approvals** | CRUD + `/:id/approve`, `/:id/reject` |
| **Attachments** | `POST /upload`, `GET /:id/download`, `DELETE /:id` |
| **Digital Signatures** | CRUD + filter by source |
| **Notifications** | CRUD + `/:id/read`, `/read-all`, `POST /send` |
| **Activity Logs** | `GET /`, `GET /:entityType/:entityId` |
| **Integrations** | `POST /erp/sync`, `CRUD /erp/config`, `GET /erp/logs` |

### 6.2 API Response Format

```json
// List (paginated)
{
  "data": [...],
  "total": 150,
  "page": 1,
  "limit": 10,
  "totalPages": 15
}

// Single item
{
  "id": "uuid",
  "field1": "value",
  "relations": { ... },
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-01-01T00:00:00.000Z"
}

// Error
{
  "statusCode": 401,
  "message": "Invalid credentials",
  "error": "Unauthorized"
}
```

### 6.3 Auto-Numbering Conventions

| Entity | Format | Example |
|--------|--------|---------|
| Audit | `AUD-{YEAR}-{SEQ:4}` | AUD-2026-0001 |
| Finding | `FND-{YEAR}-{SEQ:4}` | FND-2026-0001 |
| NCR | `NCR-{YEAR}-{SEQ:4}` | NCR-2026-0001 |
| CAPA | `CAPA-{YEAR}-{SEQ:4}` | CAPA-2026-0001 |
| Document | `DOC-{YEAR}-{SEQ:4}` | DOC-2026-0001 |
| Risk | `RSK-{YEAR}-{SEQ:4}` | RSK-2026-0001 |
| Opportunity | `OPP-{YEAR}-{SEQ:4}` | OPP-2026-0001 |
| Management Review | `MR-{YEAR}-{SEQ:4}` | MR-2026-0001 |

---

## 7. Dashboard Designs

### 7.1 KPI Cards (Top Row)

```
┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
│ 68%      │ │ 15/22    │ │ 12       │ │ 3 Major  │ │ 8 Minor  │ │ 5 Overdue│
│ Audit    │ │ Planned  │ │ Open     │ │ NCRs     │ │ NCRs     │ │ Actions  │
│ Complete │ │ vs Comp. │ │ Findings │ │          │ │          │ │          │
│ ▲ +12%   │ │          │ │          │ │          │ │          │ │ 🔴       │
└──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘
```

### 7.2 Charts Row

```
┌─────────────────────────┐ ┌─────────────────────────┐
│  Audit Trend (Line)     │ │  Department Perf (Bar)  │
│  ─────────────────────  │ │  ┌──┐                   │
│  ▲    ▲    ▲            │ │  │  │ ┌──┐              │
│  │ \  │ \  │            │ │  │  │ │  │ ┌──┐         │
│  │  \ │  \ │            │ │  │  │ │  │ │  │         │
│  │   \│   \│            │ │  └──┘ └──┘ └──┘         │
│  Q1  Q2  Q3  Q4         │ │  QA  Prod  Eng  Sales   │
└─────────────────────────┘ └─────────────────────────┘
┌─────────────────────────┐ ┌─────────────────────────┐
│  Clause Heatmap         │ │  Finding Severity (Pie) │
│  ┌──┬──┬──┬──┬──┐       │ │    ╭───╮                │
│  │█ │█ │  │█ │  │ Clause│ │   ╱     ╲   Major       │
│  ├──┼──┼──┼──┼──┤       │ │  │   ●   │  Minor       │
│  │  │  │█ │  │█ │    4  │ │   ╲     ╱   Obs         │
│  │  │  │  │  │  │    5  │ │    ╰───╯                │
│  └──┴──┴──┴──┴──┘       │ └─────────────────────────┘
│  4.1 5.2 6.1 7.1 8.3   │
└─────────────────────────┘ └─────────────────────────┘
```

### 7.3 Bottom Row

```
┌─────────────────────────────────┐ ┌─────────────────────────┐
│  Audit Calendar                 │ │  Compliance Scorecard   │
│  ┌──────┬──────┬──────┬──────┐  │ │  ISO 9001: ████████░░ 80%│
│  │ Mon  │ Tue  │ Wed  │ Thu  │  │ │  ISO 14001: ██████░░░ 65%│
│  │      │      │      │      │  │ │  ISO 45001: ███████░░ 75%│
│  │  🔵  │      │  🔵  │      │  │ │                         │
│  │  Aud1 │      │  Aud2│      │  │ │  Dept Rankings:        │
│  │      │  🔴  │      │      │  │ │  1. QA     92%          │
│  │      │  Ovrd │      │      │  │ │  2. Eng    85%          │
│  └──────┴──────┴──────┴──────┘  │ │  3. Prod   78%          │
└─────────────────────────────────┘ └─────────────────────────┘
```

---

## 8. Audit Lifecycle Design

### 8.1 State Machine

```
States:        draft | planned | scheduled | in_progress | completed | awaiting_followup | closed

Transitions:
  draft              → planned          (Plan created, team assigned)
  planned            → scheduled        (Dates confirmed, checklist assigned)
  scheduled          → in_progress       (Opening meeting held, audit starts)
  in_progress        → completed         (Closing meeting held, report drafted)
  completed          → awaiting_followup (Findings/NCRs require CAPA)
  completed          → closed            (No findings, or all closed)
  awaiting_followup  → closed            (All CAPAs verified effective)
  awaiting_followup  → scheduled         (Follow-up audit scheduled)
```

### 8.2 Audit Data Model

```typescript
Audit {
  id: uuid
  auditNumber: string        // AUD-2026-0001
  programId?: uuid
  auditType: enum            // internal | process | department | project | site | supplier | compliance | special | follow_up
  title: string
  scope?: text
  objectives?: text
  criteria?: text
  status: enum               // draft | planned | scheduled | in_progress | completed | awaiting_followup | closed
  departmentId?: uuid
  processId?: uuid
  projectId?: uuid
  siteId?: uuid
  startDate?: date
  endDate?: date
  scheduledStart?: timestamp
  scheduledEnd?: timestamp
  leadAuditorId?: uuid
  isRecurring: boolean
  recurrenceRule?: string    // RRULE format
  parentAuditId?: uuid       // for follow-up audits
  riskLevel?: enum           // low | medium | high | critical

  relations:
    program: AuditProgram
    leadAuditor: User
    auditors: User[]
    auditees: User[]
    clauses: IsoClause[]
    agendas: AuditAgenda[]
    risks: AuditRisk[]
    calendarEvents: AuditCalendarEvent[]
    findings: Finding[]
    ncrs: Ncr[]
}
```

### 8.3 Audit Types Supported

| Audit Type | Scope | Frequency | Typical Duration |
|------------|-------|-----------|------------------|
| Internal | Full or partial QMS | Annual/6-month | 2-5 days |
| Process | Single process | Per process risk | 1-2 days |
| Department | Single department | Per department risk | 1-3 days |
| Project | Specific project | Per project phase | 1-5 days |
| Site | Single site/location | Per site risk | 1-5 days |
| Supplier | External supplier | Per supplier risk | 0.5-2 days |
| Compliance | Regulatory requirement | As needed | 1-3 days |
| Special | Management request | Ad-hoc | As defined |
| Follow-up | Previous audit CAPA verification | After CAPA closure | 0.5-1 day |

---

## 9. NCR Workflow Design

### 9.1 State Machine

```
States:        open | investigation | corrective_action | verification | closure

Transitions:
  open                → investigation        (Root cause analysis initiated)
  investigation       → corrective_action    (Root cause identified, action plan created)
  corrective_action   → verification         (Actions implemented, evidence uploaded)
  verification        → closure              (Verified effective by lead auditor)
  verification        → open                 (Verification failed, re-opened for further actions)
```

### 9.2 NCR Data Model

```typescript
Ncr {
  id: uuid
  ncrNumber: string           // NCR-2026-0001
  findingId?: uuid
  auditId?: uuid
  clauseId?: uuid
  description: text
  evidence?: text
  riskLevel: enum             // low | medium | high | critical
  rootCause?: text
  rootCauseMethod?: enum      // 5_why | fishbone | pareto | fmea | risk_based
  responsibleOwnerId?: uuid
  dueDate: date
  status: enum                // open | investigation | corrective_action | verification | closure
  openedDate: date
  closedDate?: date
  electronicSignatureRequired: boolean
  electronicSignatureCollected: boolean

  relations:
    finding: Finding
    audit: Audit
    clause: IsoClause
    responsibleOwner: User
    investigations: NcrInvestigation[]
    verifications: NcrVerification[]
    signatures: DigitalSignature[]
    capa: CapaRecord
}
```

### 9.3 Severity Classification

| Severity | Definition | Response Time | Required Approval |
|----------|-----------|---------------|-------------------|
| Critical | Imminent risk to product/regulatory non-compliance | 24 hours | Quality Manager |
| High | Major nonconformity requiring immediate action | 72 hours | Lead Auditor |
| Medium | Minor nonconformity, isolated incident | 2 weeks | Department Manager |
| Low | Observation or improvement opportunity | 1 month | Process Owner |

---

## 10. AI Integration Strategy

### 10.1 Architecture

```
┌────────────────────────────────────────────┐
│              Frontend                       │
│  AiAssistant.tsx (chat UI)                 │
│  QuickActions (preset prompts)             │
└──────────────────┬─────────────────────────┘
                   │
                   ▼
┌────────────────────────────────────────────┐
│         Backend — AI Module                │
│                                            │
│  POST /ai/write-finding                    │
│  POST /ai/suggest-clauses                  │
│  POST /ai/generate-ncr                     │
│  POST /ai/root-cause-analysis              │
│  POST /ai/suggest-corrective-action        │
│  POST /ai/predict-recurring                │
│  POST /ai/generate-audit-report            │
│  POST /ai/identify-high-risk-departments   │
│  POST /ai/generate-checklist               │
│                                            │
│  AiService (prompt templates + caching)    │
│  Caching layer (in-memory TTL cache)       │
└──────────────────┬─────────────────────────┘
                   │
                   ▼
┌────────────────────────────────────────────┐
│    External LLM API (OpenAI / Anthropic)   │
│    or on-prem model for data privacy       │
└────────────────────────────────────────────┘
```

### 10.2 AI Prompt Templates

Each AI endpoint uses a structured prompt template:

```
write-finding:
  "Given an audit context (department={dept}, clause={clause},
   observation="{observation}", severity={severity}), write a
   professional audit finding with: description, evidence required,
   ISO clause reference, and recommended corrective action."

root-cause-analysis:
  "Given the NCR description="{description}", evidence="{evidence}",
   and department="{dept}", perform a root cause analysis using
   {method} methodology. Suggest possible causes and recommend
   corrective actions."

predict-recurring:
  "Analyze the following historical NCR data: {ncrHistory}.
   Identify patterns and predict departments or processes at risk
   of recurring nonconformities. Provide a risk score for each."
```

### 10.3 AI Caching Strategy

- **In-memory cache** with TTL (default: 1 hour)
- **Cache key**: `{endpoint}:{JSON.stringify(params)}`
- **Invalidation**: On new findings/NCRs related to same department/clause
- **Purpose**: Reduce API costs, speed up repeated queries (e.g., same clause suggestion)

### 10.4 Data Privacy Considerations

- All AI processing done server-side, never expose raw data to client
- Option to use on-prem LLM (Llama, Mistral) for sensitive audit data
- Audit trail of all AI-generated content (activity log)
- Human-in-the-loop: AI suggestions are drafts — human review required before formal use

---

## Appendix: Technology Stack Summary

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend | React + TypeScript | 18 / 5.7 |
| Build | Vite | 6.4 |
| Routing | react-router-dom | 6.x |
| State | Zustand + TanStack Query | 4.x / 5.x |
| Styling | Tailwind CSS | 3.x |
| Charts | recharts | 2.x |
| Calendar | react-big-calendar | 1.x |
| i18n | i18next + react-i18next | 23.x |
| HTTP | Axios | 1.x |
| Forms | react-hook-form | 7.x |
| Backend | NestJS | 10.x |
| ORM | TypeORM | 0.3.x |
| Auth | Passport + JWT + bcryptjs | latest |
| Validation | class-validator + class-transformer | latest |
| Database | PostgreSQL | 16 |
| Containers | Docker + Docker Compose | latest |
| CI | GitHub Actions | - |
