import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateKnowledgeArticlesTable1781880000000 implements MigrationInterface {
    name = 'CreateKnowledgeArticlesTable1781880000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "knowledge_articles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "articleNumber" character varying NOT NULL, "title" character varying NOT NULL, "type" character varying NOT NULL, "content" text NOT NULL, "category" character varying, "sourceType" character varying, "sourceId" uuid, "tags" text, "status" character varying NOT NULL DEFAULT 'draft', "authorId" uuid, "departmentId" uuid, "standard" character varying, "clause" character varying, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_231e5a75ca35649580e38ac7326" UNIQUE ("articleNumber"), CONSTRAINT "PK_4dff86fc9e08f53fe1d4cfe5fb1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_8ce2e7dc1e678d164e998c15e2" ON "knowledge_articles" ("createdAt")`);
        await queryRunner.query(`CREATE INDEX "IDX_d33f82f5eb5f3cdf709ce6aeb4" ON "knowledge_articles" ("category")`);
        await queryRunner.query(`CREATE INDEX "IDX_01ec464126070b985c742f1b59" ON "knowledge_articles" ("type", "status")`);
        await queryRunner.query(`ALTER TABLE "knowledge_articles" ADD CONSTRAINT "FK_37fc251e776dec46bc67b116847" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "knowledge_articles" ADD CONSTRAINT "FK_accb425f53df4c952f07d0cc763" FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "knowledge_articles" DROP CONSTRAINT "FK_accb425f53df4c952f07d0cc763"`);
        await queryRunner.query(`ALTER TABLE "knowledge_articles" DROP CONSTRAINT "FK_37fc251e776dec46bc67b116847"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_01ec464126070b985c742f1b59"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_d33f82f5eb5f3cdf709ce6aeb4"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_8ce2e7dc1e678d164e998c15e2"`);
        await queryRunner.query(`DROP TABLE "knowledge_articles"`);
    }
}