import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCustomerSatisfactionTables1792000000000 implements MigrationInterface {
  name = 'CreateCustomerSatisfactionTables1792000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "customer_satisfaction_surveys" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "surveyNumber" character varying NOT NULL,
        "title" character varying NOT NULL,
        "description" text,
        "surveyType" character varying,
        "departmentId" uuid,
        "startDate" date NOT NULL,
        "endDate" date,
        "status" character varying NOT NULL DEFAULT 'draft',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_customer_satisfaction_surveys" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_customer_satisfaction_surveys_surveyNumber" UNIQUE ("surveyNumber")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "customer_satisfaction_responses" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "surveyId" uuid NOT NULL,
        "respondentName" character varying,
        "respondentEmail" character varying,
        "department" character varying,
        "responseDate" date NOT NULL,
        "scores" jsonb NOT NULL,
        "comments" text,
        "overallScore" integer,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_customer_satisfaction_responses" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "satisfaction_gap_analyses" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "surveyId" uuid NOT NULL,
        "analysisDate" date NOT NULL,
        "analyzedById" uuid,
        "overallScore" integer,
        "targetScore" integer,
        "gap" integer,
        "gaps" jsonb,
        "actionItems" text,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_satisfaction_gap_analyses" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_css_responses_survey" ON "customer_satisfaction_responses" ("surveyId")`);
    await queryRunner.query(`CREATE INDEX "IDX_css_gap_survey" ON "satisfaction_gap_analyses" ("surveyId")`);
    await queryRunner.query(`CREATE INDEX "IDX_css_surveys_status" ON "customer_satisfaction_surveys" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_css_surveys_department" ON "customer_satisfaction_surveys" ("departmentId")`);

    await queryRunner.query(`
      ALTER TABLE "customer_satisfaction_responses"
      ADD CONSTRAINT "FK_css_responses_survey"
      FOREIGN KEY ("surveyId") REFERENCES "customer_satisfaction_surveys"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "satisfaction_gap_analyses"
      ADD CONSTRAINT "FK_css_gap_survey"
      FOREIGN KEY ("surveyId") REFERENCES "customer_satisfaction_surveys"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "satisfaction_gap_analyses"
      ADD CONSTRAINT "FK_css_gap_analyzedBy"
      FOREIGN KEY ("analyzedById") REFERENCES "users"("id") ON DELETE SET NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "satisfaction_gap_analyses" DROP CONSTRAINT "FK_css_gap_analyzedBy"`);
    await queryRunner.query(`ALTER TABLE "satisfaction_gap_analyses" DROP CONSTRAINT "FK_css_gap_survey"`);
    await queryRunner.query(`ALTER TABLE "customer_satisfaction_responses" DROP CONSTRAINT "FK_css_responses_survey"`);
    await queryRunner.query(`DROP INDEX "IDX_css_surveys_department"`);
    await queryRunner.query(`DROP INDEX "IDX_css_surveys_status"`);
    await queryRunner.query(`DROP INDEX "IDX_css_gap_survey"`);
    await queryRunner.query(`DROP INDEX "IDX_css_responses_survey"`);
    await queryRunner.query(`DROP TABLE "satisfaction_gap_analyses"`);
    await queryRunner.query(`DROP TABLE "customer_satisfaction_responses"`);
    await queryRunner.query(`DROP TABLE "customer_satisfaction_surveys"`);
  }
}
