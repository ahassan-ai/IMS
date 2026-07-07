import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateOHSTables1797000000000 implements MigrationInterface {
  name = 'CreateOHSTables1797000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "ohs_hazards" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "hazardNumber" character varying NOT NULL,
        "title" character varying NOT NULL,
        "description" text,
        "riskLevel" character varying,
        "location" character varying,
        "departmentId" uuid,
        "identifiedById" uuid,
        "identificationDate" date NOT NULL,
        "controlMeasures" text,
        "status" character varying NOT NULL DEFAULT 'identified',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_ohs_hazards" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_ohs_hazards_hazardNumber" UNIQUE ("hazardNumber")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "ohs_incidents" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "incidentNumber" character varying NOT NULL,
        "title" character varying NOT NULL,
        "description" text,
        "incidentDate" date NOT NULL,
        "incidentType" character varying NOT NULL,
        "severity" character varying,
        "location" character varying,
        "reportedById" uuid,
        "departmentId" uuid,
        "immediateActions" text,
        "status" character varying NOT NULL DEFAULT 'reported',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_ohs_incidents" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_ohs_incidents_incidentNumber" UNIQUE ("incidentNumber")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "ohs_incident_investigations" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "incidentId" uuid NOT NULL,
        "investigationDate" date NOT NULL,
        "investigatorId" uuid,
        "rootCause" text,
        "findings" text,
        "recommendations" text,
        "status" character varying NOT NULL DEFAULT 'open',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_ohs_incident_investigations" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_ohs_hazards_department" ON "ohs_hazards" ("departmentId")`);
    await queryRunner.query(`CREATE INDEX "IDX_ohs_hazards_riskLevel" ON "ohs_hazards" ("riskLevel")`);
    await queryRunner.query(`CREATE INDEX "IDX_ohs_hazards_status" ON "ohs_hazards" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_ohs_incidents_department" ON "ohs_incidents" ("departmentId")`);
    await queryRunner.query(`CREATE INDEX "IDX_ohs_incidents_type" ON "ohs_incidents" ("incidentType")`);
    await queryRunner.query(`CREATE INDEX "IDX_ohs_incidents_status" ON "ohs_incidents" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_ohs_incidents_date" ON "ohs_incidents" ("incidentDate")`);
    await queryRunner.query(`CREATE INDEX "IDX_ohs_investigations_incident" ON "ohs_incident_investigations" ("incidentId")`);

    await queryRunner.query(`
      ALTER TABLE "ohs_hazards"
      ADD CONSTRAINT "FK_ohs_hazards_identifiedBy"
      FOREIGN KEY ("identifiedById") REFERENCES "users"("id") ON DELETE SET NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "ohs_incidents"
      ADD CONSTRAINT "FK_ohs_incidents_reportedBy"
      FOREIGN KEY ("reportedById") REFERENCES "users"("id") ON DELETE SET NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "ohs_incident_investigations"
      ADD CONSTRAINT "FK_ohs_investigations_incident"
      FOREIGN KEY ("incidentId") REFERENCES "ohs_incidents"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "ohs_incident_investigations"
      ADD CONSTRAINT "FK_ohs_investigations_investigator"
      FOREIGN KEY ("investigatorId") REFERENCES "users"("id") ON DELETE SET NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "ohs_incident_investigations" DROP CONSTRAINT "FK_ohs_investigations_investigator"`);
    await queryRunner.query(`ALTER TABLE "ohs_incident_investigations" DROP CONSTRAINT "FK_ohs_investigations_incident"`);
    await queryRunner.query(`ALTER TABLE "ohs_incidents" DROP CONSTRAINT "FK_ohs_incidents_reportedBy"`);
    await queryRunner.query(`ALTER TABLE "ohs_hazards" DROP CONSTRAINT "FK_ohs_hazards_identifiedBy"`);
    await queryRunner.query(`DROP INDEX "IDX_ohs_investigations_incident"`);
    await queryRunner.query(`DROP INDEX "IDX_ohs_incidents_date"`);
    await queryRunner.query(`DROP INDEX "IDX_ohs_incidents_status"`);
    await queryRunner.query(`DROP INDEX "IDX_ohs_incidents_type"`);
    await queryRunner.query(`DROP INDEX "IDX_ohs_incidents_department"`);
    await queryRunner.query(`DROP INDEX "IDX_ohs_hazards_status"`);
    await queryRunner.query(`DROP INDEX "IDX_ohs_hazards_riskLevel"`);
    await queryRunner.query(`DROP INDEX "IDX_ohs_hazards_department"`);
    await queryRunner.query(`DROP TABLE "ohs_incident_investigations"`);
    await queryRunner.query(`DROP TABLE "ohs_incidents"`);
    await queryRunner.query(`DROP TABLE "ohs_hazards"`);
  }
}
