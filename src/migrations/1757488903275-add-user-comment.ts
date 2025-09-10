import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserComment1757488903275 implements MigrationInterface {
  name = 'AddUserComment1757488903275';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "comment" ADD "authorId" integer NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "comment" ADD "created" TIMESTAMP NOT NULL DEFAULT '"2025-09-10T07:21:44.281Z"'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "comment" DROP COLUMN "created"`);
    await queryRunner.query(`ALTER TABLE "comment" DROP COLUMN "authorId"`);
  }
}
