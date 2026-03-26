import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUserDepartmentTable1766512834087
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "view_ray_user_department" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "department_id" uuid NOT NULL,
        CONSTRAINT "PK_view_ray_user_department_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_view_ray_user_department_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_view_ray_user_department_department_id" FOREIGN KEY ("department_id") REFERENCES "departmets"("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "view_ray_user_department"`);
  }
}
