import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNotificationPrefsToUsers1718120000000 implements MigrationInterface {
    name = 'AddNotificationPrefsToUsers1718120000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "emailNotifications" boolean NOT NULL DEFAULT true`);
        await queryRunner.query(`ALTER TABLE "users" ADD "smsNotifications" boolean NOT NULL DEFAULT true`);
        await queryRunner.query(`ALTER TABLE "users" ADD "whatsappNotifications" boolean NOT NULL DEFAULT true`);
        await queryRunner.query(`ALTER TABLE "users" ADD "auditReminders" boolean NOT NULL DEFAULT true`);
        await queryRunner.query(`ALTER TABLE "users" ADD "ncrAlerts" boolean NOT NULL DEFAULT true`);
        await queryRunner.query(`ALTER TABLE "users" ADD "capaUpdates" boolean NOT NULL DEFAULT true`);
        await queryRunner.query(`ALTER TABLE "users" ADD "documentApprovals" boolean NOT NULL DEFAULT true`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "documentApprovals"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "capaUpdates"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "ncrAlerts"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "auditReminders"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "whatsappNotifications"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "smsNotifications"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "emailNotifications"`);
    }
}
