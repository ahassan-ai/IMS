import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { dataSourceOptions } from '../apps/api/src/database/ormconfig';

async function seed() {
  const ds = new DataSource({ ...dataSourceOptions, synchronize: false });
  await ds.initialize();
  console.log('Connected');

  const existing = await ds.query(`SELECT COUNT(*) as cnt FROM departments`);
  if (parseInt(existing[0].cnt) > 0) {
    console.log('Data exists, skipping seed');
    await ds.destroy();
    return;
  }

  // Departments
  const depts: Record<string, string> = {};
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
  const pwdHash = await bcrypt.hash('Password@123', 12);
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

  await ds.destroy();
  console.log('Seed complete!');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
