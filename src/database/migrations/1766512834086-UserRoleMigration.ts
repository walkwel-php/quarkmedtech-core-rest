import { MigrationInterface, QueryRunner } from 'typeorm';

export class UserRoleMigration1766512834086 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "view_ray_role_user" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "role_id" uuid NOT NULL,
        CONSTRAINT "PK_view_ray_role_user_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_view_ray_role_user_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_view_ray_role_user_role_id" FOREIGN KEY ("role_id") REFERENCES "view_ray_role"("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "view_ray_role_user"`);
  }
}
