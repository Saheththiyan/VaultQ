import { QuestionRepository, EventRepository, QuestionVoteRepository } from '../repositories/index';
import { Question, QuestionStatus } from '../entities/Question';
import { socketService } from '../sockets/socketService';

export class QuestionService {
    async submitQuestion(eventCode: string, content: string): Promise<Question> {
        const event = await EventRepository.findOne({ where: { event_code: eventCode, is_active: true } });
        if (!event) throw new Error('Event not found or inactive');
        const q = QuestionRepository.create({ event_id: event.id, content, status: QuestionStatus.PENDING, is_visible: false });
        const saved = await QuestionRepository.save(q);
        socketService.emitToAdminRoom(event.id, 'question:new', saved);
        return saved;
    }

    async getQuestionsByEvent(eventId: string, adminId: string, status?: QuestionStatus): Promise<Question[]> {
        // Verify admin owns this event
        const event = await EventRepository.findOne({ where: { id: eventId, admin_id: adminId } });
        if (!event) throw new Error('Event not found');
        const where: Record<string, unknown> = { event_id: eventId };
        if (status) where.status = status;
        return QuestionRepository.find({ where, order: { created_at: 'DESC' } });
    }

    async getDisplayQuestions(eventCode: string): Promise<Question[]> {
        const event = await EventRepository.findOne({ where: { event_code: eventCode } });
        if (!event) throw new Error('Event not found');
        return QuestionRepository.find({
            where: { event_id: event.id, status: QuestionStatus.APPROVED },
            order: { is_pinned: 'DESC', vote_count: 'DESC', created_at: 'ASC' },
        });
    }

    // Toggles the voter's vote. Idempotent per (question, voter): the unique index makes a double-click safe.
    async toggleVote(eventCode: string, questionId: string, voterId: string): Promise<{ vote_count: number; voted: boolean }> {
        if (!/^[0-9a-f-]{36}$/i.test(questionId)) throw new Error('Question not found'); // avoid a Postgres uuid cast error -> 500
        const event = await EventRepository.findOne({ where: { event_code: eventCode, is_active: true } });
        if (!event) throw new Error('Event not found or inactive');
        const q = await QuestionRepository.findOne({ where: { id: questionId, event_id: event.id, status: QuestionStatus.APPROVED } });
        if (!q) throw new Error('Question not found');

        const removed = await QuestionVoteRepository.delete({ question_id: questionId, voter_id: voterId });
        let voted: boolean;
        if (removed.affected) {
            await QuestionRepository.decrement({ id: questionId }, 'vote_count', 1);
            voted = false;
        } else {
            const ins = await QuestionVoteRepository.createQueryBuilder().insert()
                .values({ question_id: questionId, voter_id: voterId }).orIgnore().execute();
            voted = true;
            if (ins.identifiers.some(Boolean)) await QuestionRepository.increment({ id: questionId }, 'vote_count', 1);
        }
        const fresh = await QuestionRepository.findOne({ where: { id: questionId } });
        const vote_count = fresh?.vote_count ?? q.vote_count;
        socketService.emitToDisplayRoom(eventCode, 'question:voted', { id: questionId, vote_count });
        socketService.emitToAdminRoom(event.id, 'question:updated', fresh ?? q);
        return { vote_count, voted };
    }

    async approveQuestion(id: string, adminId: string): Promise<Question> {
        const q = await QuestionRepository.findOne({ where: { id }, relations: ['event'] });
        if (!q) throw new Error('Question not found');
        // Verify admin owns this event
        if (q.event.admin_id !== adminId) throw new Error('Unauthorized');
        q.status = QuestionStatus.APPROVED;
        q.is_visible = true;
        const saved = await QuestionRepository.save(q);
        socketService.emitToDisplayRoom(q.event.event_code, 'question:visible', saved);
        socketService.emitToAdminRoom(q.event_id, 'question:updated', saved);
        return saved;
    }

