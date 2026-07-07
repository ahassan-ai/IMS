import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCertificateIndices1783000000000 implements MigrationInterface {
  name = 'AddCertificateIndices1783000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE INDEX "IDX_certificates_status" ON "organization_certificates" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_certificates_expiryDate" ON "organization_certificates" ("expiryDate")`);
    await queryRunner.query(`CREATE INDEX "IDX_certificates_standardId" ON "organization_certificates" ("standardId")`);
    await queryRunner.query(`CREATE INDEX "IDX_certificates_issueDate" ON "organization_certificates" ("issueDate")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_certificates_issueDate"`);
    await queryRunner.query(`DROP INDEX "IDX_certificates_standardId"`);
    await queryRunner.query(`DROP INDEX "IDX_certificates_expiryDate"`);
    await queryRunner.query(`DROP INDEX "IDX_certificates_status"`);
  }
}
