import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBackupRecordsTable1800000000000 implements MigrationInterface {
  name = 'CreateBackupRecordsTable1800000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "backup_records" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "filename" varchar NOT NULL,
        "sizeBytes" bigint NOT NULL DEFAULT 0,
        "filePath" varchar NOT NULL,
        "source" varchar(64) NOT NULL DEFAULT 'pg_dump',
        "type" varchar(20) NOT NULL DEFAULT 'manual',
        "status" varchar(20) NOT NULL DEFAULT 'running',
        "errorMessage" text,
        "checksum" varchar(64),
        "createdById" uuid,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_backup_records" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_backup_records_status" ON "backup_records" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_backup_records_type" ON "backup_records" ("type")`);
    await queryRunner.query(`CREATE INDEX "IDX_backup_records_createdAt" ON "backup_records" ("createdAt")`);

    await queryRunner.query(`
      ALTER TABLE "backup_records"
      ADD CONSTRAINT "FK_backup_records_createdBy"
      FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE SET NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "backup_records" DROP CONSTRAINT "FK_backup_records_createdBy"`);
    await queryRunner.query(`DROP INDEX "IDX_backup_records_createdAt"`);
    await queryRunner.query(`DROP INDEX "IDX_backup_records_type"`);
    await queryRunner.query(`DROP INDEX "IDX_backup_records_status"`);
    await queryRunner.query(`DROP TABLE "backup_records"`);
  }
}
