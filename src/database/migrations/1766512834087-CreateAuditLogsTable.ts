import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAuditLogsTable1766512834087 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "audit_logs" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NULL,
        "action" character varying NOT NULL,
        "module_id" uuid NOT NULL,
        "module" character varying NOT NULL,
        "entity" character varying NOT NULL,
        "entity_id" character varying NOT NULL,
        "description" text NOT NULL,
        "audit_id" character varying NOT NULL,
        "ip_address" character varying NOT NULL,
        "session_id" character varying NOT NULL,
        "impact" character varying NULL,
        "meta" json DEFAULT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_audit_logs_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_audit_logs_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_audit_logs_module_id" FOREIGN KEY ("module_id") REFERENCES "view_ray_modules"("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "audit_logs"`);
  }
}
