# IMS Platform - Entity Relationship Diagram

This ERD represents the core entities and relationships of the Internal Audit Management System.

```mermaid
erDiagram
    USERS ||--o{ AUDITS : creates
    USERS ||--o{ FINDINGS : creates
    USERS ||--o{ NCRS : "responsible owner"
    USERS ||--o{ CAPA_RECORDS : "responsible person"
    USERS ||--o{ USER_ROLES : has
    USERS }o--|| DEPARTMENTS : belongs_to
    USERS }o--|| SITES : belongs_to
    ROLES ||--o{ USER_ROLES : assigned_to
    ROLES ||--o{ ROLE_PERMISSIONS : has
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : granted_to
    DEPARTMENTS ||--o{ DEPARTMENTS : "parent/children"
    DEPARTMENTS ||--o{ AUDITS : audited
    SITES ||--o{ AUDITS : located_at
    PROJECTS ||--o{ AUDITS : includes
    ISO_STANDARDS ||--o{ ISO_CLAUSES : contains
    ISO_CLAUSES ||--o{ AUDIT_ISO_CLAUSES : linked
    AUDITS ||--o{ AUDIT_ISO_CLAUSES : references
    AUDITS ||--o{ AUDIT_AGENDAS : has
    AUDITS ||--o{ AUDIT_RISKS : has
    AUDITS ||--o{ AUDIT_FOLLOW_UPS : has
    AUDITS ||--o{ AUDIT_ATTACHMENTS : has
    AUDITS ||--o{ AUDIT_ACTIVITY_LOGS : logs
    AUDITS ||--o{ FINDINGS : generates
    AUDITS ||--o{ CHECKLIST_RESPONSES : collects
    CHECKLIST_TEMPLATES ||--o{ CHECKLIST_SECTIONS : contains
    CHECKLIST_SECTIONS ||--o{ CHECKLIST_QUESTIONS : contains
    CHECKLIST_QUESTIONS ||--o{ CHECKLIST_RESPONSES : answered_by
    FINDINGS ||--o{ NCRS : triggers
    FINDINGS ||--o{ RISK_FINDING_LINKS : linked
    NCRS ||--o{ NCR_INVESTIGATIONS : has
    NCRS ||--o{ NCR_VERIFICATIONS : has
    NCRS ||--o{ CAPA_RECORDS : leads_to
    CAPA_RECORDS ||--o{ CAPA_ACTIONS : contains
    CAPA_RECORDS ||--o{ CAPA_EFFECTIVENESS_EVALUATIONS : evaluated_by
    RISKS ||--o{ RISK_ESCALATIONS : escalates
    RISKS ||--o{ RISK_FINDING_LINKS : linked
    RISKS ||--o{ OPPORTUNITIES : "related"
    COMPLIANCE_OBLIGATIONS }o--|| RISKS : drives
    AUDIT_PROGRAMS ||--o{ AUDIT_PROGRAM_SCHEDULES : schedules
    AUDIT_PROGRAMS ||--o{ AUDIT_PROGRAM_DEPARTMENTS : covers
    AUDIT_PROGRAMS ||--o{ AUDIT_FREQUENCY_MATRIX : defines
    DOCUMENTS ||--o{ DOCUMENT_VERSIONS : has
    DOCUMENTS ||--o{ DOCUMENT_DISTRIBUTIONS : distributed_via
    DOCUMENTS ||--o{ DOCUMENT_AUDIT_LINKS : linked
    APPROVALS }o--|| DOCUMENTS : approves
    APPROVALS }o--|| USERS : requested_by
    APPROVAL_MATRIX }o--|| APPROVAL_MATRIX_LEVELS : contains
    APPROVAL_MATRIX_LEVELS ||--o{ APPROVAL_MATRIX_APPROVERS : has
    APPROVAL_MATRIX_LEVELS ||--o{ APPROVAL_MATRIX_RULES : governed_by
    MANAGEMENT_REVIEWS ||--o{ REVIEW_INPUTS : has
    MANAGEMENT_REVIEWS ||--o{ REVIEW_OUTPUTS : has
    NOTIFICATIONS }o--|| USERS : sent_to
    ACTIVITY_LOGS }o--|| USERS : performed_by
    ATTACHMENTS }o--|| USERS : uploaded_by
    DIGITAL_SIGNATURES }o--|| USERS : signed_by
    ROOT_CAUSE_ANALYSES }o--|| NCRS : analyzes
    AUDITORS ||--o{ AUDITOR_CERTIFICATIONS : has
    AUDITORS ||--o{ AUDITOR_TRAINING_RECORDS : has
    AUDITORS ||--o{ AUDITOR_COMPETENCE_RECORDS : has
    REPORT_DEFINITIONS ||--o{ REPORT_SCHEDULES : scheduled_in
    REPORT_DEFINITIONS ||--o{ REPORT_EXECUTIONS : executed_as
    WORKFLOW_DEFINITIONS ||--o{ WORKFLOW_STAGES : contains
    WORKFLOW_STAGES ||--o{ WORKFLOW_TRANSITIONS : allows
    WORKFLOW_DEFINITIONS ||--o{ WORKFLOW_INSTANCES : instantiated
    WORKFLOW_INSTANCES ||--o{ WORKFLOW_HISTORY : tracks
    KNOWLEDGE_ARTICLES }o--|| USERS : authored_by
    SYSTEM_SETTINGS ||--|| SYSTEM_SETTINGS : singleton
```

## Legend

| Symbol | Meaning |
|--------|---------|
| `||--o{` | One-to-Many |
| `}o--||` | Many-to-One |
| `||--||` | One-to-One |

## Notes

- All primary keys use UUID v4 (`gen_random_uuid()`).
- Soft delete is not enabled; use audit logs for traceability.
- Foreign keys use `ON DELETE SET NULL` for user references to preserve historical records.
- Many-to-many relationships use junction tables: `user_roles`, `role_permissions`, `audit_auditors`, `audit_auditees`, `audit_iso_clauses`, `document_audit_links`, `risk_finding_links`.

## Generated

Generated automatically from TypeORM entity definitions on 2026-06-18.
