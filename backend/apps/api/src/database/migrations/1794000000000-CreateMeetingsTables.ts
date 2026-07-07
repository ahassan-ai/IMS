import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMeetingsTables1794000000000 implements MigrationInterface {
  name = 'CreateMeetingsTables1794000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "meetings" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "meetingNumber" character varying NOT NULL,
        "title" character varying NOT NULL,
        "meetingType" character varying,
        "departmentId" uuid,
        "organizedById" uuid,
        "date" date NOT NULL,
        "startTime" time,
        "endTime" time,
        "location" character varying,
        "agenda" text,
        "attendees" jsonb,
        "status" character varying NOT NULL DEFAULT 'scheduled',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_meetings" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_meetings_meetingNumber" UNIQUE ("meetingNumber")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "meeting_minutes" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "meetingId" uuid NOT NULL,
        "topic" character varying NOT NULL,
        "discussion" text,
        "responsibleId" uuid,
        "dueDate" date,
        "status" character varying NOT NULL DEFAULT 'open',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_meeting_minutes" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_meetings_department" ON "meetings" ("departmentId")`);
    await queryRunner.query(`CREATE INDEX "IDX_meetings_organizedBy" ON "meetings" ("organizedById")`);
    await queryRunner.query(`CREATE INDEX "IDX_meetings_date" ON "meetings" ("date")`);
    await queryRunner.query(`CREATE INDEX "IDX_meetings_status" ON "meetings" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_meeting_minutes_meeting" ON "meeting_minutes" ("meetingId")`);
    await queryRunner.query(`CREATE INDEX "IDX_meeting_minutes_responsible" ON "meeting_minutes" ("responsibleId")`);
    await queryRunner.query(`CREATE INDEX "IDX_meeting_minutes_status" ON "meeting_minutes" ("status")`);

    await queryRunner.query(`
      ALTER TABLE "meeting_minutes"
      ADD CONSTRAINT "FK_meeting_minutes_meeting"
      FOREIGN KEY ("meetingId") REFERENCES "meetings"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "meeting_minutes"
      ADD CONSTRAINT "FK_meeting_minutes_responsible"
      FOREIGN KEY ("responsibleId") REFERENCES "users"("id") ON DELETE SET NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "meetings"
      ADD CONSTRAINT "FK_meetings_organizedBy"
      FOREIGN KEY ("organizedById") REFERENCES "users"("id") ON DELETE SET NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "meetings" DROP CONSTRAINT "FK_meetings_organizedBy"`);
    await queryRunner.query(`ALTER TABLE "meeting_minutes" DROP CONSTRAINT "FK_meeting_minutes_responsible"`);
    await queryRunner.query(`ALTER TABLE "meeting_minutes" DROP CONSTRAINT "FK_meeting_minutes_meeting"`);
    await queryRunner.query(`DROP INDEX "IDX_meeting_minutes_status"`);
    await queryRunner.query(`DROP INDEX "IDX_meeting_minutes_responsible"`);
    await queryRunner.query(`DROP INDEX "IDX_meeting_minutes_meeting"`);
    await queryRunner.query(`DROP INDEX "IDX_meetings_status"`);
    await queryRunner.query(`DROP INDEX "IDX_meetings_date"`);
    await queryRunner.query(`DROP INDEX "IDX_meetings_organizedBy"`);
    await queryRunner.query(`DROP INDEX "IDX_meetings_department"`);
    await queryRunner.query(`DROP TABLE "meeting_minutes"`);
    await queryRunner.query(`DROP TABLE "meetings"`);
  }
}
