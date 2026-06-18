import { MigrationInterface, QueryRunner } from "typeorm";

export class AddLoginAttemptsToUsers1718110000000 implements MigrationInterface {
    name = 'AddLoginAttemptsToUsers1718110000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "loginAttempts" integer NOT NULL DEFAULT 0`);
        await queryRunner.query(`ALTER TABLE "users" ADD "lockedUntil" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "lockedUntil"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "loginAttempts"`);
    }
}
