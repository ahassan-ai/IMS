import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTrainingTables1796000000000 implements MigrationInterface {
  name = 'CreateTrainingTables1796000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "training_plans" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "planNumber" character varying NOT NULL,
        "title" character varying NOT NULL,
        "description" text,
        "departmentId" uuid,
        "year" integer NOT NULL,
        "status" character varying NOT NULL DEFAULT 'draft',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_training_plans" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_training_plans_planNumber" UNIQUE ("planNumber")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "training_courses" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "courseNumber" character varying NOT NULL,
        "title" character varying NOT NULL,
        "description" text,
        "planId" uuid,
        "provider" character varying,
        "startDate" date,
        "endDate" date,
        "duration" integer,
        "durationUnit" character varying,
        "cost" numeric,
        "status" character varying NOT NULL DEFAULT 'planned',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_training_courses" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_training_courses_courseNumber" UNIQUE ("courseNumber")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "training_enrollments" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "courseId" uuid NOT NULL,
        "userId" uuid,
        "enrollmentDate" date NOT NULL,
        "status" character varying NOT NULL DEFAULT 'enrolled',
        "completionDate" date,
        "score" integer,
        "certificateUrl" character varying,
        "hours" numeric,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_training_enrollments" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "training_evaluations" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "enrollmentId" uuid NOT NULL,
        "evaluationDate" date NOT NULL,
        "effectivenessLevel" integer,
        "feedback" text,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_training_evaluations" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_training_plans_department" ON "training_plans" ("departmentId")`);
    await queryRunner.query(`CREATE INDEX "IDX_training_plans_year" ON "training_plans" ("year")`);
    await queryRunner.query(`CREATE INDEX "IDX_training_courses_plan" ON "training_courses" ("planId")`);
    await queryRunner.query(`CREATE INDEX "IDX_training_courses_status" ON "training_courses" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_training_enrollments_course" ON "training_enrollments" ("courseId")`);
    await queryRunner.query(`CREATE INDEX "IDX_training_enrollments_user" ON "training_enrollments" ("userId")`);
    await queryRunner.query(`CREATE INDEX "IDX_training_enrollments_status" ON "training_enrollments" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_training_evaluations_enrollment" ON "training_evaluations" ("enrollmentId")`);

    await queryRunner.query(`
      ALTER TABLE "training_courses"
      ADD CONSTRAINT "FK_training_courses_plan"
      FOREIGN KEY ("planId") REFERENCES "training_plans"("id") ON DELETE SET NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "training_enrollments"
      ADD CONSTRAINT "FK_training_enrollments_course"
      FOREIGN KEY ("courseId") REFERENCES "training_courses"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "training_enrollments"
      ADD CONSTRAINT "FK_training_enrollments_user"
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "training_evaluations"
      ADD CONSTRAINT "FK_training_evaluations_enrollment"
      FOREIGN KEY ("enrollmentId") REFERENCES "training_enrollments"("id") ON DELETE CASCADE
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "training_evaluations" DROP CONSTRAINT "FK_training_evaluations_enrollment"`);
    await queryRunner.query(`ALTER TABLE "training_enrollments" DROP CONSTRAINT "FK_training_enrollments_user"`);
    await queryRunner.query(`ALTER TABLE "training_enrollments" DROP CONSTRAINT "FK_training_enrollments_course"`);
    await queryRunner.query(`ALTER TABLE "training_courses" DROP CONSTRAINT "FK_training_courses_plan"`);
    await queryRunner.query(`DROP INDEX "IDX_training_evaluations_enrollment"`);
    await queryRunner.query(`DROP INDEX "IDX_training_enrollments_status"`);
    await queryRunner.query(`DROP INDEX "IDX_training_enrollments_user"`);
    await queryRunner.query(`DROP INDEX "IDX_training_enrollments_course"`);
    await queryRunner.query(`DROP INDEX "IDX_training_courses_status"`);
    await queryRunner.query(`DROP INDEX "IDX_training_courses_plan"`);
    await queryRunner.query(`DROP INDEX "IDX_training_plans_year"`);
    await queryRunner.query(`DROP INDEX "IDX_training_plans_department"`);
    await queryRunner.query(`DROP TABLE "training_evaluations"`);
    await queryRunner.query(`DROP TABLE "training_enrollments"`);
    await queryRunner.query(`DROP TABLE "training_courses"`);
    await queryRunner.query(`DROP TABLE "training_plans"`);
  }
}
