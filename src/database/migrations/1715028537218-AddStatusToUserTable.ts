import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddStatusToUserTable1715028537218 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if the status column already exists
    const columnExists = await queryRunner.query(
      `SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user' AND column_name = 'status'
      )`,
    );

    if (columnExists[0].exists) {
      console.log('Status column already exists, skipping migration');
      return;
    }

    const enumExists = await queryRunner.query(
      `SELECT EXISTS (
        SELECT 1 FROM pg_type WHERE typname = 'user_status_enum'
      )`,
    );
    if (!enumExists[0].exists) {
      await queryRunner.query(
        `CREATE TYPE "public"."user_status_enum" AS ENUM('ACTIVE', 'INACTIVE')`,
      );
    }

    await queryRunner.query(`
      ALTER TABLE "user"
      ADD COLUMN "status" "public"."user_status_enum" NOT NULL DEFAULT 'ACTIVE';
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "status"`);
    await queryRunner.query(`DROP TYPE "public"."user_status_enum"`);
  }
}
