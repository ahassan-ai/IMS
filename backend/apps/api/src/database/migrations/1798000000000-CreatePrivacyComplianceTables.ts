import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePrivacyComplianceTables1798000000000 implements MigrationInterface {
  name = 'CreatePrivacyComplianceTables1798000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "data_processing_records" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "recordNumber" character varying NOT NULL,
        "processName" character varying NOT NULL,
        "purpose" text NOT NULL,
        "dataCategories" text NOT NULL,
        "dataSubjects" text NOT NULL,
        "legalBasis" text NOT NULL,
        "retentionPeriod" text,
        "hasAutomatedDecisionMaking" boolean NOT NULL DEFAULT false,
        "automatedDecisionDetails" text,
        "recipients" text,
        "thirdCountryTransfers" text,
        "safeguardsForTransfers" text,
        "isActive" boolean NOT NULL DEFAULT true,
        "departmentId" uuid,
        "dataProtectionOfficerId" uuid,
        "createdById" uuid,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_data_processing_records" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "consent_records" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "dataSubjectId" character varying NOT NULL,
        "dataSubjectEmail" character varying NOT NULL,
        "dataSubjectName" character varying,
        "consentType" character varying NOT NULL,
        "consentText" text NOT NULL,
        "isGranted" boolean NOT NULL DEFAULT false,
        "grantedAt" TIMESTAMP,
        "revokedAt" TIMESTAMP,
        "ipAddress" text,
        "userAgent" text,
        "proofDocument" text,
        "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_consent_records" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "data_subject_requests" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "requestNumber" character varying NOT NULL,
        "dataSubjectEmail" character varying NOT NULL,
        "dataSubjectName" character varying,
        "requestType" character varying NOT NULL,
        "description" text NOT NULL,
        "status" character varying NOT NULL DEFAULT 'open',
        "dueDate" TIMESTAMP,
        "completedAt" TIMESTAMP,
        "response" text,
        "notes" text,
        "assignedToId" uuid,
        "createdById" uuid,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_data_subject_requests" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "privacy_impact_assessments" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "assessmentNumber" character varying NOT NULL,
        "projectName" character varying NOT NULL,
        "description" text NOT NULL,
        "dataProcessed" text NOT NULL,
        "risksIdentified" text NOT NULL,
        "mitigationMeasures" text,
        "riskLevel" character varying NOT NULL DEFAULT 'low',
        "status" character varying NOT NULL DEFAULT 'draft',
        "reviewedById" uuid,
        "reviewedAt" TIMESTAMP,
        "createdById" uuid,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_privacy_impact_assessments" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`ALTER TABLE "data_processing_records" ADD CONSTRAINT "FK_dpr_department" FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "data_processing_records" ADD CONSTRAINT "FK_dpr_dpo" FOREIGN KEY ("dataProtectionOfficerId") REFERENCES "users"("id") ON DELETE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "data_processing_records" ADD CONSTRAINT "FK_dpr_createdBy" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "data_subject_requests" ADD CONSTRAINT "FK_dsr_assignedTo" FOREIGN KEY ("assignedToId") REFERENCES "users"("id") ON DELETE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "data_subject_requests" ADD CONSTRAINT "FK_dsr_createdBy" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "privacy_impact_assessments" ADD CONSTRAINT "FK_pia_reviewedBy" FOREIGN KEY ("reviewedById") REFERENCES "users"("id") ON DELETE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "privacy_impact_assessments" ADD CONSTRAINT "FK_pia_createdBy" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE NO ACTION`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "privacy_impact_assessments" DROP CONSTRAINT "FK_pia_createdBy"`);
    await queryRunner.query(`ALTER TABLE "privacy_impact_assessments" DROP CONSTRAINT "FK_pia_reviewedBy"`);
    await queryRunner.query(`ALTER TABLE "data_subject_requests" DROP CONSTRAINT "FK_dsr_createdBy"`);
    await queryRunner.query(`ALTER TABLE "data_subject_requests" DROP CONSTRAINT "FK_dsr_assignedTo"`);
    await queryRunner.query(`ALTER TABLE "data_processing_records" DROP CONSTRAINT "FK_dpr_createdBy"`);
    await queryRunner.query(`ALTER TABLE "data_processing_records" DROP CONSTRAINT "FK_dpr_dpo"`);
    await queryRunner.query(`ALTER TABLE "data_processing_records" DROP CONSTRAINT "FK_dpr_department"`);
    await queryRunner.query(`DROP TABLE "privacy_impact_assessments"`);
    await queryRunner.query(`DROP TABLE "data_subject_requests"`);
    await queryRunner.query(`DROP TABLE "consent_records"`);
    await queryRunner.query(`DROP TABLE "data_processing_records"`);
  }
}
