import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPerformanceIndexes1700000000000 implements MigrationInterface {
  name = 'AddPerformanceIndexes1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ─── فهارس حالة الكيانات الرئيسية ───
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_audits_status ON audits(status)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_audits_created_at ON audits("createdAt")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_findings_severity ON findings(severity)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_findings_status ON findings(status)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_ncrs_status ON ncrs(status)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_capa_status ON capa_records(status)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_documents_status ON documents(status)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_risks_level ON risks("riskLevel")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_risks_status ON risks(status)`);

    // ─── فهارس المفاتيح الخارجية ───
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_users_department ON users("departmentId")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_users_site ON users("siteId")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_audits_program ON audits("auditProgramId")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_audits_department ON audits("departmentId")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_audits_lead_auditor ON audits("leadAuditorId")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_findings_audit ON findings("auditId")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_findings_department ON findings("departmentId")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_ncrs_finding ON ncrs("findingId")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_ncrs_audit ON ncrs("auditId")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_capa_ncr ON capa_records("ncrId")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_documents_department ON documents("departmentId")`);

    // ─── فهارس مركبة للاستعلامات الشائعة ───
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_audits_program_status ON audits("auditProgramId", status)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_findings_audit_severity ON findings("auditId", severity)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_ncrs_status_severity ON ncrs(status, "riskLevel")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications("userId", read)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_activity_logs_entity ON "activity_logs"("entityType", "entityId")`);

    // ─── فهارس البحث النصي ───
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_audits_title_trgm ON audits USING gin (title gin_trgm_ops)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_documents_title_trgm ON documents USING gin (title gin_trgm_ops)`);

    // ─── فهارس التاريخ ───
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_audits_date_range ON audits("startDate", "endDate")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_findings_due_date ON findings("dueDate") WHERE status != 'closed'`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_ncrs_due_date ON ncrs("dueDate") WHERE status != 'closed'`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_capa_due_date ON capa_records("dueDate") WHERE status != 'closed'`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_documents_issue_date ON documents("issueDate")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS idx_audits_status`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_audits_created_at`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_findings_severity`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_findings_status`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_ncrs_status`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_capa_status`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_documents_status`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_risks_level`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_risks_status`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_users_department`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_users_site`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_audits_program`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_audits_department`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_audits_lead_auditor`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_findings_audit`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_findings_department`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_ncrs_finding`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_ncrs_audit`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_capa_ncr`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_documents_department`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_audits_program_status`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_findings_audit_severity`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_ncrs_status_severity`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_notifications_user_read`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_activity_logs_entity`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_audits_title_trgm`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_documents_title_trgm`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_audits_date_range`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_findings_due_date`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_ncrs_due_date`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_capa_due_date`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_documents_issue_date`);
  }
}
