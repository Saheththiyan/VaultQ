import { AppDataSource } from '../config/database';
import { Admin } from '../entities/Admin';
import { Event } from '../entities/Event';
import { Question } from '../entities/Question';
import { QuestionVote } from '../entities/QuestionVote';

export const AdminRepository = AppDataSource.getRepository(Admin);
export const EventRepository = AppDataSource.getRepository(Event);
export const QuestionRepository = AppDataSource.getRepository(Question);
export const QuestionVoteRepository = AppDataSource.getRepository(QuestionVote);
