import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

// One row per (question, anonymous voter). voter_id is a random UUID the browser keeps in localStorage.
@Index(['question_id', 'voter_id'], { unique: true })
@Entity('question_votes')
export class QuestionVote {
    @PrimaryGeneratedColumn('uuid') id!: string;
    @Column({ type: 'uuid' }) question_id!: string;
    @Column({ type: 'uuid' }) voter_id!: string;
    @CreateDateColumn() created_at!: Date;
}
