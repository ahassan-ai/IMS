import { MigrationInterface, QueryRunner } from 'typeorm';

export class MakeUserFKsNullable1781613900000 implements MigrationInterface {
  name = 'MakeUserFKsNullable1781613900000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const fks: [string, string][] = [
      ['audit_programs', 'createdById'],
      ['document_versions', 'createdById'],
      ['documents', 'ownerId'],
      ['capa_actions', 'responsibleUserId'],
      ['capa_effectiveness_evaluations', 'evaluatorId'],
      ['digital_signatures', 'userId'],
      ['capa_records', 'responsiblePersonId'],
      ['capa_records', 'createdById'],
      ['ncr_investigations', 'investigatorId'],
      ['ncr_verifications', 'verifiedById'],
      ['ncrs', 'responsibleOwnerId'],
      ['findings', 'responsibleUserId'],
      ['findings', 'createdById'],
      ['audits', 'createdById'],
      ['root_cause_analyses', 'createdById'],
      ['risk_escalations', 'escalatedById'],
      ['risk_escalations', 'escalatedToId'],
      ['risks', 'ownerId'],
      ['opportunities', 'ownerId'],
      ['compliance_obligations', 'ownerId'],
      ['notifications', 'userId'],
      ['review_outputs', 'responsiblePersonId'],
      ['checklist_evidence', 'uploadedById'],
      ['checklist_responses', 'auditorId'],
      ['auditor_competence_records', 'assessorId'],
      ['attachments', 'uploadedById'],
      ['approvals', 'requestedById'],
      ['activity_logs', 'userId'],
    ];

    for (const [table, column] of fks) {
      await queryRunner.query(`ALTER TABLE "${table}" ALTER COLUMN "${column}" DROP NOT NULL`);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const fks: [string, string][] = [
      ['audit_programs', 'createdById'],
      ['document_versions', 'createdById'],
      ['documents', 'ownerId'],
      ['capa_actions', 'responsibleUserId'],
      ['capa_effectiveness_evaluations', 'evaluatorId'],
      ['digital_signatures', 'userId'],
      ['capa_records', 'responsiblePersonId'],
      ['capa_records', 'createdById'],
      ['ncr_investigations', 'investigatorId'],
      ['ncr_verifications', 'verifiedById'],
      ['ncrs', 'responsibleOwnerId'],
      ['findings', 'responsibleUserId'],
      ['findings', 'createdById'],
      ['audits', 'createdById'],
      ['root_cause_analyses', 'createdById'],
      ['risk_escalations', 'escalatedById'],
      ['risk_escalations', 'escalatedToId'],
      ['risks', 'ownerId'],
      ['opportunities', 'ownerId'],
      ['compliance_obligations', 'ownerId'],
      ['notifications', 'userId'],
      ['review_outputs', 'responsiblePersonId'],
      ['checklist_evidence', 'uploadedById'],
      ['checklist_responses', 'auditorId'],
      ['auditor_competence_records', 'assessorId'],
      ['attachments', 'uploadedById'],
      ['approvals', 'requestedById'],
      ['activity_logs', 'userId'],
    ];

    for (const [table, column] of fks) {
      await queryRunner.query(`ALTER TABLE "${table}" ALTER COLUMN "${column}" SET NOT NULL`);
    }
  }
}
