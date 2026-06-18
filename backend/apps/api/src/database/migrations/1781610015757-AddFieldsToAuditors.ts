import { MigrationInterface, QueryRunner } from "typeorm";

export class AddFieldsToAuditors1781610015757 implements MigrationInterface {
    name = 'AddFieldsToAuditors1781610015757'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "auditors" ADD "fullName" character varying NOT NULL DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "auditors" ADD "employeeId" character varying NOT NULL DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "auditors" ADD "email" character varying NOT NULL DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "auditors" ADD "phone" character varying`);
        await queryRunner.query(`ALTER TABLE "auditors" ADD "departmentId" uuid`);
        await queryRunner.query(`ALTER TABLE "auditors" ADD "position" character varying`);
        await queryRunner.query(`ALTER TABLE "auditors" ADD "type" character varying NOT NULL DEFAULT 'internal'`);
        await queryRunner.query(`ALTER TABLE "auditors" ADD "status" character varying NOT NULL DEFAULT 'active'`);
        await queryRunner.query(`ALTER TABLE "auditors" ADD "auditCount" integer NOT NULL DEFAULT 0`);
        await queryRunner.query(`ALTER TABLE "auditors" ADD "lastAuditDate" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "auditors" DROP CONSTRAINT "FK_b8934f729b0e1ebfb83dc7d512c"`);
        await queryRunner.query(`ALTER TABLE "auditors" ALTER COLUMN "userId" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "auditors" ALTER COLUMN "qualificationLevel" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "auditors" ADD CONSTRAINT "FK_b8934f729b0e1ebfb83dc7d512c" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "auditors" ADD CONSTRAINT "FK_58c28ebe34e34da8bbeea27439e" FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "auditors" DROP CONSTRAINT "FK_58c28ebe34e34da8bbeea27439e"`);
        await queryRunner.query(`ALTER TABLE "auditors" DROP CONSTRAINT "FK_b8934f729b0e1ebfb83dc7d512c"`);
        await queryRunner.query(`ALTER TABLE "auditors" ALTER COLUMN "qualificationLevel" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "auditors" ALTER COLUMN "userId" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "auditors" ADD CONSTRAINT "FK_b8934f729b0e1ebfb83dc7d512c" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "auditors" DROP COLUMN "lastAuditDate"`);
        await queryRunner.query(`ALTER TABLE "auditors" DROP COLUMN "auditCount"`);
        await queryRunner.query(`ALTER TABLE "auditors" DROP COLUMN "status"`);
        await queryRunner.query(`ALTER TABLE "auditors" DROP COLUMN "type"`);
        await queryRunner.query(`ALTER TABLE "auditors" DROP COLUMN "position"`);
        await queryRunner.query(`ALTER TABLE "auditors" DROP COLUMN "departmentId"`);
        await queryRunner.query(`ALTER TABLE "auditors" DROP COLUMN "phone"`);
        await queryRunner.query(`ALTER TABLE "auditors" DROP COLUMN "email"`);
        await queryRunner.query(`ALTER TABLE "auditors" DROP COLUMN "employeeId"`);
        await queryRunner.query(`ALTER TABLE "auditors" DROP COLUMN "fullName"`);
    }
}
