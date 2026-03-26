import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateRolePermissionTable1766512834088
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "view_ray_role_permission" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "role_id" uuid NOT NULL,
        "permission_label_id" uuid NOT NULL,
        CONSTRAINT "PK_view_ray_role_permission_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_view_ray_role_permission_role_id" FOREIGN KEY ("role_id") REFERENCES "view_ray_role"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_view_ray_role_permission_permission_label_id" FOREIGN KEY ("permission_label_id") REFERENCES "view_ray_permission_label"("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "view_ray_role_permission"`);
  }
}
