import { DataSource } from 'typeorm';

export async function seedNewModulesDemoData(dataSource: DataSource) {
  const queryRunner = dataSource.createQueryRunner();

  // === Suppliers ===
  await queryRunner.query(`
    INSERT INTO "suppliers" ("id", "supplierNumber", "name", "nameAr", "contactPerson", "email", "phone", "address", "category", "status", "lastScore", "lastEvaluationDate", "isActive")
    VALUES
      (gen_random_uuid(), 'SUP-00001', 'Egyptian Steel Co.', 'شركة الحديد المصرية', 'Ahmed Mahmoud', 'info@egyptiansteel.com', '+20-2-12345678', 'Cairo Industrial Zone', 'Raw Materials', 'approved', 92, '2026-06-01', true),
      (gen_random_uuid(), 'SUP-00002', 'TechVision IT Solutions', 'حلول تك فيجن', 'Sara Ali', 'contact@techvision.com', '+20-2-23456789', 'Smart Village, Giza', 'IT', 'approved', 88, '2026-05-15', true),
      (gen_random_uuid(), 'SUP-00003', 'SafeGuard Equipment', 'معدات الحراسة الآمنة', 'Khaled Hassan', 'sales@safeguard.com', '+20-2-34567890', '10th of Ramadan City', 'Equipment', 'pending', null, null, true),
      (gen_random_uuid(), 'SUP-00004', 'GreenChem Supplies', 'المستلزمات الخضراء', 'Mona Ibrahim', 'orders@greenchem.com', '+20-2-45678901', 'Alexandria Free Zone', 'Raw Materials', 'suspended', 45, '2026-03-10', true),
      (gen_random_uuid(), 'SUP-00005', 'Precision Calibration Services', 'خدمات المعايرة الدقيقة', 'Omar El-Sayed', 'info@precisioncal.com', '+20-2-56789012', 'Maadi, Cairo', 'Services', 'approved', 95, '2026-06-20', true)
  `);

  await queryRunner.query(`
    INSERT INTO "supplier_evaluations" ("id", "supplierId", "evaluationDate", "evaluatorId", "criteriaScores", "totalScore", "comments")
    SELECT gen_random_uuid(), s."id", '2026-06-01', u."id", '{"quality": 90, "delivery": 95, "price": 85, "service": 90}', 92, 'Excellent supplier, consistent quality and on-time delivery'
    FROM "suppliers" s, "users" u WHERE s."supplierNumber" = 'SUP-00001' AND u."email" = 'quality_manager@ims-system.com'
  `);

  // === Customer Satisfaction Surveys ===
  await queryRunner.query(`
    INSERT INTO "customer_satisfaction_surveys" ("id", "surveyNumber", "title", "description", "surveyType", "departmentId", "startDate", "endDate", "status")
    VALUES
      (gen_random_uuid(), 'CSRV-00001', 'Q2 2026 Customer Satisfaction Survey', 'Annual customer satisfaction survey covering quality, delivery, and service', 'Customer', (SELECT "id" FROM "departments" ORDER BY "id" LIMIT 1), '2026-04-01', '2026-06-30', 'active'),
      (gen_random_uuid(), 'CSRV-00002', 'Employee Engagement Survey 2026', 'Measuring employee satisfaction and engagement levels', 'Employee', (SELECT "id" FROM "departments" ORDER BY "id" LIMIT 1), '2026-05-01', '2026-05-31', 'closed'),
      (gen_random_uuid(), 'CSRV-00003', 'New Product Feedback', 'Collect feedback on recently launched product line', 'Customer', null, '2026-07-01', '2026-08-31', 'draft')
  `);

  // === Assets ===
  await queryRunner.query(`
    INSERT INTO "assets" ("id", "assetNumber", "name", "nameAr", "model", "serialNumber", "category", "location", "departmentId", "ownerId", "purchaseDate", "warrantyExpiry", "manufacturer", "calibrationFrequencyDays", "lastCalibrationDate", "nextCalibrationDue", "status", "isActive")
    VALUES
      (gen_random_uuid(), 'AST-00001', 'Digital Multimeter', 'مقياس رقمي متعدد', 'Fluke 87V', 'FL-874521', 'Measurement', 'Lab 101', (SELECT "id" FROM "departments" ORDER BY "id" LIMIT 1), null, '2024-01-15', '2027-01-15', 'Fluke Corporation', 180, '2026-03-01', '2026-09-01', 'active', true),
      (gen_random_uuid(), 'AST-00002', 'Temperature Calibrator', 'معاير درجة حرارة', 'Beamex MC6-T', 'BM-635241', 'Calibration', 'Lab 102', null, null, '2023-06-01', '2026-06-01', 'Beamex', 365, '2025-12-01', '2026-12-01', 'active', true),
      (gen_random_uuid(), 'AST-00003', 'Pressure Gauge', 'مقياس ضغط', 'Wika 732.01', 'WK-987654', 'Measurement', 'Production Floor A', null, null, '2025-03-01', '2028-03-01', 'Wika', 90, '2026-05-01', '2026-08-01', 'active', true),
      (gen_random_uuid(), 'AST-00004', 'CNC Milling Machine', 'ماكينة تفريز CNC', 'Haas VF-2', 'HS-112233', 'Manufacturing', 'Production Hall B', null, null, '2022-09-01', '2027-09-01', 'Haas Automation', null, null, null, 'active', true),
      (gen_random_uuid(), 'AST-00005', 'Spectrophotometer', 'مطياف', 'Thermo GENESYS 150', 'TH-445566', 'Testing', 'QC Lab', null, null, '2024-06-01', '2027-06-01', 'Thermo Fisher', 365, '2026-04-15', '2027-04-15', 'under_maintenance', true)
  `);

  // === Calibration Records ===
  await queryRunner.query(`
    INSERT INTO "calibration_records" ("id", "assetId", "calibrationNumber", "calibrationDate", "nextCalibrationDate", "calibratedBy", "certificateNumber", "result", "notes")
    SELECT gen_random_uuid(), a."id", 'CAL-00001', '2026-03-01', '2026-09-01', 'Ahmed Hassan', 'CERT-2026-001', 'pass', 'Within tolerance'
    FROM "assets" a WHERE a."assetNumber" = 'AST-00001'
  `);

  await queryRunner.query(`
    INSERT INTO "calibration_records" ("id", "assetId", "calibrationNumber", "calibrationDate", "nextCalibrationDate", "calibratedBy", "certificateNumber", "result", "notes")
    SELECT gen_random_uuid(), a."id", 'CAL-00002', '2026-05-01', '2026-08-01', 'Mohamed Ali', 'CERT-2026-002', 'pass', 'Adjusted slightly'
    FROM "assets" a WHERE a."assetNumber" = 'AST-00003'
  `);

  // === Meetings ===
  await queryRunner.query(`
    INSERT INTO "meetings" ("id", "meetingNumber", "title", "meetingType", "departmentId", "organizedById", "date", "startTime", "endTime", "location", "agenda", "status")
    VALUES
      (gen_random_uuid(), 'MTG-00001', 'Q2 Management Review Meeting', 'Management Review', (SELECT "id" FROM "departments" LIMIT 1), (SELECT "id" FROM "users" WHERE "email" = 'admin@ims-system.com' LIMIT 1), '2026-07-15', '10:00', '12:00', 'Main Conference Room', '1. Review Q2 KPIs\n2. Customer feedback analysis\n3. Audit results\n4. Improvement opportunities', 'scheduled'),
      (gen_random_uuid(), 'MTG-00002', 'Weekly Quality Meeting', 'Quality', (SELECT "id" FROM "departments" LIMIT 1), (SELECT "id" FROM "users" WHERE "email" = 'quality_manager@ims-system.com' LIMIT 1), '2026-06-26', '09:00', '10:00', 'Quality Dept. Meeting Room', '1. NCR review\n2. CAPA status\n3. Daily quality metrics', 'completed'),
      (gen_random_uuid(), 'MTG-00003', 'Safety Committee Meeting', 'Safety', null, (SELECT "id" FROM "users" WHERE "email" = 'admin@ims-system.com' LIMIT 1), '2026-06-20', '14:00', '15:30', 'EHS Office', '1. Incident review\n2. Risk assessment update\n3. Safety training plan', 'completed')
  `);

  // === Meeting Minutes ===
  await queryRunner.query(`
    INSERT INTO "meeting_minutes" ("id", "meetingId", "topic", "discussion", "responsibleId", "dueDate", "status")
    SELECT gen_random_uuid(), m."id", 'Review NCR-2026-001 closure', 'Discussed root cause and effectiveness of corrective actions. CAPA to be updated.', (SELECT "id" FROM "users" WHERE "email" = 'dept_manager@ims-system.com' LIMIT 1), '2026-07-03', 'open'
    FROM "meetings" m WHERE m."meetingNumber" = 'MTG-00002'
  `);

  // === Suggestions ===
  await queryRunner.query(`
    INSERT INTO "suggestions" ("id", "suggestionNumber", "title", "description", "submittedById", "departmentId", "category", "impact", "status", "reviewedById", "reviewDate", "reviewNotes")
    VALUES
      (gen_random_uuid(), 'SUG-00001', 'Automate report generation', 'Develop automated monthly QMS reports to reduce manual effort and errors', (SELECT "id" FROM "users" WHERE "email" = 'lead_auditor@ims-system.com' LIMIT 1), (SELECT "id" FROM "departments" LIMIT 1), 'Efficiency', 'High - saves 20 hours/month', 'approved', (SELECT "id" FROM "users" WHERE "email" = 'admin@ims-system.com' LIMIT 1), '2026-06-10', 'Good suggestion. Will be implemented in next sprint.'),
      (gen_random_uuid(), 'SUG-00002', 'Add safety shower in lab', 'Install emergency safety shower in chemical handling area of Lab 101', (SELECT "id" FROM "users" WHERE "email" = 'auditee1@ims-system.com' LIMIT 1), null, 'Safety', 'Critical - safety compliance', 'submitted', null, null, null),
      (gen_random_uuid(), 'SUG-00003', 'Digital signature for documents', 'Implement digital signatures to reduce paper usage and speed up approvals', (SELECT "id" FROM "users" WHERE "email" = 'quality_manager@ims-system.com' LIMIT 1), null, 'Quality', 'Medium - reduces approval cycle by 2 days', 'implemented', (SELECT "id" FROM "users" WHERE "email" = 'admin@ims-system.com' LIMIT 1), '2026-05-20', 'Implemented in document control module')
  `);

  // === Training Plans ===
  await queryRunner.query(`
    INSERT INTO "training_plans" ("id", "planNumber", "title", "description", "departmentId", "year", "status")
    VALUES
      (gen_random_uuid(), 'TRP-00001', '2026 Annual Training Plan', 'Company-wide training plan covering quality, safety, and technical skills', null, 2026, 'active'),
      (gen_random_uuid(), 'TRP-00002', 'ISO 9001:2015 Internal Auditor Training', 'Training program for new internal auditors', (SELECT "id" FROM "departments" LIMIT 1), 2026, 'active'),
      (gen_random_uuid(), 'TRP-00003', 'Safety & First Aid Training', 'Mandatory safety training for all production staff', null, 2026, 'draft')
  `);

  // === Training Courses ===
  await queryRunner.query(`
    INSERT INTO "training_courses" ("id", "courseNumber", "title", "description", "planId", "provider", "startDate", "endDate", "duration", "durationUnit", "cost", "status")
    SELECT gen_random_uuid(), 'TRC-00001', 'ISO 9001:2015 Awareness', 'Basic awareness training for all employees', p."id", 'Internal', '2026-03-01', '2026-03-02', 2, 'days', 0, 'completed'
    FROM "training_plans" p WHERE p."planNumber" = 'TRP-00001'
  `);

  await queryRunner.query(`
    INSERT INTO "training_courses" ("id", "courseNumber", "title", "description", "planId", "provider", "startDate", "endDate", "duration", "durationUnit", "cost", "status")
    SELECT gen_random_uuid(), 'TRC-00002', 'Lead Auditor Course', 'IRCA certified lead auditor training', p."id", 'IRCA Global', '2026-09-15', '2026-09-19', 5, 'days', 15000, 'planned'
    FROM "training_plans" p WHERE p."planNumber" = 'TRP-00002'
  `);

  // === OHS Hazards ===
  await queryRunner.query(`
    INSERT INTO "ohs_hazards" ("id", "hazardNumber", "title", "description", "riskLevel", "location", "departmentId", "identifiedById", "identificationDate", "controlMeasures", "status")
    VALUES
      (gen_random_uuid(), 'HAZ-00001', 'Chemical Spill Risk', 'Risk of chemical spill in laboratory storage area', 'High', 'Lab 101 - Chemical Storage', (SELECT "id" FROM "departments" LIMIT 1), (SELECT "id" FROM "users" WHERE "email" = 'auditee1@ims-system.com' LIMIT 1), '2026-04-15', '1. Secondary containment trays\n2. Spill kit available\n3. Staff trained on spill response', 'controlled'),
      (gen_random_uuid(), 'HAZ-00002', 'Elevated Work Platform', 'Unsafe elevated platform in warehouse aisle 3', 'Medium', 'Warehouse - Aisle 3', null, (SELECT "id" FROM "users" WHERE "email" = 'auditee2@ims-system.com' LIMIT 1), '2026-05-20', '1. Install guardrails\n2. Post warning signs\n3. Restrict access below platform', 'assessed'),
      (gen_random_uuid(), 'HAZ-00003', 'Noise Exposure - Press Area', 'High noise levels in metal press area exceeding 85dB', 'Medium', 'Production - Press Section', null, null, '2026-06-01', '1. Provide hearing protection\n2. Implement hearing conservation program\n3. Quarterly noise monitoring', 'identified')
  `);

  // === OHS Incidents ===
  await queryRunner.query(`
    INSERT INTO "ohs_incidents" ("id", "incidentNumber", "title", "description", "incidentDate", "incidentType", "severity", "location", "reportedById", "departmentId", "immediateActions", "status")
    VALUES
      (gen_random_uuid(), 'INC-00001', 'Minor Cut Injury - Assembly Line', 'Operator sustained minor cut on left index finger while handling sharp metal edge', '2026-06-10', 'accident', 'Minor', 'Assembly Line B', (SELECT "id" FROM "users" WHERE "email" = 'lead_auditor@ims-system.com' LIMIT 1), (SELECT "id" FROM "departments" LIMIT 1), '1. First aid administered\n2. Sharp edges deburred\n3. Incident reported to supervisor', 'investigating'),
      (gen_random_uuid(), 'INC-00002', 'Near Miss - Forklift Collision', 'Forklift nearly collided with pedestrian at warehouse intersection', '2026-06-18', 'near_miss', null, 'Warehouse Junction C', (SELECT "id" FROM "users" WHERE "email" = 'auditee1@ims-system.com' LIMIT 1), null, '1. Area secured\n2. Retraining for forklift operator\n3. Review traffic management plan', 'reported'),
      (gen_random_uuid(), 'INC-00003', 'Chemical Fume Exposure', 'Staff reported headache and nausea after prolonged exposure to chemical fumes', '2026-05-25', 'illness', 'Moderate', 'Lab 102', null, null, '1. Area evacuated\n2. Ventilation improved\n3. Affected staff sent to clinic', 'action_taken')
  `);

  console.log('New modules demo data seeded successfully');
}
