import { MigrationInterface, QueryRunner } from "typeorm";

export class EnhanceAuditProgram1802000000000 implements MigrationInterface {
    name = 'EnhanceAuditProgram1802000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Audit Program - new columns
        await queryRunner.query(`ALTER TABLE "audit_programs" ADD "objectives" text`);
        await queryRunner.query(`ALTER TABLE "audit_programs" ADD "scope" text`);
        await queryRunner.query(`ALTER TABLE "audit_programs" ADD "reviewComments" text`);
        await queryRunner.query(`ALTER TABLE "audit_programs" ADD "approvalDate" date`);

        // Audit Program Department - new columns
        await queryRunner.query(`ALTER TABLE "audit_program_departments" ADD "riskScore" numeric(3,1) NOT NULL DEFAULT 5.0`);
        await queryRunner.query(`ALTER TABLE "audit_program_departments" ADD "processImportance" character varying NOT NULL DEFAULT 'medium'`);
        await queryRunner.query(`ALTER TABLE "audit_program_departments" ADD "previousAuditResult" character varying NOT NULL DEFAULT 'none'`);
        await queryRunner.query(`ALTER TABLE "audit_program_departments" ADD "lastFindingCount" integer NOT NULL DEFAULT 0`);
        await queryRunner.query(`ALTER TABLE "audit_program_departments" ADD "lastNcrCount" integer NOT NULL DEFAULT 0`);
        await queryRunner.query(`ALTER TABLE "audit_program_departments" ADD "changesDescription" text`);

        // Audit Frequency Matrix - new columns
        await queryRunner.query(`ALTER TABLE "audit_frequency_matrix" ADD "previousAuditScore" numeric(3,1) NOT NULL DEFAULT 5.0`);
        await queryRunner.query(`ALTER TABLE "audit_frequency_matrix" ADD "changeLevel" character varying NOT NULL DEFAULT 'low'`);

        // Create audit_criteria_types table
        await queryRunner.query(`
            CREATE TABLE "audit_criteria_types" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "programDepartmentId" uuid NOT NULL,
                "criteriaType" character varying NOT NULL DEFAULT 'clause',
                "criteriaId" uuid,
                "criteriaName" character varying(500),
                "isRequired" boolean NOT NULL DEFAULT true,
                CONSTRAINT "PK_audit_criteria_types" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            ALTER TABLE "audit_criteria_types"
            ADD CONSTRAINT "FK_audit_criteria_types_program_department"
            FOREIGN KEY ("programDepartmentId") REFERENCES "audit_program_departments"("id") ON DELETE CASCADE
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop audit_criteria_types table
        await queryRunner.query(`DROP TABLE "audit_criteria_types"`);

        // Audit Frequency Matrix - remove columns
        await queryRunner.query(`ALTER TABLE "audit_frequency_matrix" DROP COLUMN "changeLevel"`);
        await queryRunner.query(`ALTER TABLE "audit_frequency_matrix" DROP COLUMN "previousAuditScore"`);

        // Audit Program Department - remove columns
        await queryRunner.query(`ALTER TABLE "audit_program_departments" DROP COLUMN "changesDescription"`);
        await queryRunner.query(`ALTER TABLE "audit_program_departments" DROP COLUMN "lastNcrCount"`);
        await queryRunner.query(`ALTER TABLE "audit_program_departments" DROP COLUMN "lastFindingCount"`);
        await queryRunner.query(`ALTER TABLE "audit_program_departments" DROP COLUMN "previousAuditResult"`);
        await queryRunner.query(`ALTER TABLE "audit_program_departments" DROP COLUMN "processImportance"`);
        await queryRunner.query(`ALTER TABLE "audit_program_departments" DROP COLUMN "riskScore"`);

        // Audit Program - remove columns
        await queryRunner.query(`ALTER TABLE "audit_programs" DROP COLUMN "approvalDate"`);
        await queryRunner.query(`ALTER TABLE "audit_programs" DROP COLUMN "reviewComments"`);
        await queryRunner.query(`ALTER TABLE "audit_programs" DROP COLUMN "scope"`);
        await queryRunner.query(`ALTER TABLE "audit_programs" DROP COLUMN "objectives"`);
    }
}
