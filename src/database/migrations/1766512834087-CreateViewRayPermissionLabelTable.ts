import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateViewRayPermissionLabelTable1766512834087
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const enumExists = await queryRunner.query(
      `SELECT EXISTS (
        SELECT 1 FROM pg_type WHERE typname = 'label_status_enum'
      )`,
    );
    if (!enumExists[0].exists) {
      await queryRunner.query(
        `CREATE TYPE "public"."label_status_enum" AS ENUM('ACTIVE', 'INACTIVE')`,
      );
    }

    await queryRunner.query(`
      CREATE TABLE "view_ray_permission_label" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "label_name" varchar NOT NULL,
        "label_description" TEXT,
        "label_parent_id" uuid,
        "created_by" uuid NOT NULL,
        "label_status" "public"."label_status_enum" NOT NULL DEFAULT 'ACTIVE',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "deletedAt" TIMESTAMP,
        CONSTRAINT "PK_view_ray_permission_label_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_view_ray_permission_label_parent_id" FOREIGN KEY ("label_parent_id") REFERENCES "view_ray_permission_label"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_view_ray_permission_label_created_by" FOREIGN KEY ("created_by") REFERENCES "user"("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "view_ray_permission_label"`);
  }
}
