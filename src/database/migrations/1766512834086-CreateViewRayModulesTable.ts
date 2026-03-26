import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateViewRayModulesTable1766512834086
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "view_ray_modules" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying NOT NULL,
        "slug" character varying NOT NULL,
        "isVisible" BOOLEAN DEFAULT true,
        "createdBy" uuid NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "deletedAt" TIMESTAMP NULL,
        CONSTRAINT "PK_view_ray_modules_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_view_ray_modules_createdBy" FOREIGN KEY ("createdBy") REFERENCES "user"("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('view_ray_modules');
  }
}
