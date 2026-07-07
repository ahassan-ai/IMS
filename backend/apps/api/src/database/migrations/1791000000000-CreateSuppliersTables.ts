import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSuppliersTables1791000000000 implements MigrationInterface {
  name = 'CreateSuppliersTables1791000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "suppliers" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "supplierNumber" character varying NOT NULL,
        "name" character varying NOT NULL,
        "nameAr" character varying,
        "contactPerson" character varying,
        "email" character varying,
        "phone" character varying,
        "address" text,
        "category" character varying,
        "approvedById" uuid,
        "approvalDate" date,
        "status" character varying NOT NULL DEFAULT 'pending',
        "lastScore" integer,
        "lastEvaluationDate" date,
        "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_suppliers" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_suppliers_supplierNumber" UNIQUE ("supplierNumber")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "supplier_evaluations" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "supplierId" uuid NOT NULL,
        "evaluationDate" date NOT NULL,
        "evaluatorId" uuid,
        "criteriaScores" jsonb,
        "totalScore" integer NOT NULL,
        "comments" text,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_supplier_evaluations" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_supplier_evaluations_supplier" ON "supplier_evaluations" ("supplierId")`);
    await queryRunner.query(`CREATE INDEX "IDX_suppliers_status" ON "suppliers" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_suppliers_category" ON "suppliers" ("category")`);

    await queryRunner.query(`
      ALTER TABLE "supplier_evaluations"
      ADD CONSTRAINT "FK_supplier_evaluations_supplier"
      FOREIGN KEY ("supplierId") REFERENCES "suppliers"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "supplier_evaluations"
      ADD CONSTRAINT "FK_supplier_evaluations_evaluator"
      FOREIGN KEY ("evaluatorId") REFERENCES "users"("id") ON DELETE SET NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "supplier_evaluations" DROP CONSTRAINT "FK_supplier_evaluations_evaluator"`);
    await queryRunner.query(`ALTER TABLE "supplier_evaluations" DROP CONSTRAINT "FK_supplier_evaluations_supplier"`);
    await queryRunner.query(`DROP INDEX "IDX_suppliers_category"`);
    await queryRunner.query(`DROP INDEX "IDX_suppliers_status"`);
    await queryRunner.query(`DROP INDEX "IDX_supplier_evaluations_supplier"`);
    await queryRunner.query(`DROP TABLE "supplier_evaluations"`);
    await queryRunner.query(`DROP TABLE "suppliers"`);
  }
}
