import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { dataSourceOptions } from '../apps/api/src/database/ormconfig';

async function seed() {
  const ds = new DataSource({ ...dataSourceOptions, synchronize: false });
  await ds.initialize();
  console.log('Connected');

  const existing = await ds.query(`SELECT COUNT(*) as cnt FROM departments`);
  const hasData = parseInt(existing[0].cnt) > 0;
  if (hasData) {
    console.log('Core data exists, skipping core seed');
  }

  // Departments
  const depts: Record<string, string> = {};
  if (!hasData) {
  const deptNames = [
    { name: 'Quality Assurance', code: 'QA' },
    { name: 'Production', code: 'PROD' },
    { name: 'Engineering', code: 'ENG' },
    { name: 'Human Resources', code: 'HR' },
    { name: 'Environment, Health & Safety', code: 'EHS' },
    { name: 'Maintenance', code: 'MAINT' },
    { name: 'Logistics & Supply Chain', code: 'LOG' },
    { name: 'Information Technology', code: 'IT' },
  ];
  for (const d of deptNames) {
    const r = await ds.query(`INSERT INTO departments (id, name, code, "isActive") VALUES (gen_random_uuid(), $1, $2, true) RETURNING id`, [d.name, d.code]);
    depts[d.code] = r[0].id;
  }
  console.log('Departments created');

  // ISO Clauses (get first 5)
  const clauses = await ds.query(`SELECT id FROM iso_clauses LIMIT 5`);

  // Users
  const seedPassword = process.env.SEED_DEMO_PASSWORD;
  if (!seedPassword || seedPassword === 'Password@123') {
    throw new Error(
      'SEED_DEMO_PASSWORD environment variable must be set to a strong, unique password. ' +
      'Generate one with: node -e "console.log(require(\'crypto\').randomBytes(16).toString(\'hex\'))"'
    );
  }
  const pwdHash = await bcrypt.hash(seedPassword, 12);
  const users: Record<string, string> = {};
  const userData = [
    { key: 'admin', email: 'admin@ims-system.com', first: 'Admin', last: 'User', job: 'System Admin', dept: 'QA', role: 'system_administrator' },
    { key: 'qm', email: 'quality.manager@ims-system.com', first: 'Ahmed', last: 'Hassan', job: 'Quality Manager', dept: 'QA', role: 'quality_manager' },
    { key: 'la', email: 'lead.auditor@ims-system.com', first: 'Sara', last: 'Mohamed', job: 'Lead Auditor', dept: 'QA', role: 'lead_auditor' },
    { key: 'dm', email: 'dept.manager@ims-system.com', first: 'Khaled', last: 'Ali', job: 'Production Manager', dept: 'PROD', role: 'dept_manager' },
    { key: 'au1', email: 'auditee1@ims-system.com', first: 'Mona', last: 'Ibrahim', job: 'Production Supervisor', dept: 'PROD', role: 'auditee' },
    { key: 'au2', email: 'auditee2@ims-system.com', first: 'Yasser', last: 'Omar', job: 'Engineer', dept: 'ENG', role: 'auditee' },
  ];
  for (const u of userData) {
    const r = await ds.query(
      `INSERT INTO users (id, email, "passwordHash", "firstName", "lastName", "jobTitle", "departmentId", "isActive")
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, true) RETURNING id`,
      [u.email, pwdHash, u.first, u.last, u.job, depts[u.dept]]
    );
    users[u.key] = r[0].id;
  }
  console.log('Users created');

  // Roles
  const roles = await ds.query(`SELECT id, slug FROM roles`);

  // Assign roles
  for (const u of userData) {
    const role = roles.find((r: any) => r.slug === u.role);
    if (role) {
      await ds.query(`INSERT INTO user_roles ("userId", "roleId") VALUES ($1, $2) ON CONFLICT DO NOTHING`, [users[u.key], role.id]);
    }
  }
  console.log('Roles assigned');

  // Audits
  const auditData = [
    { num: 'AUD-2026-001', title: 'Q1 Internal Audit - Quality Management System', status: 'completed', dept: 'QA', start: '2026-01-15', end: '2026-01-20', lead: 'la', risk: 'medium' },
    { num: 'AUD-2026-002', title: 'Q2 Internal Audit - Production & Operations', status: 'in_progress', dept: 'PROD', start: '2026-04-10', end: '2026-06-20', lead: 'qm', risk: 'high' },
    { num: 'AUD-2026-003', title: 'Q3 Internal Audit - EH&S Management System', status: 'planned', dept: 'EHS', start: '2026-07-01', end: '2026-07-15', lead: 'la', risk: 'medium' },
  ];
  const auditIds: string[] = [];
  for (const a of auditData) {
    const r = await ds.query(
      `INSERT INTO audits (id, "auditNumber", "auditType", title, status, "departmentId", "startDate", "endDate", "leadAuditorId", "riskLevel", "createdById")
       VALUES (gen_random_uuid(), $1, 'internal', $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
      [a.num, a.title, a.status, depts[a.dept], a.start, a.end, users[a.lead], a.risk, users.admin]
    );
    auditIds.push(r[0].id);
  }
  console.log('Audits created');

  // Findings
  const findingDesc = [
    { desc: 'Calibration records for measuring equipment are outdated', severity: 'major', dept: 'PROD', auditIdx: 0, clauseIdx: 0 },
    { desc: 'No evidence of management review meeting minutes for Q1', severity: 'minor', dept: 'QA', auditIdx: 0, clauseIdx: 1 },
    { desc: 'Emergency exit routes in Plant 1 are partially blocked', severity: 'critical', dept: 'EHS', auditIdx: 0, clauseIdx: 2 },
    { desc: 'Training records for new employees are incomplete', severity: 'minor', dept: 'HR', auditIdx: 1, clauseIdx: 3 },
    { desc: 'Preventive maintenance schedule not fully documented', severity: 'observation', dept: 'MAINT', auditIdx: 1, clauseIdx: 4 },
  ];
  const findingIds: string[] = [];
  for (let i = 0; i < findingDesc.length; i++) {
    const f = findingDesc[i];
    const r = await ds.query(
      `INSERT INTO findings (id, "findingNumber", "auditId", "clauseId", description, severity, "departmentId", "responsibleUserId", "dueDate", status, "createdById")
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
      [`FND-2026-${String(i + 1).padStart(3, '0')}`, auditIds[f.auditIdx], clauses[f.clauseIdx % clauses.length].id,
       f.desc, f.severity, depts[f.dept], users.dm, '2026-06-30', i === 0 ? 'open' : (i < 3 ? 'closed' : 'open'), users.admin]
    );
    findingIds.push(r[0].id);
  }
  console.log('Findings created');

  // NCRs
  const ncrData = [
    { findingIdx: 0, auditIdx: 0, level: 'major', clauseIdx: 0, owner: 'dm' },
    { findingIdx: 2, auditIdx: 0, level: 'critical', clauseIdx: 2, owner: 'dm' },
    { findingIdx: 4, auditIdx: 1, level: 'minor', clauseIdx: 4, owner: 'au1' },
  ];
  const ncrIds: string[] = [];
  for (let i = 0; i < ncrData.length; i++) {
    const n = ncrData[i];
    const r = await ds.query(
      `INSERT INTO ncrs (id, "ncrNumber", "findingId", "auditId", "clauseId", description, "riskLevel", "responsibleOwnerId", "dueDate", status)
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, 'open') RETURNING id`,
      [`NCR-2026-${String(i + 1).padStart(3, '0')}`, findingIds[n.findingIdx], auditIds[n.auditIdx],
       clauses[n.clauseIdx % clauses.length].id, findingDesc[n.findingIdx].desc, n.level, users[n.owner], '2026-06-30']
    );
    ncrIds.push(r[0].id);
  }
  console.log('NCRs created');

  // CAPAs
  const capaData = [
    { ncrIdx: 0, title: 'Calibration Management Process', type: 'corrective', owner: 'qm', status: 'in_progress' },
    { ncrIdx: 1, title: 'Emergency Exit Clearance', type: 'corrective', owner: 'dm', status: 'identified' },
  ];
  for (let i = 0; i < capaData.length; i++) {
    const c = capaData[i];
    await ds.query(
      `INSERT INTO capa_records (id, "capaNumber", "ncrId", type, title, "responsiblePersonId", "dueDate", status, "createdById")
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8)`,
      [`CAPA-2026-${String(i + 1).padStart(3, '0')}`, ncrIds[c.ncrIdx], c.type, c.title, users[c.owner], '2026-07-30', c.status, users.admin]
    );
  }
  console.log('CAPAs created');
  } // end if (!hasData)

  // === Suppliers ===
  const supCount = await ds.query(`SELECT COUNT(*) as cnt FROM suppliers`);
  if (parseInt(supCount[0].cnt) === 0) {
    for (const s of [
      { num: 'SUP-00001', name: 'Egyptian Steel Co.', nameAr: 'شركة الحديد المصرية', contact: 'Ahmed Mahmoud', email: 'info@egyptiansteel.com', phone: '+20-2-12345678', addr: 'Cairo Industrial Zone', cat: 'Raw Materials', status: 'approved', score: 92 },
      { num: 'SUP-00002', name: 'TechVision IT Solutions', nameAr: 'حلول تك فيجن', contact: 'Sara Ali', email: 'contact@techvision.com', phone: '+20-2-23456789', addr: 'Smart Village, Giza', cat: 'IT', status: 'approved', score: 88 },
      { num: 'SUP-00003', name: 'SafeGuard Equipment', nameAr: 'معدات الحراسة الآمنة', contact: 'Khaled Hassan', email: 'sales@safeguard.com', phone: '+20-2-34567890', addr: '10th of Ramadan City', cat: 'Equipment', status: 'pending', score: null },
      { num: 'SUP-00004', name: 'Precision Calibration Services', nameAr: 'خدمات المعايرة الدقيقة', contact: 'Omar El-Sayed', email: 'info@precisioncal.com', phone: '+20-2-56789012', addr: 'Maadi, Cairo', cat: 'Services', status: 'approved', score: 95 },
    ] as any) {
      const r = await ds.query(`INSERT INTO suppliers (id, "supplierNumber", name, "nameAr", "contactPerson", email, phone, address, category, status, "lastScore", "isActive") VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, true) RETURNING id`, [s.num, s.name, s.nameAr, s.contact, s.email, s.phone, s.addr, s.cat, s.status, s.score]);
      if (s.score) {
        await ds.query(`INSERT INTO supplier_evaluations (id, "supplierId", "evaluationDate", "totalScore") VALUES (gen_random_uuid(), $1, NOW(), $2)`, [r[0].id, s.score]);
      }
    }
    console.log('Suppliers created');
  }

  // === Customer Satisfaction Surveys ===
  const surveyCount = await ds.query(`SELECT COUNT(*) as cnt FROM customer_satisfaction_surveys`);
  if (parseInt(surveyCount[0].cnt) === 0) {
    const dept = await ds.query(`SELECT id FROM departments LIMIT 1`);
    await ds.query(`INSERT INTO customer_satisfaction_surveys (id, "surveyNumber", title, "surveyType", "startDate", "endDate", status) VALUES (gen_random_uuid(), 'CSRV-00001', 'Q2 2026 Customer Satisfaction Survey', 'Customer', '2026-04-01', '2026-06-30', 'active')`);
    await ds.query(`INSERT INTO customer_satisfaction_surveys (id, "surveyNumber", title, "surveyType", "startDate", "endDate", status) VALUES (gen_random_uuid(), 'CSRV-00002', 'Employee Engagement Survey 2026', 'Employee', '2026-05-01', '2026-05-31', 'closed')`);
    await ds.query(`INSERT INTO customer_satisfaction_surveys (id, "surveyNumber", title, "surveyType", "startDate", "endDate", status) VALUES (gen_random_uuid(), 'CSRV-00003', 'New Product Feedback', 'Customer', '2026-07-01', '2026-08-31', 'draft')`);
    console.log('Customer satisfaction surveys created');
  }

  // === Assets ===
  const assetCount = await ds.query(`SELECT COUNT(*) as cnt FROM assets`);
  if (parseInt(assetCount[0].cnt) === 0) {
    const dept = await ds.query(`SELECT id FROM departments LIMIT 1`);
    await ds.query(`INSERT INTO assets (id, "assetNumber", name, model, "serialNumber", category, location, manufacturer, "purchaseDate", "warrantyExpiry", "calibrationFrequencyDays", status, "isActive") VALUES (gen_random_uuid(), 'AST-00001', 'Digital Multimeter', 'Fluke 87V', 'FL-874521', 'Measurement', 'Lab 101', 'Fluke Corporation', '2024-01-15', '2027-01-15', 180, 'active', true)`);
    await ds.query(`INSERT INTO assets (id, "assetNumber", name, model, "serialNumber", category, location, manufacturer, "purchaseDate", "warrantyExpiry", "calibrationFrequencyDays", "lastCalibrationDate", "nextCalibrationDue", status, "isActive") VALUES (gen_random_uuid(), 'AST-00002', 'Temperature Calibrator', 'Beamex MC6-T', 'BM-635241', 'Calibration', 'Lab 102', 'Beamex', '2023-06-01', '2026-06-01', 365, '2025-12-01', '2026-12-01', 'active', true)`);
    await ds.query(`INSERT INTO assets (id, "assetNumber", name, model, "serialNumber", category, location, manufacturer, "calibrationFrequencyDays", "lastCalibrationDate", "nextCalibrationDue", status, "isActive") VALUES (gen_random_uuid(), 'AST-00003', 'Pressure Gauge', 'Wika 732.01', 'WK-987654', 'Measurement', 'Production Floor A', 'Wika', 90, '2026-05-01', '2026-08-01', 'active', true)`);
    await ds.query(`INSERT INTO assets (id, "assetNumber", name, category, status, "isActive") VALUES (gen_random_uuid(), 'AST-00004', 'CNC Milling Machine', 'Manufacturing', 'active', true)`);
    // Calibration records
    const ast1 = await ds.query(`SELECT id FROM assets WHERE "assetNumber" = 'AST-00001'`);
    await ds.query(`INSERT INTO calibration_records (id, "assetId", "calibrationNumber", "calibrationDate", "nextCalibrationDate", "calibratedBy", "certificateNumber", result) VALUES (gen_random_uuid(), $1, 'CAL-00001', '2026-03-01', '2026-09-01', 'Ahmed Hassan', 'CERT-2026-001', 'pass')`, [ast1[0].id]);
    console.log('Assets and calibration records created');
  }

  // === Meetings ===
  const meetingCount = await ds.query(`SELECT COUNT(*) as cnt FROM meetings`);
  if (parseInt(meetingCount[0].cnt) === 0) {
    const admin = await ds.query(`SELECT id FROM users LIMIT 1`);
    const dept = await ds.query(`SELECT id FROM departments LIMIT 1`);
    const m1 = await ds.query(`INSERT INTO meetings (id, "meetingNumber", title, "meetingType", date, "startTime", "endTime", location, agenda, status) VALUES (gen_random_uuid(), 'MTG-00001', 'Q2 Management Review Meeting', 'Management Review', '2026-07-15', '10:00', '12:00', 'Main Conference Room', '1. Review Q2 KPIs\n2. Customer feedback analysis\n3. Audit results', 'scheduled') RETURNING id`);
    const m2 = await ds.query(`INSERT INTO meetings (id, "meetingNumber", title, "meetingType", "organizedById", date, "startTime", "endTime", location, agenda, status) VALUES (gen_random_uuid(), 'MTG-00002', 'Weekly Quality Meeting', 'Quality', $1, '2026-06-26', '09:00', '10:00', 'Quality Dept.', '1. NCR review\n2. CAPA status', 'completed') RETURNING id`, [admin[0].id]);
    await ds.query(`INSERT INTO meetings (id, "meetingNumber", title, "meetingType", "organizedById", date, "startTime", "endTime", location, status) VALUES (gen_random_uuid(), 'MTG-00003', 'Safety Committee Meeting', 'Safety', $1, '2026-06-20', '14:00', '15:30', 'EHS Office', 'completed')`, [admin[0].id]);
    await ds.query(`INSERT INTO meeting_minutes (id, "meetingId", topic, discussion, "responsibleId", "dueDate", status) VALUES (gen_random_uuid(), $1, 'Review NCR closure', 'Discussed root cause and effectiveness', $2, '2026-07-03', 'open')`, [m2[0].id, admin[0].id]);
    console.log('Meetings created');
  }

  // === Suggestions ===
  const sugCount = await ds.query(`SELECT COUNT(*) as cnt FROM suggestions`);
  if (parseInt(sugCount[0].cnt) === 0) {
    const admin = await ds.query(`SELECT id FROM users LIMIT 1`);
    await ds.query(`INSERT INTO suggestions (id, "suggestionNumber", title, description, "submittedById", category, impact, status, "reviewedById", "reviewDate", "reviewNotes") VALUES (gen_random_uuid(), 'SUG-00001', 'Automate report generation', 'Develop automated monthly QMS reports', $1, 'Efficiency', 'High', 'approved', $1, '2026-06-10', 'Will be implemented')`, [admin[0].id]);
    await ds.query(`INSERT INTO suggestions (id, "suggestionNumber", title, description, "submittedById", category, impact, status) VALUES (gen_random_uuid(), 'SUG-00002', 'Add safety shower in lab', 'Install emergency safety shower', $1, 'Safety', 'Critical', 'submitted')`, [admin[0].id]);
    await ds.query(`INSERT INTO suggestions (id, "suggestionNumber", title, description, "submittedById", category, impact, status, "reviewedById", "reviewDate", "reviewNotes", "implementedDate") VALUES (gen_random_uuid(), 'SUG-00003', 'Digital signature for documents', 'Implement digital signatures', $1, 'Quality', 'Medium', 'implemented', $1, '2026-05-20', 'Implemented in document module', '2026-06-01')`, [admin[0].id]);
    console.log('Suggestions created');
  }

  // === Training ===
  const trainCount = await ds.query(`SELECT COUNT(*) as cnt FROM training_plans`);
  if (parseInt(trainCount[0].cnt) === 0) {
    await ds.query(`INSERT INTO training_plans (id, "planNumber", title, description, year, status) VALUES (gen_random_uuid(), 'TRP-00001', '2026 Annual Training Plan', 'Company-wide training plan', 2026, 'active')`);
    const plan2 = await ds.query(`INSERT INTO training_plans (id, "planNumber", title, description, year, status) VALUES (gen_random_uuid(), 'TRP-00002', 'ISO 9001:2015 Internal Auditor Training', 'Training for new internal auditors', 2026, 'active') RETURNING id`);
    await ds.query(`INSERT INTO training_plans (id, "planNumber", title, description, year, status) VALUES (gen_random_uuid(), 'TRP-00003', 'Safety & First Aid Training', 'Mandatory safety training', 2026, 'draft')`);
    await ds.query(`INSERT INTO training_courses (id, "courseNumber", title, description, provider, "startDate", "endDate", duration, "durationUnit", cost, status) VALUES (gen_random_uuid(), 'TRC-00001', 'ISO 9001:2015 Awareness', 'Basic awareness training', 'Internal', '2026-03-01', '2026-03-02', 2, 'days', 0, 'completed')`);
    await ds.query(`INSERT INTO training_courses (id, "courseNumber", title, description, "planId", provider, "startDate", "endDate", duration, "durationUnit", cost, status) VALUES (gen_random_uuid(), 'TRC-00002', 'Lead Auditor Course', 'IRCA certified lead auditor training', $1, 'IRCA Global', '2026-09-15', '2026-09-19', 5, 'days', 15000, 'planned')`, [plan2[0].id]);
    const admin = await ds.query(`SELECT id FROM users LIMIT 1`);
    const course = await ds.query(`SELECT id FROM training_courses WHERE "courseNumber" = 'TRC-00001'`);
    await ds.query(`INSERT INTO training_enrollments (id, "courseId", "userId", "enrollmentDate", status, "completionDate", hours) VALUES (gen_random_uuid(), $1, $2, '2026-02-20', 'completed', '2026-03-02', 16)`, [course[0].id, admin[0].id]);
    console.log('Training plans, courses, enrollments created');
  }

  // === OHS ===
  const hazardCount = await ds.query(`SELECT COUNT(*) as cnt FROM ohs_hazards`);
  if (parseInt(hazardCount[0].cnt) === 0) {
    const admin = await ds.query(`SELECT id FROM users LIMIT 1`);
    await ds.query(`INSERT INTO ohs_hazards (id, "hazardNumber", title, description, "riskLevel", location, "identifiedById", "identificationDate", "controlMeasures", status) VALUES (gen_random_uuid(), 'HAZ-00001', 'Chemical Spill Risk', 'Risk of chemical spill in lab storage', 'High', 'Lab 101', $1, '2026-04-15', 'Spill kit available, staff trained', 'controlled')`, [admin[0].id]);
    await ds.query(`INSERT INTO ohs_hazards (id, "hazardNumber", title, description, "riskLevel", location, "identifiedById", "identificationDate", status) VALUES (gen_random_uuid(), 'HAZ-00002', 'Elevated Work Platform', 'Unsafe platform in warehouse', 'Medium', 'Warehouse', $1, '2026-05-20', 'assessed')`, [admin[0].id]);
    await ds.query(`INSERT INTO ohs_hazards (id, "hazardNumber", title, description, "riskLevel", location, "identificationDate", status) VALUES (gen_random_uuid(), 'HAZ-00003', 'Noise Exposure', 'High noise in press area >85dB', 'Medium', 'Press Section', '2026-06-01', 'identified')`);
    const inc1 = await ds.query(`INSERT INTO ohs_incidents (id, "incidentNumber", title, description, "incidentDate", "incidentType", severity, location, "reportedById", "immediateActions", status) VALUES (gen_random_uuid(), 'INC-00001', 'Minor Cut Injury', 'Operator cut on left index finger', '2026-06-10', 'accident', 'Minor', 'Assembly Line B', $1, 'First aid administered', 'investigating') RETURNING id`, [admin[0].id]);
    await ds.query(`INSERT INTO ohs_incidents (id, "incidentNumber", title, description, "incidentDate", "incidentType", location, "reportedById", status) VALUES (gen_random_uuid(), 'INC-00002', 'Near Miss - Forklift', 'Forklift nearly collided with pedestrian', '2026-06-18', 'near_miss', 'Warehouse', $1, 'reported')`, [admin[0].id]);
    await ds.query(`INSERT INTO ohs_incidents (id, "incidentNumber", title, description, "incidentDate", "incidentType", severity, status) VALUES (gen_random_uuid(), 'INC-00003', 'Chemical Fume Exposure', 'Headache after fume exposure', '2026-05-25', 'illness', 'Moderate', 'action_taken')`);
    await ds.query(`INSERT INTO ohs_incident_investigations (id, "incidentId", "investigationDate", "investigatorId", "rootCause", "findings", "recommendations", status) VALUES (gen_random_uuid(), $1, '2026-06-12', $2, 'Lack of proper PPE training', 'PPE not used correctly', 'Retrain all assembly line staff on PPE usage', 'completed')`, [inc1[0].id, admin[0].id]);
    console.log('OHS hazards, incidents, investigations created');
  }

  await ds.destroy();
  console.log('Seed complete!');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
