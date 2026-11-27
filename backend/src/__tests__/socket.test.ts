jest.mock('../config/database', () => ({ AppDataSource: { getRepository: jest.fn() } }));
jest.mock('../repositories/index', () => ({ EventRepository: { findOne: jest.fn() } }));

import jwt from 'jsonwebtoken';
import { EventRepository } from '../repositories/index';
import { canJoinAdminRoom } from '../sockets/socketService';

process.env.JWT_SECRET = 'test-secret';
const EVENT = '11111111-1111-4111-8111-111111111111';
const cookie = (adminId: string, secret = 'test-secret') => `other=1; admin_token=${jwt.sign({ adminId }, secret)}`;

describe('canJoinAdminRoom', () => {
    beforeEach(() => jest.clearAllMocks());

    it('lets the owning admin join', async () => {
        (EventRepository.findOne as jest.Mock).mockResolvedValue({ id: EVENT });
        await expect(canJoinAdminRoom(cookie('a1'), EVENT)).resolves.toBe(true);
        expect(EventRepository.findOne).toHaveBeenCalledWith({ where: { id: EVENT, admin_id: 'a1' } });
    });

    it('rejects an admin who does not own the event', async () => {
        (EventRepository.findOne as jest.Mock).mockResolvedValue(null);
        await expect(canJoinAdminRoom(cookie('someone-else'), EVENT)).resolves.toBe(false);
    });

    it('rejects anonymous sockets, forged tokens and bad ids without touching the DB', async () => {
        await expect(canJoinAdminRoom(undefined, EVENT)).resolves.toBe(false);
        await expect(canJoinAdminRoom(cookie('a1', 'wrong-secret'), EVENT)).resolves.toBe(false);
        await expect(canJoinAdminRoom(cookie('a1'), 'not-a-uuid')).resolves.toBe(false);
        await expect(canJoinAdminRoom(cookie('a1'), { $ne: null })).resolves.toBe(false);
        expect(EventRepository.findOne).not.toHaveBeenCalled();
    });
});
