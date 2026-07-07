import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAssetManagementTables1793000000000 implements MigrationInterface {
  name = 'CreateAssetManagementTables1793000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "assets" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "assetNumber" character varying NOT NULL,
        "name" character varying NOT NULL,
        "nameAr" character varying,
        "model" character varying,
        "serialNumber" character varying,
        "category" character varying,
        "location" character varying,
        "departmentId" uuid,
        "ownerId" uuid,
        "purchaseDate" date,
        "warrantyExpiry" date,
        "manufacturer" character varying,
        "calibrationFrequencyDays" integer,
        "lastCalibrationDate" date,
        "nextCalibrationDue" date,
        "status" character varying NOT NULL DEFAULT 'active',
        "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_assets" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_assets_assetNumber" UNIQUE ("assetNumber")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "calibration_records" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "assetId" uuid NOT NULL,
        "calibrationNumber" character varying NOT NULL,
        "calibrationDate" date NOT NULL,
        "nextCalibrationDate" date,
        "calibratedBy" character varying,
        "certificateNumber" character varying,
        "result" character varying NOT NULL DEFAULT 'pass',
        "notes" text,
        "performedById" uuid,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_calibration_records" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_calibration_records_calibrationNumber" UNIQUE ("calibrationNumber")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_assets_department" ON "assets" ("departmentId")`);
    await queryRunner.query(`CREATE INDEX "IDX_assets_owner" ON "assets" ("ownerId")`);
    await queryRunner.query(`CREATE INDEX "IDX_assets_category" ON "assets" ("category")`);
    await queryRunner.query(`CREATE INDEX "IDX_assets_status" ON "assets" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_calibration_records_asset" ON "calibration_records" ("assetId")`);
    await queryRunner.query(`CREATE INDEX "IDX_calibration_records_nextDate" ON "calibration_records" ("nextCalibrationDate")`);

    await queryRunner.query(`
      ALTER TABLE "calibration_records"
      ADD CONSTRAINT "FK_calibration_records_asset"
      FOREIGN KEY ("assetId") REFERENCES "assets"("id") ON DELETE CASCADE
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "calibration_records" DROP CONSTRAINT "FK_calibration_records_asset"`);
    await queryRunner.query(`DROP INDEX "IDX_calibration_records_nextDate"`);
    await queryRunner.query(`DROP INDEX "IDX_calibration_records_asset"`);
    await queryRunner.query(`DROP INDEX "IDX_assets_status"`);
    await queryRunner.query(`DROP INDEX "IDX_assets_category"`);
    await queryRunner.query(`DROP INDEX "IDX_assets_owner"`);
    await queryRunner.query(`DROP INDEX "IDX_assets_department"`);
    await queryRunner.query(`DROP TABLE "calibration_records"`);
    await queryRunner.query(`DROP TABLE "assets"`);
  }
}
