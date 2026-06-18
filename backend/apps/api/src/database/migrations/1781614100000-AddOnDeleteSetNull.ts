import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOnDeleteSetNull1781614000000 implements MigrationInterface {
  name = 'AddOnDeleteSetNull1781614000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const constraints: { table: string; column: string; fkName: string }[] = [
      { table: 'activity_logs', column: 'userId', fkName: 'FK_597e6df96098895bf19d4b5ea45' },
      { table: 'approvals', column: 'approvedById', fkName: 'FK_3eec3dab3d9bfae510e24cf8d23' },
      { table: 'approvals', column: 'requestedById', fkName: 'FK_03ae6a86f1f8dbe0ab8505f6907' },
      { table: 'attachments', column: 'uploadedById', fkName: 'FK_a436b9dc8304f58060e905eb705' },
      { table: 'audit_programs', column: 'approvedById', fkName: 'FK_49f4886f217f5e60331ad5f5867' },
      { table: 'audit_programs', column: 'createdById', fkName: 'FK_bc22f8c60f75accd38a1c2c1501' },
      { table: 'auditor_competence_records', column: 'assessorId', fkName: 'FK_7f6bfe6abc36b17d44ee4d6b8dc' },
      { table: 'auditors', column: 'userId', fkName: 'FK_b8934f729b0e1ebfb83dc7d512c' },
      { table: 'audits', column: 'leadAuditorId', fkName: 'FK_9b5941218ca2351d086da0f2bf3' },
      { table: 'audits', column: 'approvedById', fkName: 'FK_5868950ec170283e2e3844d3754' },
      { table: 'audits', column: 'createdById', fkName: 'FK_d930148f004e6463539f9599f3a' },
      { table: 'capa_actions', column: 'responsibleUserId', fkName: 'FK_85d17fd0cc49a463bd62f4d631b' },
      { table: 'capa_effectiveness_evaluations', column: 'evaluatorId', fkName: 'FK_029e6dabc4c594c681d695920e6' },
      { table: 'capa_records', column: 'createdById', fkName: 'FK_4d78b26fd6eeab8876e9e04330e' },
      { table: 'capa_records', column: 'responsiblePersonId', fkName: 'FK_f1ea3780a43135f174ff3a2d0a9' },
      { table: 'checklist_evidence', column: 'uploadedById', fkName: 'FK_f6f94adc3942c00ef02811aeb67' },
      { table: 'checklist_responses', column: 'auditorId', fkName: 'FK_fbc0e83e106b47f28cf375657f0' },
      { table: 'checklist_responses', column: 'auditeeId', fkName: 'FK_8a41c8209022fad935abb9bd8ca' },
      { table: 'compliance_obligations', column: 'ownerId', fkName: 'FK_691957b30f93a293ce54ec912c7' },
      { table: 'departments', column: 'managerId', fkName: 'FK_f6414ec030ca08823b25e03cd9d' },
      { table: 'digital_signatures', column: 'userId', fkName: 'FK_fda9661a44dca0e61b72fb4680a' },
      { table: 'document_versions', column: 'createdById', fkName: 'FK_50fefd26d6e3513798dfe6d8215' },
      { table: 'documents', column: 'ownerId', fkName: 'FK_4106f2a9b30c9ff2f717894a970' },
      { table: 'findings', column: 'responsibleUserId', fkName: 'FK_b4e2b7aef7054a744da7440f851' },
      { table: 'findings', column: 'createdById', fkName: 'FK_e93332b635b255dcfcf5c4e8d9a' },
      { table: 'management_reviews', column: 'conductedById', fkName: 'FK_78731e2ab58176c90f4c8a18797' },
      { table: 'ncr_investigations', column: 'investigatorId', fkName: 'FK_ff46e5abe2549796b18f9ad13c0' },
      { table: 'ncr_verifications', column: 'verifiedById', fkName: 'FK_5cf89488cdfe43c8d4e985c0e90' },
      { table: 'ncrs', column: 'responsibleOwnerId', fkName: 'FK_f5f7bdf6a7df9a6497cd69d5fc4' },
      { table: 'notifications', column: 'userId', fkName: 'FK_692a909ee0fa9383e7859f9b406' },
      { table: 'opportunities', column: 'ownerId', fkName: 'FK_cc51e62c9dfa9d01661bc4a4e9c' },
      { table: 'review_outputs', column: 'responsiblePersonId', fkName: 'FK_ed01ad8797f7fe6368d8d2595fd' },
      { table: 'risk_escalations', column: 'escalatedById', fkName: 'FK_568864882b113083c966d32f88f' },
      { table: 'risk_escalations', column: 'escalatedToId', fkName: 'FK_b15d1109e28867b57a088cb71ca' },
      { table: 'risks', column: 'ownerId', fkName: 'FK_fb4292e1254b3059303407660b5' },
      { table: 'root_cause_analyses', column: 'createdById', fkName: 'FK_0f171289610b0ce5830f949c653' },
      { table: 'sites', column: 'managerId', fkName: 'FK_fcf2ccd000c13e3a437b456f9ca' },
    ];

    for (const { table, column, fkName } of constraints) {
      await queryRunner.query(`ALTER TABLE "${table}" DROP CONSTRAINT "${fkName}"`);
      await queryRunner.query(`ALTER TABLE "${table}" ADD CONSTRAINT "${fkName}" FOREIGN KEY ("${column}") REFERENCES "users"("id") ON DELETE SET NULL`);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const constraints: { table: string; column: string; fkName: string }[] = [
      { table: 'activity_logs', column: 'userId', fkName: 'FK_597e6df96098895bf19d4b5ea45' },
      { table: 'approvals', column: 'approvedById', fkName: 'FK_3eec3dab3d9bfae510e24cf8d23' },
      { table: 'approvals', column: 'requestedById', fkName: 'FK_03ae6a86f1f8dbe0ab8505f6907' },
      { table: 'attachments', column: 'uploadedById', fkName: 'FK_a436b9dc8304f58060e905eb705' },
      { table: 'audit_programs', column: 'approvedById', fkName: 'FK_49f4886f217f5e60331ad5f5867' },
      { table: 'audit_programs', column: 'createdById', fkName: 'FK_bc22f8c60f75accd38a1c2c1501' },
      { table: 'auditor_competence_records', column: 'assessorId', fkName: 'FK_7f6bfe6abc36b17d44ee4d6b8dc' },
      { table: 'auditors', column: 'userId', fkName: 'FK_b8934f729b0e1ebfb83dc7d512c' },
      { table: 'audits', column: 'leadAuditorId', fkName: 'FK_9b5941218ca2351d086da0f2bf3' },
      { table: 'audits', column: 'approvedById', fkName: 'FK_5868950ec170283e2e3844d3754' },
      { table: 'audits', column: 'createdById', fkName: 'FK_d930148f004e6463539f9599f3a' },
      { table: 'capa_actions', column: 'responsibleUserId', fkName: 'FK_85d17fd0cc49a463bd62f4d631b' },
      { table: 'capa_effectiveness_evaluations', column: 'evaluatorId', fkName: 'FK_029e6dabc4c594c681d695920e6' },
      { table: 'capa_records', column: 'createdById', fkName: 'FK_4d78b26fd6eeab8876e9e04330e' },
      { table: 'capa_records', column: 'responsiblePersonId', fkName: 'FK_f1ea3780a43135f174ff3a2d0a9' },
      { table: 'checklist_evidence', column: 'uploadedById', fkName: 'FK_f6f94adc3942c00ef02811aeb67' },
      { table: 'checklist_responses', column: 'auditorId', fkName: 'FK_fbc0e83e106b47f28cf375657f0' },
      { table: 'checklist_responses', column: 'auditeeId', fkName: 'FK_8a41c8209022fad935abb9bd8ca' },
      { table: 'compliance_obligations', column: 'ownerId', fkName: 'FK_691957b30f93a293ce54ec912c7' },
      { table: 'departments', column: 'managerId', fkName: 'FK_f6414ec030ca08823b25e03cd9d' },
      { table: 'digital_signatures', column: 'userId', fkName: 'FK_fda9661a44dca0e61b72fb4680a' },
      { table: 'document_versions', column: 'createdById', fkName: 'FK_50fefd26d6e3513798dfe6d8215' },
      { table: 'documents', column: 'ownerId', fkName: 'FK_4106f2a9b30c9ff2f717894a970' },
      { table: 'findings', column: 'responsibleUserId', fkName: 'FK_b4e2b7aef7054a744da7440f851' },
      { table: 'findings', column: 'createdById', fkName: 'FK_e93332b635b255dcfcf5c4e8d9a' },
      { table: 'management_reviews', column: 'conductedById', fkName: 'FK_78731e2ab58176c90f4c8a18797' },
      { table: 'ncr_investigations', column: 'investigatorId', fkName: 'FK_ff46e5abe2549796b18f9ad13c0' },
      { table: 'ncr_verifications', column: 'verifiedById', fkName: 'FK_5cf89488cdfe43c8d4e985c0e90' },
      { table: 'ncrs', column: 'responsibleOwnerId', fkName: 'FK_f5f7bdf6a7df9a6497cd69d5fc4' },
      { table: 'notifications', column: 'userId', fkName: 'FK_692a909ee0fa9383e7859f9b406' },
      { table: 'opportunities', column: 'ownerId', fkName: 'FK_cc51e62c9dfa9d01661bc4a4e9c' },
      { table: 'review_outputs', column: 'responsiblePersonId', fkName: 'FK_ed01ad8797f7fe6368d8d2595fd' },
      { table: 'risk_escalations', column: 'escalatedById', fkName: 'FK_568864882b113083c966d32f88f' },
      { table: 'risk_escalations', column: 'escalatedToId', fkName: 'FK_b15d1109e28867b57a088cb71ca' },
      { table: 'risks', column: 'ownerId', fkName: 'FK_fb4292e1254b3059303407660b5' },
      { table: 'root_cause_analyses', column: 'createdById', fkName: 'FK_0f171289610b0ce5830f949c653' },
      { table: 'sites', column: 'managerId', fkName: 'FK_fcf2ccd000c13e3a437b456f9ca' },
    ];

    for (const { table, column, fkName } of constraints) {
      await queryRunner.query(`ALTER TABLE "${table}" DROP CONSTRAINT "${fkName}"`);
      await queryRunner.query(`ALTER TABLE "${table}" ADD CONSTRAINT "${fkName}" FOREIGN KEY ("${column}") REFERENCES "users"("id") ON DELETE NO ACTION`);
    }
  }
}
