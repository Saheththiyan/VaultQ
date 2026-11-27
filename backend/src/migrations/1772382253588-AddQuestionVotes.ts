import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddQuestionVotes1772382253588 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "questions" ADD COLUMN IF NOT EXISTS "vote_count" integer NOT NULL DEFAULT 0`);
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "question_votes" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "question_id" uuid NOT NULL REFERENCES "questions"("id") ON DELETE CASCADE,
                "voter_id" uuid NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_question_votes" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_question_votes_q_voter" ON "question_votes" ("question_id", "voter_id")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS "question_votes"`);
        await queryRunner.query(`ALTER TABLE "questions" DROP COLUMN IF EXISTS "vote_count"`);
    }
}
