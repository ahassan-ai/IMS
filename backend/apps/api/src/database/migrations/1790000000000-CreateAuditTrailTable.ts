import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAuditTrailTable1790000000000 implements MigrationInterface {
  name = 'CreateAuditTrailTable1790000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "audit_trails" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "entityType" character varying NOT NULL,
        "entityId" uuid NOT NULL,
        "action" character varying NOT NULL,
        "changes" jsonb,
        "metadata" jsonb,
        "userId" uuid,
        "userDisplayName" character varying,
        "ipAddress" character varying,
        "userAgent" character varying,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_audit_trails" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_audit_trails_entity" ON "audit_trails" ("entityType", "entityId")`);
    await queryRunner.query(`CREATE INDEX "IDX_audit_trails_action" ON "audit_trails" ("action")`);
    await queryRunner.query(`CREATE INDEX "IDX_audit_trails_user" ON "audit_trails" ("userId")`);
    await queryRunner.query(`CREATE INDEX "IDX_audit_trails_created" ON "audit_trails" ("createdAt")`);

    await queryRunner.query(`
      ALTER TABLE "audit_trails"
      ADD CONSTRAINT "FK_audit_trails_user"
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "audit_trails" DROP CONSTRAINT "FK_audit_trails_user"`);
    await queryRunner.query(`DROP INDEX "IDX_audit_trails_created"`);
    await queryRunner.query(`DROP INDEX "IDX_audit_trails_user"`);
    await queryRunner.query(`DROP INDEX "IDX_audit_trails_action"`);
    await queryRunner.query(`DROP INDEX "IDX_audit_trails_entity"`);
    await queryRunner.query(`DROP TABLE "audit_trails"`);
  }
}
