import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddStatusToIsoStandards1782500000000 implements MigrationInterface {
  name = 'AddStatusToIsoStandards1782500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "iso_standards" ADD "status" character varying NOT NULL DEFAULT 'draft'`);
    await queryRunner.query(`UPDATE "iso_standards" SET "status" = 'active' WHERE "isActive" = true`);
    await queryRunner.query(`UPDATE "iso_standards" SET "status" = 'archived' WHERE "isActive" = false`);
    await queryRunner.query(`ALTER TABLE "iso_standards" DROP COLUMN "isActive"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "iso_standards" ADD "isActive" boolean NOT NULL DEFAULT true`);
    await queryRunner.query(`UPDATE "iso_standards" SET "isActive" = true WHERE "status" = 'active'`);
    await queryRunner.query(`UPDATE "iso_standards" SET "isActive" = false WHERE "status" IN ('archived', 'obsolete')`);
    await queryRunner.query(`ALTER TABLE "iso_standards" DROP COLUMN "status"`);
  }
}
