import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBlockchainAnchorsTable1799000000000 implements MigrationInterface {
  name = 'CreateBlockchainAnchorsTable1799000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "blockchain_anchors" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "auditTrailId" uuid NOT NULL,
        "hash" text NOT NULL,
        "previousHash" text NOT NULL,
        "nonce" integer NOT NULL DEFAULT 0,
        "blockchainTxId" text,
        "blockchainNetwork" text,
        "blockchainBlockNumber" text,
        "blockchainBlockHash" text,
        "merkleRoot" text,
        "isAnchored" boolean NOT NULL DEFAULT false,
        "confirmations" integer NOT NULL DEFAULT 0,
        "anchoredAt" TIMESTAMP,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_blockchain_anchors" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_blockchain_anchors_auditTrailId" UNIQUE ("auditTrailId")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_blockchain_anchors_tx" ON "blockchain_anchors" ("blockchainTxId")`);
    await queryRunner.query(`CREATE INDEX "IDX_blockchain_anchors_anchored" ON "blockchain_anchors" ("anchoredAt")`);

    await queryRunner.query(`
      ALTER TABLE "blockchain_anchors"
      ADD CONSTRAINT "FK_blockchain_anchors_auditTrail"
      FOREIGN KEY ("auditTrailId") REFERENCES "audit_trails"("id") ON DELETE CASCADE
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "blockchain_anchors" DROP CONSTRAINT "FK_blockchain_anchors_auditTrail"`);
    await queryRunner.query(`DROP INDEX "IDX_blockchain_anchors_anchored"`);
    await queryRunner.query(`DROP INDEX "IDX_blockchain_anchors_tx"`);
    await queryRunner.query(`DROP TABLE "blockchain_anchors"`);
  }
}
