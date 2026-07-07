import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Department } from '../../backend/apps/api/src/modules/departments/entities/department.entity';
import { Site } from '../../backend/apps/api/src/modules/sites/entities/site.entity';
import { User } from '../../backend/apps/api/src/modules/users/entities/user.entity';
import { Role } from '../../backend/apps/api/src/modules/roles/entities/role.entity';
import { Auditor } from '../../backend/apps/api/src/modules/auditors/entities/auditor.entity';
import { AuditProgram } from '../../backend/apps/api/src/modules/audit-program/entities/audit-program.entity';
import { AuditProgramSchedule } from '../../backend/apps/api/src/modules/audit-program/entities/audit-program-schedule.entity';
import { Audit } from '../../backend/apps/api/src/modules/audits/entities/audit.entity';
import { Finding } from '../../backend/apps/api/src/modules/findings/entities/finding.entity';
import { IsoClause } from '../../backend/apps/api/src/modules/iso-standards/entities/iso-clause.entity';
import { Ncr } from '../../backend/apps/api/src/modules/ncrs/entities/ncr.entity';
import { CapaRecord } from '../../backend/apps/api/src/modules/capa/entities/capa-record.entity';

export async function seedDemoData(dataSource: DataSource) {
  const deptRepo = dataSource.getRepository(Department);
  const siteRepo = dataSource.getRepository(Site);
  const userRepo = dataSource.getRepository(User);
  const roleRepo = dataSource.getRepository(Role);
  const auditorRepo = dataSource.getRepository(Auditor);
  const programRepo = dataSource.getRepository(AuditProgram);
  const scheduleRepo = dataSource.getRepository(AuditProgramSchedule);
  const auditRepo = dataSource.getRepository(Audit);
  const findingRepo = dataSource.getRepository(Finding);
  const clauseRepo = dataSource.getRepository(IsoClause);
  const ncrRepo = dataSource.getRepository(Ncr);
  const capaRepo = dataSource.getRepository(CapaRecord);

  const existingDepts = await deptRepo.count();
  if (existingDepts > 0) {
    console.log('Demo data already exists, skipping...');
    return;
  }

  // 1. Departments (hierarchical)
  const departments = {
    quality: deptRepo.create({ name: 'Quality Assurance', code: 'QA', isActive: true }),
    production: deptRepo.create({ name: 'Production', code: 'PROD', isActive: true }),
    engineering: deptRepo.create({ name: 'Engineering', code: 'ENG', isActive: true }),
    hr: deptRepo.create({ name: 'Human Resources', code: 'HR', isActive: true }),
    ehs: deptRepo.create({ name: 'Environment, Health & Safety', code: 'EHS', isActive: true }),
    maintenance: deptRepo.create({ name: 'Maintenance', code: 'MAINT', isActive: true }),
    logistics: deptRepo.create({ name: 'Logistics & Supply Chain', code: 'LOG', isActive: true }),
    it: deptRepo.create({ name: 'Information Technology', code: 'IT', isActive: true }),
  };
  for (const key of Object.keys(departments)) {
    departments[key] = await deptRepo.save(departments[key]);
  }
  console.log(`Created ${Object.keys(departments).length} departments`);

  // 2. Sites
  const sites = {
    hq: await siteRepo.save(siteRepo.create({ name: 'Headquarters - Cairo', code: 'HQ-CAI', address: 'Cairo, Egypt', city: 'Cairo', country: 'Egypt' })),
    plant1: await siteRepo.save(siteRepo.create({ name: 'Plant 1 - Alexandria', code: 'PLT-ALX', address: 'Alexandria, Egypt', city: 'Alexandria', country: 'Egypt' })),
    plant2: await siteRepo.save(siteRepo.create({ name: 'Plant 2 - Port Said', code: 'PLT-PSD', address: 'Port Said, Egypt', city: 'Port Said', country: 'Egypt' })),
  };
  console.log('Created 3 sites');

  // 3. Additional Users
  const seedPassword = process.env.SEED_DEMO_PASSWORD;
  if (!seedPassword || seedPassword.length < 8) {
    throw new Error('SEED_DEMO_PASSWORD environment variable is required (min 8 chars)');
  }
  const pwdHash = await bcrypt.hash(seedPassword, 12);
  const users = {
    qualityMgr: userRepo.create({
      email: 'quality.manager@ims-system.com',
      passwordHash: pwdHash,
      firstName: 'Ahmed',
      lastName: 'Hassan',
      jobTitle: 'Quality Manager',
      departmentId: departments.quality.id,
      siteId: sites.hq.id,
      isActive: true,
    }),
    leadAuditor: userRepo.create({
      email: 'lead.auditor@ims-system.com',
      passwordHash: pwdHash,
      firstName: 'Sara',
      lastName: 'Mohamed',
      jobTitle: 'Lead Auditor',
      departmentId: departments.quality.id,
      siteId: sites.hq.id,
      isActive: true,
    }),
    deptManager: userRepo.create({
      email: 'dept.manager@ims-system.com',
      passwordHash: pwdHash,
      firstName: 'Khaled',
      lastName: 'Ali',
      jobTitle: 'Production Manager',
      departmentId: departments.production.id,
      siteId: sites.plant1.id,
      isActive: true,
    }),
    auditee1: userRepo.create({
      email: 'auditee1@ims-system.com',
      passwordHash: pwdHash,
      firstName: 'Mona',
      lastName: 'Ibrahim',
      jobTitle: 'Production Supervisor',
      departmentId: departments.production.id,
      siteId: sites.plant1.id,
      isActive: true,
    }),
    auditee2: userRepo.create({
      email: 'auditee2@ims-system.com',
      passwordHash: pwdHash,
      firstName: 'Yasser',
      lastName: 'Omar',
      jobTitle: 'Engineer',
      departmentId: departments.engineering.id,
      siteId: sites.plant2.id,
      isActive: true,
    }),
  };
  for (const key of Object.keys(users)) {
    users[key] = await userRepo.save(users[key]);
  }
  console.log('Created 5 users');

  // Assign roles to users
  const qualityMgrRole = await roleRepo.findOne({ where: { slug: 'quality_manager' } });
  const leadAuditorRole = await roleRepo.findOne({ where: { slug: 'lead_auditor' } });
  const deptMgrRole = await roleRepo.findOne({ where: { slug: 'dept_manager' } });
  const auditeeRole = await roleRepo.findOne({ where: { slug: 'auditee' } });

  if (qualityMgrRole && leadAuditorRole && deptMgrRole && auditeeRole) {
    await dataSource.createQueryBuilder().insert().into('user_roles').values([
      { userId: users.qualityMgr.id, roleId: qualityMgrRole.id },
      { userId: users.leadAuditor.id, roleId: leadAuditorRole.id },
      { userId: users.deptManager.id, roleId: deptMgrRole.id },
      { userId: users.auditee1.id, roleId: auditeeRole.id },
      { userId: users.auditee2.id, roleId: auditeeRole.id },
    ]).execute();
    console.log('Assigned roles to users');
  }

  // 4. Auditor profiles
  await auditorRepo.save(auditorRepo.create({
    userId: users.qualityMgr.id,
    qualificationLevel: 'lead',
    yearsExperience: 8,
    isActive: true,
  }));
  await auditorRepo.save(auditorRepo.create({
    userId: users.leadAuditor.id,
    qualificationLevel: 'lead',
    yearsExperience: 5,
    isActive: true,
  }));
  console.log('Created 2 auditor profiles');

  // 5. Audit Program 2026
  const adminUser = await userRepo.findOne({ where: { email: 'admin@ims-system.com' } });
  const creatorId = adminUser?.id || users.qualityMgr.id;

  const program = await programRepo.save(programRepo.create({
    year: 2026,
    name: 'Annual Audit Program 2026',
    description: 'Scheduled audits for ISO 9001, ISO 14001, and ISO 45001 compliance.',
    status: 'approved',
    riskBased: true,
    createdById: creatorId,
  }));
  console.log('Created audit program');

  // Get ISO clauses
  const clauses = await clauseRepo.find({ take: 5 });

  // 6. Audit Program Schedules (monthly schedules)
  for (let month = 1; month <= 6; month++) {
    const deptKeys = Object.keys(departments);
    const dept = departments[deptKeys[month % deptKeys.length]];
    const clause = clauses[month % clauses.length];
    await scheduleRepo.save(scheduleRepo.create({
      programId: program.id,
      month,
      departmentId: dept.id,
      clauseId: clause.id,
      status: month <= 3 ? 'completed' : (month === 4 ? 'in_progress' : 'planned'),
    }));
  }
  console.log('Created 6 audit schedule entries');

  // 7. Audits
  // Completed audit (Q1)
  const audit1 = await auditRepo.save(auditRepo.create({
    auditNumber: 'AUD-2026-001',
    programId: program.id,
    auditType: 'internal',
    title: 'Q1 Internal Audit - Quality Management System',
    scope: 'Full scope audit of Quality Management System per ISO 9001:2015',
    status: 'completed',
    departmentId: departments.quality.id,
    siteId: sites.hq.id,
    startDate: new Date('2026-01-15'),
    endDate: new Date('2026-01-20'),
    leadAuditorId: users.leadAuditor.id,
    riskLevel: 'medium',
    createdById: creatorId,
  }));

  // In-progress audit (current)
  const audit2 = await auditRepo.save(auditRepo.create({
    auditNumber: 'AUD-2026-002',
    programId: program.id,
    auditType: 'internal',
    title: 'Q2 Internal Audit - Production & Operations',
    scope: 'Production processes, equipment maintenance, and environmental controls',
    status: 'in_progress',
    departmentId: departments.production.id,
    siteId: sites.plant1.id,
    startDate: new Date('2026-04-10'),
    endDate: new Date('2026-06-20'),
    scheduledStart: new Date('2026-04-10T09:00:00Z'),
    scheduledEnd: new Date('2026-06-20T17:00:00Z'),
    leadAuditorId: users.qualityMgr.id,
    riskLevel: 'high',
    createdById: creatorId,
  }));

  // Planned audit (Q3)
  const audit3 = await auditRepo.save(auditRepo.create({
    auditNumber: 'AUD-2026-003',
    programId: program.id,
    auditType: 'internal',
    title: 'Q3 Internal Audit - EH&S Management System',
    scope: 'Environmental and occupational health & safety per ISO 14001 and ISO 45001',
    status: 'planned',
    departmentId: departments.ehs.id,
    siteId: sites.plant2.id,
    startDate: new Date('2026-07-01'),
    endDate: new Date('2026-07-15'),
    leadAuditorId: users.leadAuditor.id,
    riskLevel: 'medium',
    createdById: creatorId,
  }));
  console.log('Created 3 audits');

  // 8. Findings
  const findings = [];
  const findingData = [
    { desc: 'Calibration records for measuring equipment are outdated', severity: 'major', dept: departments.production, clauseIdx: 0 },
    { desc: 'No evidence of management review meeting minutes for Q1', severity: 'minor', dept: departments.quality, clauseIdx: 1 },
    { desc: 'Emergency exit routes in Plant 1 are partially blocked', severity: 'critical', dept: departments.ehs, clauseIdx: 2 },
    { desc: 'Training records for new employees are incomplete', severity: 'minor', dept: departments.hr, clauseIdx: 3 },
    { desc: 'Preventive maintenance schedule not fully documented', severity: 'observation', dept: departments.maintenance, clauseIdx: 4 },
  ];

  for (let i = 0; i < findingData.length; i++) {
    const fd = findingData[i];
    const f = await findingRepo.save(findingRepo.create({
      findingNumber: `FND-2026-${String(i + 1).padStart(3, '0')}`,
      auditId: i < 3 ? audit1.id : audit2.id,
      clauseId: clauses[fd.clauseIdx].id,
      description: fd.desc,
      evidence: 'Observed during walkthrough audit on site.',
      severity: fd.severity,
      departmentId: fd.dept.id,
      responsibleUserId: i < 3 ? users.deptManager.id : users.auditee1.id,
      dueDate: new Date('2026-06-30'),
      status: i === 0 ? 'open' : (i < 3 ? 'closed' : 'open'),
      createdById: creatorId,
      closedAt: i === 0 ? null : new Date('2026-03-15'),
      closedById: i === 0 ? null : creatorId,
    }));
    findings.push(f);
  }
  console.log('Created 5 findings');

  // 9. NCRs
  // NCR 1: linked to findings[0] (major - calibration)
  const ncr1 = await ncrRepo.save(ncrRepo.create({
    ncrNumber: 'NCR-2026-001',
    findingId: findings[0].id,
    auditId: audit1.id,
    clauseId: clauses[0].id,
    description: findingData[0].desc,
    riskLevel: 'major',
    rootCause: 'Lack of defined calibration schedule and responsible person',
    rootCauseMethod: '5 Whys',
    responsibleOwnerId: users.deptManager.id,
    dueDate: new Date('2026-05-30'),
    status: 'open',
    openedDate: new Date('2026-02-01'),
    electronicSignatureRequired: true,
  }));
  // NCR 2: linked to findings[2] (critical - emergency exits)
  const ncr2 = await ncrRepo.save(ncrRepo.create({
    ncrNumber: 'NCR-2026-002',
    findingId: findings[2].id,
    auditId: audit1.id,
    clauseId: clauses[2].id,
    description: findingData[2].desc,
    riskLevel: 'critical',
    rootCause: 'Lack of proper storage space leading to blocked exits',
    rootCauseMethod: 'Fishbone',
    responsibleOwnerId: users.deptManager.id,
    dueDate: new Date('2026-05-15'),
    status: 'open',
    openedDate: new Date('2026-02-01'),
    electronicSignatureRequired: true,
  }));
  // NCR 3: linked to findings[4] (observation - maintenance)
  const ncr3 = await ncrRepo.save(ncrRepo.create({
    ncrNumber: 'NCR-2026-003',
    findingId: findings[4].id,
    auditId: audit2.id,
    clauseId: clauses[4].id,
    description: findingData[4].desc,
    riskLevel: 'minor',
    rootCause: 'No centralized system for maintenance documentation',
    responsibleOwnerId: users.auditee1.id,
    dueDate: new Date('2026-07-15'),
    status: 'open',
    openedDate: new Date('2026-04-15'),
  }));
  console.log('Created 3 NCRs');

  // 10. CAPAs
  await capaRepo.save(capaRepo.create({
    capaNumber: 'CAPA-2026-001',
    ncrId: ncr1.id,
    type: 'corrective',
    title: 'Calibration Management Process',
    description: 'Implement a structured calibration management system for all measuring equipment.',
    rootCauseMethod: '5 Whys',
    rootCauseDescription: 'No assigned responsibility for calibration tracking',
    actionPlan: '1. Assign calibration coordinator\n2. Create equipment register\n3. Schedule quarterly calibrations\n4. Implement tracking dashboard',
    responsiblePersonId: users.qualityMgr.id,
    dueDate: new Date('2026-06-30'),
    status: 'in_progress',
    createdById: creatorId,
  }));
  await capaRepo.save(capaRepo.create({
    capaNumber: 'CAPA-2026-002',
    ncrId: ncr2.id,
    type: 'corrective',
    title: 'Emergency Exit Clearance',
    description: 'Clear all emergency exits and implement ongoing monitoring.',
    rootCauseMethod: 'Fishbone',
    rootCauseDescription: 'Storage materials temporarily placed in corridors',
    actionPlan: '1. Immediate clearance of all exits\n2. Assign storage zones\n3. Weekly inspections\n4. Signage improvement',
    responsiblePersonId: users.deptManager.id,
    dueDate: new Date('2026-05-30'),
    status: 'identified',
    createdById: creatorId,
  }));
  console.log('Created 2 CAPAs');

  console.log('Demo data seeding complete!');
}
