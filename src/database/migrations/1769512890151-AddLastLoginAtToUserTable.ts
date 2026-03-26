import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddLastLoginAtToUserTable1769512890151
  implements MigrationInterface
{
  name = 'AddLastLoginAtToUserTable1769512890151';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user" ADD COLUMN "lastLoginAt" TIMESTAMP WITHOUT TIME ZONE NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "lastLoginAt"`);
  }
}
