import { MigrationInterface, QueryRunner } from 'typeorm';

export class ViewRayRoles1766507582019 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const enumExists = await queryRunner.query(
      `SELECT EXISTS (
        SELECT 1 FROM pg_type WHERE typname = 'role_status_enum'
      )`,
    );
    if (!enumExists[0].exists) {
      await queryRunner.query(
        `CREATE TYPE "public"."role_status_enum" AS ENUM('ACTIVE', 'INACTIVE')`,
      );
    }
    await queryRunner.query(`
            CREATE TABLE "view_ray_role" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying NOT NULL,
                "description" text,
                "slug" character varying NOT NULL,
                "status" "public"."role_status_enum" NOT NULL DEFAULT 'ACTIVE',
                "authorId" uuid NOT NULL,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                "deletedAt" TIMESTAMP NULL,
                CONSTRAINT "UQ_view_ray_role_name" UNIQUE ("name"),
                CONSTRAINT "PK_view_ray_role_id" PRIMARY KEY ("id")
            )
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "view_ray_role"`);
  }
}
