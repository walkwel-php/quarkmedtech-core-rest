import { MigrationInterface, QueryRunner } from 'typeorm';

export class Departmets1766512834085 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const enumExists = await queryRunner.query(
      `SELECT EXISTS (
        SELECT 1 FROM pg_type WHERE typname = 'depart_status_enum'
      )`,
    );
    if (!enumExists[0].exists) {
      await queryRunner.query(
        `CREATE TYPE "public"."depart_status_enum" AS ENUM('ACTIVE', 'INACTIVE')`,
      );
    }
    await queryRunner.query(`
            CREATE TABLE "departmets" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying NOT NULL,
                "description" text,
                "dept_id" character varying NULL,
                "module_id" character varying NULL, 
                "manager" character varying NOT NULL,
                "status" "public"."depart_status_enum" NOT NULL DEFAULT 'ACTIVE',
                "authorId" uuid NOT NULL,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                "deletedAt" TIMESTAMP NULL,
                CONSTRAINT "PK_departmets_id" PRIMARY KEY ("id"),
                CONSTRAINT "FK_departmets_authorId" FOREIGN KEY ("authorId") REFERENCES "user"("id") ON DELETE SET NULL
            )
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TYPE "public"."depart_status_enum"`);
    await queryRunner.query(`DROP TABLE "departmets"`);
  }
}
