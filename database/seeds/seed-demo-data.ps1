# IMS Platform - Demo Data Seed Script
# Creates sample departments, sites, users, audits, findings, NCRs, CAPAs

$env:PGPASSWORD = "postgres"
$PSQL = "C:\Program Files\PostgreSQL\18\bin\psql.exe"
$SQL_FILE = Join-Path -Path $env:TEMP -ChildPath "ims_demo_seed_$(Get-Random).sql"

$sql = @'
-- ============================================================================
-- IMS Platform: Demo Data Seed
-- Target: PostgreSQL 18, Database: ims_db
-- ============================================================================

DO $$
DECLARE
  -- User IDs
  v_admin_id UUID;
  v_qm_id UUID;
  v_la_id UUID;
  v_dm_id UUID;
  v_au1_id UUID;
  v_au2_id UUID;

  -- Department IDs
  v_qa_id UUID;
  v_prod_id UUID;
  v_eng_id UUID;
  v_hr_id UUID;
  v_ehs_id UUID;
  v_maint_id UUID;
  v_log_id UUID;
  v_it_id UUID;

  -- Site IDs
  v_hq_id UUID;
  v_pl1_id UUID;
  v_pl2_id UUID;

  -- Clause IDs
  v_clause1 UUID;
  v_clause2 UUID;
  v_clause3 UUID;
  v_clause4 UUID;
  v_clause5 UUID;

  -- Program ID
  v_program_id UUID;

  -- Audit IDs
  v_audit1_id UUID;
  v_audit2_id UUID;
  v_audit3_id UUID;

  -- Finding IDs
  v_finding1 UUID;
  v_finding2 UUID;
  v_finding3 UUID;
  v_finding4 UUID;
  v_finding5 UUID;

  -- NCR IDs
  v_ncr1 UUID;
  v_ncr2 UUID;
  v_ncr3 UUID;