    async rejectQuestion(id: string, adminId: string): Promise<Question> {
        const q = await QuestionRepository.findOne({ where: { id }, relations: ['event'] });
        if (!q) throw new Error('Question not found');
        // Verify admin owns this event
        if (q.event.admin_id !== adminId) throw new Error('Unauthorized');
        const wasVisible = q.is_visible;
        q.status = QuestionStatus.REJECTED;
        q.is_visible = false;
        q.is_pinned = false;
        const saved = await QuestionRepository.save(q);
        if (wasVisible) socketService.emitToDisplayRoom(q.event.event_code, 'question:hidden', saved);
        socketService.emitToAdminRoom(q.event_id, 'question:updated', saved);
        return saved;
    }

    async markAnswered(id: string, adminId: string): Promise<Question> {
        const q = await QuestionRepository.findOne({ where: { id }, relations: ['event'] });
        if (!q) throw new Error('Question not found');
        // Verify admin owns this event
        if (q.event.admin_id !== adminId) throw new Error('Unauthorized');
        if (q.status !== QuestionStatus.APPROVED) throw new Error('Only approved questions can be marked as answered');
        q.status = QuestionStatus.ANSWERED;
        q.is_visible = false;
        q.is_pinned = false;
        const saved = await QuestionRepository.save(q);
        socketService.emitToDisplayRoom(q.event.event_code, 'question:hidden', saved);
        socketService.emitToAdminRoom(q.event_id, 'question:updated', saved);
        return saved;
    }

    async editQuestion(id: string, adminId: string, content: string): Promise<Question> {
        const q = await QuestionRepository.findOne({ where: { id }, relations: ['event'] });
        if (!q) throw new Error('Question not found');
        if (q.event.admin_id !== adminId) throw new Error('Unauthorized');
        if (q.status !== QuestionStatus.PENDING && q.status !== QuestionStatus.APPROVED)
            throw new Error('Only pending or approved questions can be edited');
        q.content = content;
        const saved = await QuestionRepository.save(q);
        socketService.emitToAdminRoom(q.event_id, 'question:updated', saved);
        if (q.is_visible) socketService.emitToDisplayRoom(q.event.event_code, 'question:visible', saved);
        return saved;
    }

    async pinQuestion(id: string, adminId: string): Promise<Question> {
        const q = await QuestionRepository.findOne({ where: { id }, relations: ['event'] });
        if (!q) throw new Error('Question not found');
        if (q.event.admin_id !== adminId) throw new Error('Unauthorized');
        if (q.status !== QuestionStatus.APPROVED) throw new Error('Only approved questions can be pinned');

        const newPinnedState = !q.is_pinned;

        if (newPinnedState) {
            // Unpin any currently pinned questions for this event
            const alreadyPinned = await QuestionRepository.find({ where: { event_id: q.event_id, is_pinned: true } });
            for (const other of alreadyPinned) {
                if (other.id !== id) {
                    other.is_pinned = false;
                    const unpinned = await QuestionRepository.save(other);
                    socketService.emitToAdminRoom(q.event_id, 'question:updated', unpinned);
                }
            }
        }

        q.is_pinned = newPinnedState;
        const saved = await QuestionRepository.save(q);
        socketService.emitToAdminRoom(q.event_id, 'question:updated', saved);
        socketService.emitToDisplayRoom(q.event.event_code, 'question:pinned', { id: newPinnedState ? id : null });
        return saved;
    }

    async deleteQuestion(id: string, adminId: string): Promise<void> {
        const q = await QuestionRepository.findOne({ where: { id }, relations: ['event'] });
        if (!q) throw new Error('Question not found');
        // Verify admin owns this event
        if (q.event.admin_id !== adminId) throw new Error('Unauthorized');
        if (q.status === QuestionStatus.APPROVED && q.is_visible) {
            socketService.emitToDisplayRoom(q.event.event_code, 'question:removed', { id });
        }
        socketService.emitToAdminRoom(q.event_id, 'question:deleted', { id });
        await QuestionRepository.delete(id);
    }
}

export const questionService = new QuestionService();
