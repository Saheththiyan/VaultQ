import { Server as HttpServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import jwt from 'jsonwebtoken';
import { EventRepository } from '../repositories/index';

// Admin rooms carry unmoderated questions, so only the event's owner may join.
export async function canJoinAdminRoom(cookieHeader: string | undefined, eventId: unknown): Promise<boolean> {
    if (typeof eventId !== 'string' || !/^[0-9a-f-]{36}$/i.test(eventId)) return false;
    const token = cookieHeader?.match(/(?:^|;\s*)admin_token=([^;]+)/)?.[1];
    if (!token) return false;
    try {
        const { adminId } = jwt.verify(decodeURIComponent(token), process.env.JWT_SECRET || 'changeme') as { adminId: string };
        return !!(await EventRepository.findOne({ where: { id: eventId, admin_id: adminId } }));
    } catch {
        return false;
    }
}

class SocketService {
    private io: SocketServer | null = null;

    initialize(server: HttpServer): void {
        this.io = new SocketServer(server, {
            cors: { origin: process.env.FRONTEND_URL || 'http://localhost:3000', methods: ['GET', 'POST'], credentials: true },
            pingTimeout: 60000,
        });
        this.io.on('connection', (socket) => {
            socket.on('join:admin', async (eventId: unknown) => {
                if (await canJoinAdminRoom(socket.handshake.headers.cookie, eventId)) socket.join(`admin_${eventId}`);
            });
            socket.on('join:display', (eventCode: unknown) => {
                if (typeof eventCode === 'string' && eventCode.length <= 32) socket.join(`display_${eventCode}`);
            });
        });
    }

    emit(room: string, event: string, data: unknown): void {
        this.io?.to(room).emit(event, data);
    }

    emitToAdminRoom(eventId: string, event: string, data: unknown): void {
        this.emit(`admin_${eventId}`, event, data);
    }

    emitToDisplayRoom(eventCode: string, event: string, data: unknown): void {
        this.emit(`display_${eventCode}`, event, data);
    }
}

export const socketService = new SocketService();