BEGIN
  -- Skip if data already exists
  IF EXISTS (SELECT 1 FROM "departments" LIMIT 1) THEN
    RAISE NOTICE 'Demo data already exists, skipping';
    RETURN;
  END IF;

  -- ============================================================================
  -- 1. DEPARTMENTS
  -- ============================================================================
  INSERT INTO "departments" ("id", "name", "code", "isActive", "createdAt")
  VALUES
    (gen_random_uuid(), 'Quality Assurance',              'QA',    true, NOW()),
    (gen_random_uuid(), 'Production',                     'PROD',  true, NOW()),
    (gen_random_uuid(), 'Engineering',                    'ENG',   true, NOW()),
    (gen_random_uuid(), 'Human Resources',                'HR',    true, NOW()),
    (gen_random_uuid(), 'Environment, Health & Safety',   'EHS',   true, NOW()),
    (gen_random_uuid(), 'Maintenance',                    'MAINT', true, NOW()),
    (gen_random_uuid(), 'Logistics & Supply Chain',       'LOG',   true, NOW()),
    (gen_random_uuid(), 'Information Technology',         'IT',    true, NOW());

  SELECT id INTO v_qa_id    FROM "departments" WHERE code = 'QA';
  SELECT id INTO v_prod_id  FROM "departments" WHERE code = 'PROD';
  SELECT id INTO v_eng_id   FROM "departments" WHERE code = 'ENG';
  SELECT id INTO v_hr_id    FROM "departments" WHERE code = 'HR';
  SELECT id INTO v_ehs_id   FROM "departments" WHERE code = 'EHS';
  SELECT id INTO v_maint_id FROM "departments" WHERE code = 'MAINT';
  SELECT id INTO v_log_id   FROM "departments" WHERE code = 'LOG';
  SELECT id INTO v_it_id    FROM "departments" WHERE code = 'IT';

  -- ============================================================================
  -- 2. SITES
  -- ============================================================================
  INSERT INTO "sites" ("id", "name", "code", "address", "city", "country", "isActive", "createdAt")
  VALUES
    (gen_random_uuid(), 'Headquarters - Cairo',      'HQ-CAI',  'Cairo, Egypt',     'Cairo',      'Egypt', true, NOW()),
    (gen_random_uuid(), 'Plant 1 - Alexandria',       'PLT-ALX', 'Alexandria, Egypt','Alexandria', 'Egypt', true, NOW()),
    (gen_random_uuid(), 'Plant 2 - Port Said',        'PLT-PSD', 'Port Said, Egypt', 'Port Said',  'Egypt', true, NOW());

  SELECT id INTO v_hq_id  FROM "sites" WHERE code = 'HQ-CAI';
  SELECT id INTO v_pl1_id FROM "sites" WHERE code = 'PLT-ALX';
  SELECT id INTO v_pl2_id FROM "sites" WHERE code = 'PLT-PSD';

  -- ============================================================================
  -- 3. ADDITIONAL USERS
  -- ============================================================================
  SELECT id INTO v_admin_id FROM "users" WHERE email = 'admin@ims-system.com';

  INSERT INTO "users" ("id", "email", "passwordHash", "firstName", "lastName", "jobTitle", "departmentId", "siteId", "isActive", "createdAt")
  VALUES
    (gen_random_uuid(), 'quality.manager@ims-system.com',  '$2a$12$LJ3m4ys3Lk0TSwHnbfOMiOXPm1Qlq2q3y4x5a6b7c8d9e0f1a2b3c4d', 'Ahmed', 'Hassan',  'Quality Manager',     v_qa_id,  v_hq_id,  true, NOW()),
    (gen_random_uuid(), 'lead.auditor@ims-system.com',     '$2a$12$LJ3m4ys3Lk0TSwHnbfOMiOXPm1Qlq2q3y4x5a6b7c8d9e0f1a2b3c4d', 'Sara',  'Mohamed',  'Lead Auditor',        v_qa_id,  v_hq_id,  true, NOW()),
    (gen_random_uuid(), 'dept.manager@ims-system.com',     '$2a$12$LJ3m4ys3Lk0TSwHnbfOMiOXPm1Qlq2q3y4x5a6b7c8d9e0f1a2b3c4d', 'Khaled','Ali',      'Production Manager',  v_prod_id,v_pl1_id, true, NOW()),
    (gen_random_uuid(), 'auditee1@ims-system.com',         '$2a$12$LJ3m4ys3Lk0TSwHnbfOMiOXPm1Qlq2q3y4x5a6b7c8d9e0f1a2b3c4d', 'Mona',  'Ibrahim',  'Production Supervisor',v_prod_id,v_pl1_id, true, NOW()),
    (gen_random_uuid(), 'auditee2@ims-system.com',         '$2a$12$LJ3m4ys3Lk0TSwHnbfOMiOXPm1Qlq2q3y4x5a6b7c8d9e0f1a2b3c4d', 'Yasser','Omar',     'Engineer',            v_eng_id, v_pl2_id, true, NOW());

  SELECT id INTO v_qm_id  FROM "users" WHERE email = 'quality.manager@ims-system.com';
  SELECT id INTO v_la_id  FROM "users" WHERE email = 'lead.auditor@ims-system.com';
  SELECT id INTO v_dm_id  FROM "users" WHERE email = 'dept.manager@ims-system.com';
  SELECT id INTO v_au1_id FROM "users" WHERE email = 'auditee1@ims-system.com';
  SELECT id INTO v_au2_id FROM "users" WHERE email = 'auditee2@ims-system.com';

  -- Assign roles
  INSERT INTO "user_roles" ("usersId", "rolesId")
  SELECT u.id, r.id FROM "users" u, "roles" r
  WHERE (u.email, r.slug) IN (
    ('quality.manager@ims-system.com', 'quality_manager'),
    ('lead.auditor@ims-system.com',    'lead_auditor'),
    ('dept.manager@ims-system.com',    'dept_manager'),
    ('auditee1@ims-system.com',        'auditee'),
    ('auditee2@ims-system.com',        'auditee')
  ) ON CONFLICT DO NOTHING;

  -- ============================================================================
  -- 4. AUDITOR PROFILES
  -- ============================================================================
  INSERT INTO "auditors" ("id", "userId", "qualificationLevel", "yearsExperience", "isActive", "createdAt")
  VALUES
    (gen_random_uuid(), v_qm_id, 'lead',   8, true, NOW()),
    (gen_random_uuid(), v_la_id, 'lead',   5, true, NOW());

  -- ============================================================================
  -- 5. ISO CLAUSES (get first 5 from ISO9001)
  -- ============================================================================
  SELECT id INTO v_clause1 FROM "iso_clauses" WHERE "standardId" = (SELECT id FROM "iso_standards" WHERE code = 'ISO9001') ORDER BY "clauseNumber" LIMIT 1 OFFSET 0;
  SELECT id INTO v_clause2 FROM "iso_clauses" WHERE "standardId" = (SELECT id FROM "iso_standards" WHERE code = 'ISO9001') ORDER BY "clauseNumber" LIMIT 1 OFFSET 1;
  SELECT id INTO v_clause3 FROM "iso_clauses" WHERE "standardId" = (SELECT id FROM "iso_standards" WHERE code = 'ISO9001') ORDER BY "clauseNumber" LIMIT 1 OFFSET 2;
  SELECT id INTO v_clause4 FROM "iso_clauses" WHERE "standardId" = (SELECT id FROM "iso_standards" WHERE code = 'ISO9001') ORDER BY "clauseNumber" LIMIT 1 OFFSET 3;
  SELECT id INTO v_clause5 FROM "iso_clauses" WHERE "standardId" = (SELECT id FROM "iso_standards" WHERE code = 'ISO9001') ORDER BY "clauseNumber" LIMIT 1 OFFSET 4;

  -- ============================================================================
  -- 6. AUDIT PROGRAM
  -- ============================================================================
  INSERT INTO "audit_programs" ("id", "year", "name", "description", "status", "riskBased", "createdById", "createdAt")
  VALUES (gen_random_uuid(), 2026, 'Annual Audit Program 2026', 'Scheduled audits for ISO 9001, ISO 14001, and ISO 45001 compliance.', 'approved', true, v_admin_id, NOW());
  SELECT id INTO v_program_id FROM "audit_programs" WHERE name = 'Annual Audit Program 2026';

  -- ============================================================================
  -- 7. AUDIT PROGRAM SCHEDULES (6 months)
  -- ============================================================================
  INSERT INTO "audit_program_schedules" ("id", "programId", "month", "departmentId", "clauseId", "status")
  VALUES
    (gen_random_uuid(), v_program_id, 1, v_qa_id,   v_clause1, 'completed'),
    (gen_random_uuid(), v_program_id, 2, v_prod_id, v_clause2, 'completed'),
    (gen_random_uuid(), v_program_id, 3, v_ehs_id,  v_clause3, 'completed'),
    (gen_random_uuid(), v_program_id, 4, v_eng_id,  v_clause4, 'in_progress'),
    (gen_random_uuid(), v_program_id, 5, v_hr_id,   v_clause5, 'planned'),
    (gen_random_uuid(), v_program_id, 6, v_maint_id,v_clause1, 'planned');

  -- ============================================================================
  -- 8. AUDITS
  -- ============================================================================
  -- Completed audit (Q1)
  INSERT INTO "audits" ("id", "auditNumber", "programId", "auditType", "title", "scope", "status", "departmentId", "siteId", "startDate", "endDate", "leadAuditorId", "riskLevel", "createdById", "createdAt")
  VALUES (gen_random_uuid(), 'AUD-2026-001', v_program_id, 'internal', 'Q1 Internal Audit - Quality Management System', 'Full scope audit of Quality Management System per ISO 9001:2015', 'completed', v_qa_id, v_hq_id, '2026-01-15', '2026-01-20', v_la_id, 'medium', v_admin_id, NOW());
  SELECT id INTO v_audit1_id FROM "audits" WHERE "auditNumber" = 'AUD-2026-001';

  -- In-progress audit (current month)
  INSERT INTO "audits" ("id", "auditNumber", "programId", "auditType", "title", "scope", "status", "departmentId", "siteId", "startDate", "endDate", "scheduledStart", "scheduledEnd", "leadAuditorId", "riskLevel", "createdById", "createdAt")
  VALUES (gen_random_uuid(), 'AUD-2026-002', v_program_id, 'internal', 'Q2 Internal Audit - Production & Operations', 'Production processes, equipment maintenance, and environmental controls', 'in_progress', v_prod_id, v_pl1_id, '2026-04-10', '2026-06-20', '2026-04-10 09:00:00', '2026-06-20 17:00:00', v_qm_id, 'high', v_admin_id, NOW());
  SELECT id INTO v_audit2_id FROM "audits" WHERE "auditNumber" = 'AUD-2026-002';

  -- Planned audit (Q3)
  INSERT INTO "audits" ("id", "auditNumber", "programId", "auditType", "title", "scope", "status", "departmentId", "siteId", "startDate", "endDate", "leadAuditorId", "riskLevel", "createdById", "createdAt")
  VALUES (gen_random_uuid(), 'AUD-2026-003', v_program_id, 'internal', 'Q3 Internal Audit - EH&S Management System', 'Environmental and occupational health & safety per ISO 14001 and ISO 45001', 'planned', v_ehs_id, v_pl2_id, '2026-07-01', '2026-07-15', v_la_id, 'medium', v_admin_id, NOW());
  SELECT id INTO v_audit3_id FROM "audits" WHERE "auditNumber" = 'AUD-2026-003';

  -- ============================================================================
  -- 9. FINDINGS
  -- ============================================================================
  INSERT INTO "findings" ("id", "findingNumber", "auditId", "clauseId", "description", "evidence", "severity", "departmentId", "responsibleUserId", "dueDate", "status", "createdById", "closedAt", "closedById", "createdAt")
  VALUES
    (gen_random_uuid(), 'FND-2026-001', v_audit1_id, v_clause1, 'Calibration records for measuring equipment are outdated',                'Observed during walkthrough audit on site.', 'major',       v_prod_id, v_dm_id,  '2026-06-30', 'open',    v_admin_id, NULL,                        NULL,       NOW()),
    (gen_random_uuid(), 'FND-2026-002', v_audit1_id, v_clause2, 'No evidence of management review meeting minutes for Q1',                   'Reviewed documentation folder.',            'minor',       v_qa_id,   v_dm_id,  '2026-06-30', 'closed',  v_admin_id, '2026-03-15 10:00:00', v_admin_id, NOW()),
    (gen_random_uuid(), 'FND-2026-003', v_audit1_id, v_clause3, 'Emergency exit routes in Plant 1 are partially blocked',                    'Physical inspection of facility.',          'critical',    v_ehs_id,  v_dm_id,  '2026-06-30', 'open',    v_admin_id, NULL,                        NULL,       NOW()),
    (gen_random_uuid(), 'FND-2026-004', v_audit2_id, v_clause4, 'Training records for new employees are incomplete',                         'HR records audit.',                         'minor',       v_hr_id,   v_au1_id, '2026-06-30', 'open',    v_admin_id, NULL,                        NULL,       NOW()),
    (gen_random_uuid(), 'FND-2026-005', v_audit2_id, v_clause5, 'Preventive maintenance schedule not fully documented on production lines',  'Reviewed maintenance logs.',                'observation', v_maint_id,v_au1_id, '2026-07-15', 'open',    v_admin_id, NULL,                        NULL,       NOW());

  SELECT id INTO v_finding1 FROM "findings" WHERE "findingNumber" = 'FND-2026-001';
  SELECT id INTO v_finding2 FROM "findings" WHERE "findingNumber" = 'FND-2026-002';
  SELECT id INTO v_finding3 FROM "findings" WHERE "findingNumber" = 'FND-2026-003';
  SELECT id INTO v_finding4 FROM "findings" WHERE "findingNumber" = 'FND-2026-004';
  SELECT id INTO v_finding5 FROM "findings" WHERE "findingNumber" = 'FND-2026-005';

  -- ============================================================================
  -- 10. NCRs
  -- ============================================================================
  INSERT INTO "ncrs" ("id", "ncrNumber", "findingId", "auditId", "clauseId", "description", "riskLevel", "rootCause", "rootCauseMethod", "responsibleOwnerId", "dueDate", "status", "openedDate", "electronicSignatureRequired", "createdAt")
  VALUES
    (gen_random_uuid(), 'NCR-2026-001', v_finding1, v_audit1_id, v_clause1, 'Calibration records for measuring equipment are outdated',                     'major',    'Lack of defined calibration schedule and responsible person',        '5 Whys',   v_dm_id,  '2026-05-30', 'open',  '2026-02-01', true,  NOW()),
    (gen_random_uuid(), 'NCR-2026-002', v_finding3, v_audit1_id, v_clause3, 'Emergency exit routes in Plant 1 are partially blocked',                        'critical', 'Lack of proper storage space leading to blocked exits',               'Fishbone', v_dm_id,  '2026-05-15', 'open',  '2026-02-01', true,  NOW()),
    (gen_random_uuid(), 'NCR-2026-003', v_finding5, v_audit2_id, v_clause5, 'Preventive maintenance schedule not fully documented on production lines',      'minor',    'No centralized system for maintenance documentation',                  NULL,       v_au1_id, '2026-07-15', 'open',  '2026-04-15', false, NOW());

  SELECT id INTO v_ncr1 FROM "ncrs" WHERE "ncrNumber" = 'NCR-2026-001';
  SELECT id INTO v_ncr2 FROM "ncrs" WHERE "ncrNumber" = 'NCR-2026-002';
  SELECT id INTO v_ncr3 FROM "ncrs" WHERE "ncrNumber" = 'NCR-2026-003';

  -- ============================================================================
  -- 11. CAPAs
  -- ============================================================================
  INSERT INTO "capa_records" ("id", "capaNumber", "ncrId", "type", "title", "description", "rootCauseMethod", "rootCauseDescription", "actionPlan", "responsiblePersonId", "dueDate", "status", "createdById", "createdAt")
  VALUES
    (gen_random_uuid(), 'CAPA-2026-001', v_ncr1, 'corrective', 'Calibration Management Process',
      'Implement a structured calibration management system for all measuring equipment.',
      '5 Whys',
      'No assigned responsibility for calibration tracking',
      '1. Assign calibration coordinator\n2. Create equipment register\n3. Schedule quarterly calibrations\n4. Implement tracking dashboard',
      v_qm_id, '2026-06-30', 'in_progress', v_admin_id, NOW()),
    (gen_random_uuid(), 'CAPA-2026-002', v_ncr2, 'corrective', 'Emergency Exit Clearance',
      'Clear all emergency exits and implement ongoing monitoring.',
      'Fishbone',
      'Storage materials temporarily placed in corridors',
      '1. Immediate clearance of all exits\n2. Assign storage zones\n3. Weekly inspections\n4. Signage improvement',
      v_dm_id, '2026-05-30', 'identified', v_admin_id, NOW());

  RAISE NOTICE 'Demo data seeded successfully: 8 departments, 3 sites, 5 users, 2 auditors, 6 schedules, 3 audits, 5 findings, 3 NCRs, 2 CAPAs';
END;
$$;
'@

try {
  $sql | Out-File -FilePath $SQL_FILE -Encoding utf8 -Force
  Write-Host "Running demo data seed script against ims_db..."
  & $PSQL -U postgres -d ims_db -f $SQL_FILE
  if ($LASTEXITCODE -eq 0) {
    Write-Host "Demo data seed executed successfully"
  } else {
    Write-Host "Demo data seed failed with exit code $LASTEXITCODE" -ForegroundColor Red
  }
} finally {
  if (Test-Path -LiteralPath $SQL_FILE) {
    Remove-Item -LiteralPath $SQL_FILE -Force
  }
}
