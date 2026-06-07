"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Get conversations
router.get('/conversations', auth_1.authenticate, async (req, res) => {
    try {
        const conversations = await prisma.conversation.findMany({
            where: {
                OR: [{ user1Id: req.userId }, { user2Id: req.userId }],
            },
            include: {
                user1: { select: { id: true, username: true, displayName: true, avatar: true } },
                user2: { select: { id: true, username: true, displayName: true, avatar: true } },
                messages: { orderBy: { createdAt: 'desc' }, take: 1 },
            },
            orderBy: { updatedAt: 'desc' },
        });
        const result = conversations.map((conv) => {
            const otherUser = conv.user1Id === req.userId ? conv.user2 : conv.user1;
            const lastMsg = conv.messages[0] || null;
            return {
                id: conv.id,
                otherUser,
                lastMessage: lastMsg,
                updatedAt: conv.updatedAt,
            };
        });
        res.json(result);
    }
    catch (error) {
        console.error('Get conversations error:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
// Get or create conversation with user
router.post('/conversations/:userId', auth_1.authenticate, async (req, res) => {
    try {
        const otherId = req.params.userId;
        if (otherId === req.userId) {
            res.status(400).json({ error: 'Нельзя создать чат с собой' });
            return;
        }
        // Check if conversation exists
        let conversation = await prisma.conversation.findFirst({
            where: {
                OR: [
                    { user1Id: req.userId, user2Id: otherId },
                    { user1Id: otherId, user2Id: req.userId },
                ],
            },
        });
        if (!conversation) {
            conversation = await prisma.conversation.create({
                data: { user1Id: req.userId, user2Id: otherId },
            });
        }
        res.json(conversation);
    }
    catch (error) {
        console.error('Create conversation error:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
// Get messages in conversation
router.get('/messages/:conversationId', auth_1.authenticate, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;
        const messages = await prisma.message.findMany({
            where: { conversationId: req.params.conversationId },
            include: {
                sender: { select: { id: true, username: true, displayName: true, avatar: true } },
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: limit,
        });
        // Mark messages as read
        await prisma.message.updateMany({
            where: {
                conversationId: req.params.conversationId,
                receiverId: req.userId,
                isRead: false,
            },
            data: { isRead: true },
        });
        res.json(messages.reverse());
    }
    catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
// Send message
router.post('/messages/:conversationId', auth_1.authenticate, async (req, res) => {
    try {
        const { content, type } = req.body;
        if (!content) {
            res.status(400).json({ error: 'Сообщение не может быть пустым' });
            return;
        }
        const conversation = await prisma.conversation.findUnique({
            where: { id: req.params.conversationId },
        });
        if (!conversation) {
            res.status(404).json({ error: 'Чат не найден' });
            return;
        }
        const receiverId = conversation.user1Id === req.userId
            ? conversation.user2Id
            : conversation.user1Id;
        const message = await prisma.message.create({
            data: {
                conversationId: conversation.id,
                senderId: req.userId,
                receiverId,
                content,
                type: type || 'text',
            },
            include: {
                sender: { select: { id: true, username: true, displayName: true, avatar: true } },
            },
        });
        // Update conversation last message
        await prisma.conversation.update({
            where: { id: conversation.id },
            data: { lastMessage: content },
        });
        res.status(201).json(message);
    }
    catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({ error: 'Ошибка при отправке' });
    }
});
// Get unread count
router.get('/unread', auth_1.authenticate, async (req, res) => {
    try {
        const count = await prisma.message.count({
            where: { receiverId: req.userId, isRead: false },
        });
        res.json({ count });
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
exports.default = router;
//# sourceMappingURL=chat.js.map