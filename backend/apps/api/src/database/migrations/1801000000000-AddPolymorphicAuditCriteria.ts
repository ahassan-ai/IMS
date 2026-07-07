import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPolymorphicAuditCriteria1801000000000 implements MigrationInterface {
    name = 'AddPolymorphicAuditCriteria1801000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "audit_program_departments" ADD "criteriaType" character varying NOT NULL DEFAULT 'clause'`);
        await queryRunner.query(`ALTER TABLE "audit_program_schedules" ADD "criteriaType" character varying NOT NULL DEFAULT 'clause'`);
        await queryRunner.query(`ALTER TABLE "audit_program_schedules" ADD "criteriaId" uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000'`);
        await queryRunner.query(`UPDATE "audit_program_schedules" SET "criteriaId" = "clauseId" WHERE "clauseId" IS NOT NULL`);
        await queryRunner.query(`ALTER TABLE "audit_program_schedules" ALTER COLUMN "criteriaId" DROP DEFAULT`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "audit_program_schedules" DROP COLUMN "criteriaId"`);
        await queryRunner.query(`ALTER TABLE "audit_program_schedules" DROP COLUMN "criteriaType"`);
        await queryRunner.query(`ALTER TABLE "audit_program_departments" DROP COLUMN "criteriaType"`);
    }
}
