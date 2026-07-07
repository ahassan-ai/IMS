import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSuggestionsTable1795000000000 implements MigrationInterface {
  name = 'CreateSuggestionsTable1795000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "suggestions" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "suggestionNumber" character varying NOT NULL,
        "title" character varying NOT NULL,
        "description" text NOT NULL,
        "submittedById" uuid,
        "departmentId" uuid,
        "category" character varying,
        "impact" character varying,
        "status" character varying NOT NULL DEFAULT 'submitted',
        "reviewedById" uuid,
        "reviewDate" date,
        "reviewNotes" text,
        "implementedDate" date,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_suggestions" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_suggestions_suggestionNumber" UNIQUE ("suggestionNumber")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_suggestions_submittedBy" ON "suggestions" ("submittedById")`);
    await queryRunner.query(`CREATE INDEX "IDX_suggestions_department" ON "suggestions" ("departmentId")`);
    await queryRunner.query(`CREATE INDEX "IDX_suggestions_status" ON "suggestions" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_suggestions_category" ON "suggestions" ("category")`);

    await queryRunner.query(`
      ALTER TABLE "suggestions"
      ADD CONSTRAINT "FK_suggestions_submittedBy"
      FOREIGN KEY ("submittedById") REFERENCES "users"("id") ON DELETE SET NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "suggestions"
      ADD CONSTRAINT "FK_suggestions_reviewedBy"
      FOREIGN KEY ("reviewedById") REFERENCES "users"("id") ON DELETE SET NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "suggestions" DROP CONSTRAINT "FK_suggestions_reviewedBy"`);
    await queryRunner.query(`ALTER TABLE "suggestions" DROP CONSTRAINT "FK_suggestions_submittedBy"`);
    await queryRunner.query(`DROP INDEX "IDX_suggestions_category"`);
    await queryRunner.query(`DROP INDEX "IDX_suggestions_status"`);
    await queryRunner.query(`DROP INDEX "IDX_suggestions_department"`);
    await queryRunner.query(`DROP INDEX "IDX_suggestions_submittedBy"`);
    await queryRunner.query(`DROP TABLE "suggestions"`);
  }
}
