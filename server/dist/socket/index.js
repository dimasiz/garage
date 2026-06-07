"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupSocket = setupSocket;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const onlineUsers = new Map(); // userId -> socketId
function setupSocket(io) {
    io.use((socket, next) => {
        const token = socket.handshake.auth.token;
        if (!token) {
            return next(new Error('Authentication required'));
        }
        try {
            const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || 'secret');
            socket.userId = decoded.userId;
            next();
        }
        catch {
            next(new Error('Invalid token'));
        }
    });
    io.on('connection', (socket) => {
        const userId = socket.userId;
        onlineUsers.set(userId, socket.id);
        console.log(`🟢 User connected: ${userId}`);
        // Broadcast online status
        io.emit('user:online', { userId });
        // Join personal room
        socket.join(`user:${userId}`);
        // Handle chat message
        socket.on('chat:message', (data) => {
            const receiverSocket = onlineUsers.get(data.receiverId);
            if (receiverSocket) {
                io.to(receiverSocket).emit('chat:message', {
                    conversationId: data.conversationId,
                    message: data.message,
                });
            }
        });
        // Handle typing
        socket.on('chat:typing', (data) => {
            const receiverSocket = onlineUsers.get(data.receiverId);
            if (receiverSocket) {
                io.to(receiverSocket).emit('chat:typing', {
                    conversationId: data.conversationId,
                    userId,
                });
            }
        });
        // Handle notification
        socket.on('notification', (data) => {
            io.to(`user:${data.receiverId}`).emit('notification', data.notification);
        });
        socket.on('disconnect', () => {
            onlineUsers.delete(userId);
            io.emit('user:offline', { userId });
            console.log(`🔴 User disconnected: ${userId}`);
        });
    });
}
//# sourceMappingURL=index.js.map