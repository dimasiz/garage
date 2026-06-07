import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';

const onlineUsers = new Map<string, string>(); // userId -> socketId

export function setupSocket(io: Server) {
  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as { userId: string };
      (socket as any).userId = decoded.userId;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const userId = (socket as any).userId;
    onlineUsers.set(userId, socket.id);
    console.log(`🟢 User connected: ${userId}`);

    // Broadcast online status
    io.emit('user:online', { userId });

    // Join personal room
    socket.join(`user:${userId}`);

    // Handle chat message
    socket.on('chat:message', (data: { conversationId: string; receiverId: string; message: any }) => {
      const receiverSocket = onlineUsers.get(data.receiverId);
      if (receiverSocket) {
        io.to(receiverSocket).emit('chat:message', {
          conversationId: data.conversationId,
          message: data.message,
        });
      }
    });

    // Handle typing
    socket.on('chat:typing', (data: { conversationId: string; receiverId: string }) => {
      const receiverSocket = onlineUsers.get(data.receiverId);
      if (receiverSocket) {
        io.to(receiverSocket).emit('chat:typing', {
          conversationId: data.conversationId,
          userId,
        });
      }
    });

    // Handle notification
    socket.on('notification', (data: { receiverId: string; notification: any }) => {
      io.to(`user:${data.receiverId}`).emit('notification', data.notification);
    });

    socket.on('disconnect', () => {
      onlineUsers.delete(userId);
      io.emit('user:offline', { userId });
      console.log(`🔴 User disconnected: ${userId}`);
    });
  });
}
