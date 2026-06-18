import { MigrationInterface, QueryRunner } from "typeorm";

export class AddSystemSettings1718100000000 implements MigrationInterface {
    name = 'AddSystemSettings1718100000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "system_settings" (
                "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                "key" character varying NOT NULL,
                "value" text NOT NULL,
                "type" character varying NOT NULL DEFAULT 'string',
                "description" character varying,
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_system_settings_key" UNIQUE ("key"),
                CONSTRAINT "PK_system_settings" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            INSERT INTO "system_settings" ("id", "key", "value", "type") VALUES
            (gen_random_uuid(), 'data_retention_days', '365', 'number'),
            (gen_random_uuid(), 'audit_log_retention_days', '730', 'number'),
            (gen_random_uuid(), 'session_timeout_minutes', '60', 'number'),
            (gen_random_uuid(), 'max_login_attempts', '5', 'number')
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "system_settings"`);
    }
}
