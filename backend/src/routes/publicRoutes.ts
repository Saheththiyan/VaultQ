import { Router } from 'express';
import { submitQuestion, getDisplayQuestions, voteQuestion } from '../controllers/questionController';
import { getEventByCode } from '../controllers/eventController';
import { questionRateLimiter, voteRateLimiter } from '../middleware/rateLimiter';
import { validate } from '../middleware/validate';
import { submitQuestionDto, voteDto } from '../dto';

const router = Router();
router.get('/:eventCode', getEventByCode);
router.post('/:eventCode/questions', questionRateLimiter, validate(submitQuestionDto), submitQuestion);
router.post('/:eventCode/questions/:id/vote', voteRateLimiter, validate(voteDto), voteQuestion);
router.get('/:eventCode/display', getDisplayQuestions);
export default router;
