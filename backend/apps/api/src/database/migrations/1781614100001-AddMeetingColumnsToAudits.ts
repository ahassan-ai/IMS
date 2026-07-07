import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMeetingColumnsToAudits1781614100001 implements MigrationInterface {
  name = 'AddMeetingColumnsToAudits1781614100001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "audits" ADD "openingMeeting" jsonb`);
    await queryRunner.query(`ALTER TABLE "audits" ADD "closingMeeting" jsonb`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "audits" DROP COLUMN "closingMeeting"`);
    await queryRunner.query(`ALTER TABLE "audits" DROP COLUMN "openingMeeting"`);
  }
}
