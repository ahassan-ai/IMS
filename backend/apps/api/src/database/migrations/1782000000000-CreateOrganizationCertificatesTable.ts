import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateOrganizationCertificatesTable1782000000000 implements MigrationInterface {
  name = 'CreateOrganizationCertificatesTable1782000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "organization_certificates" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "certificateNumber" character varying NOT NULL,
        "issuingBody" character varying NOT NULL,
        "issueDate" date NOT NULL,
        "expiryDate" date,
        "scope" text,
        "status" character varying NOT NULL DEFAULT 'active',
        "attachmentUrl" character varying,
        "notes" text,
        "standardId" uuid,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_organization_certificates_certificateNumber" UNIQUE ("certificateNumber"),
        CONSTRAINT "PK_organization_certificates_id" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "organization_certificates"
        ADD CONSTRAINT "FK_organization_certificates_standardId"
        FOREIGN KEY ("standardId") REFERENCES "iso_standards"("id") ON DELETE SET NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "organization_certificates" DROP CONSTRAINT "FK_organization_certificates_standardId"
    `);
    await queryRunner.query(`DROP TABLE "organization_certificates"`);
  }
}
