# IMS Platform - PostgreSQL Seed Script
# Seeds permissions, roles, role assignments, ISO standards & clauses

$env:PGPASSWORD = "postgres"
$PSQL = "C:\Program Files\PostgreSQL\18\bin\psql.exe"
$SQL_FILE = Join-Path -Path $env:TEMP -ChildPath "ims_seed_$(Get-Random).sql"

$sql = @'
-- ============================================================================
-- IMS Platform: Database Seed
-- Target: PostgreSQL 18, Database: ims_db
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
  -- Skip if roles already exist
  IF EXISTS (SELECT 1 FROM "roles" LIMIT 1) THEN
    RAISE NOTICE 'Data already exists, skipping seed';
  ELSE
    RAISE NOTICE 'Seeding database...';

    -- --------------------------------------------------------------------------
    -- 1. PERMISSIONS (12 modules x 5 actions = 60 permissions)
    -- --------------------------------------------------------------------------
    INSERT INTO "permissions" ("id", "name", "slug", "module", "action", "createdAt")
    SELECT
      gen_random_uuid(),
      m.module || ':' || a.action,
      m.module || '.' || a.action,
      m.module,
      a.action,
      NOW()
    FROM (VALUES
      ('audit'), ('finding'), ('ncr'), ('capa'), ('program'),
      ('checklist'), ('report'), ('user'), ('role'), ('document'),
      ('risk'), ('system')
    ) AS m(module)
    CROSS JOIN (VALUES
      ('create'), ('read'), ('update'), ('delete'), ('approve')
    ) AS a(action)
    ON CONFLICT ("slug") DO NOTHING;

    -- --------------------------------------------------------------------------
    -- 2. ROLES
    -- --------------------------------------------------------------------------
    INSERT INTO "roles" ("id", "name", "slug", "description", "isSystem", "createdAt")
    VALUES
      (gen_random_uuid(), 'System Administrator', 'admin',            'Full system access',               true, NOW()),
      (gen_random_uuid(), 'Quality Manager',      'quality_manager',  'Manages QMS processes',            true, NOW()),
      (gen_random_uuid(), 'Lead Auditor',         'lead_auditor',     'Leads audit teams',                true, NOW()),
      (gen_random_uuid(), 'Internal Auditor',     'internal_auditor', 'Conducts internal audits',          true, NOW()),
      (gen_random_uuid(), 'Department Manager',   'dept_manager',     'Manages department activities',     true, NOW()),
      (gen_random_uuid(), 'Auditee',              'auditee',          'Subject of audits',                true, NOW()),
      (gen_random_uuid(), 'Process Owner',        'process_owner',    'Owns specific processes',           true, NOW()),
      (gen_random_uuid(), 'Top Management',       'top_management',   'Executive leadership',             true, NOW()),
      (gen_random_uuid(), 'Document Controller',  'doc_controller',   'Manages documents and records',     true, NOW()),
      (gen_random_uuid(), 'Viewer',               'viewer',           'Read-only access',                 true, NOW())
    ON CONFLICT ("slug") DO NOTHING;

    -- --------------------------------------------------------------------------
    -- 3. ASSIGN ALL PERMISSIONS TO ADMIN ROLE
    -- --------------------------------------------------------------------------
    INSERT INTO "role_permissions" ("rolesId", "permissionsId")
    SELECT r.id, p.id
    FROM "roles" r
    CROSS JOIN "permissions" p
    WHERE r."slug" = 'admin'
    ON CONFLICT DO NOTHING;

    -- --------------------------------------------------------------------------
    -- 4. ASSIGN ADMIN ROLE TO EXISTING ADMIN USER
    -- --------------------------------------------------------------------------
    INSERT INTO "user_roles" ("usersId", "rolesId")
    SELECT u.id, r.id
    FROM "users" u
    CROSS JOIN "roles" r
    WHERE u.email = 'admin@ims-system.com' AND r."slug" = 'admin'
    ON CONFLICT DO NOTHING;

    -- --------------------------------------------------------------------------
    -- 5. ISO STANDARDS
    -- --------------------------------------------------------------------------
    INSERT INTO "iso_standards" ("id", "code", "name", "version", "createdAt")
    VALUES
      (gen_random_uuid(), 'ISO9001',  'ISO 9001:2015 - Quality Management',                 '2015', NOW()),
      (gen_random_uuid(), 'ISO14001', 'ISO 14001:2015 - Environmental Management',           '2015', NOW()),
      (gen_random_uuid(), 'ISO45001', 'ISO 45001:2018 - Occupational Health & Safety',      '2018', NOW())
    ON CONFLICT ("code") DO NOTHING;

    -- --------------------------------------------------------------------------
    -- 6. ISO CLAUSES (Clauses 1-10 for each standard)
    -- --------------------------------------------------------------------------
    -- ISO 9001:2015
    INSERT INTO "iso_clauses" ("id", "standardId", "clauseNumber", "title", "createdAt")
    SELECT gen_random_uuid(), s.id, c.num, c.title, NOW()
    FROM "iso_standards" s
    CROSS JOIN (VALUES
      ('1',  '1 Scope'),
      ('2',  '2 Normative references'),
      ('3',  '3 Terms and definitions'),
      ('4',  '4 Context of the organization'),
      ('5',  '5 Leadership'),
      ('6',  '6 Planning'),
      ('7',  '7 Support'),
      ('8',  '8 Operation'),
      ('9',  '9 Performance evaluation'),
      ('10', '10 Improvement')
    ) AS c(num, title)
    WHERE s.code = 'ISO9001';

    -- ISO 14001:2015
    INSERT INTO "iso_clauses" ("id", "standardId", "clauseNumber", "title", "createdAt")
    SELECT gen_random_uuid(), s.id, c.num, c.title, NOW()
    FROM "iso_standards" s
    CROSS JOIN (VALUES
      ('1',  '1 Scope'),
      ('2',  '2 Normative references'),
      ('3',  '3 Terms and definitions'),
      ('4',  '4 Context of the organization'),
      ('5',  '5 Leadership'),
      ('6',  '6 Planning'),
      ('7',  '7 Support'),
      ('8',  '8 Operation'),
      ('9',  '9 Performance evaluation'),
      ('10', '10 Improvement')
    ) AS c(num, title)
    WHERE s.code = 'ISO14001';

    -- ISO 45001:2018
    INSERT INTO "iso_clauses" ("id", "standardId", "clauseNumber", "title", "createdAt")
    SELECT gen_random_uuid(), s.id, c.num, c.title, NOW()
    FROM "iso_standards" s
    CROSS JOIN (VALUES
      ('1',  '1 Scope'),
      ('2',  '2 Normative references'),
      ('3',  '3 Terms and definitions'),
      ('4',  '4 Context of the organization'),
      ('5',  '5 Leadership'),
      ('6',  '6 Planning'),
      ('7',  '7 Support'),
      ('8',  '8 Operation'),
      ('9',  '9 Performance evaluation'),
      ('10', '10 Improvement')
    ) AS c(num, title)
    WHERE s.code = 'ISO45001';

    RAISE NOTICE 'Seed completed successfully';
  END IF;
END;
$$;
'@

try {
  $sql | Out-File -FilePath $SQL_FILE -Encoding utf8 -Force
  Write-Host "Running seed script against ims_db..."
  & $PSQL -U postgres -d ims_db -f $SQL_FILE
  if ($LASTEXITCODE -eq 0) {
    Write-Host "Seed script executed successfully"
  } else {
    Write-Host "Seed script failed with exit code $LASTEXITCODE" -ForegroundColor Red
  }
} finally {
  if (Test-Path -LiteralPath $SQL_FILE) {
    Remove-Item -LiteralPath $SQL_FILE -Force
  }
}
