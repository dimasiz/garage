"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Get notifications
router.get('/', auth_1.authenticate, async (req, res) => {
    try {
        const notifications = await prisma.notification.findMany({
            where: { receiverId: req.userId },
            include: {
                sender: { select: { id: true, username: true, displayName: true, avatar: true } },
            },
            orderBy: { createdAt: 'desc' },
            take: 50,
        });
        res.json(notifications);
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
// Mark all as read
router.put('/read', auth_1.authenticate, async (req, res) => {
    try {
        await prisma.notification.updateMany({
            where: { receiverId: req.userId, isRead: false },
            data: { isRead: true },
        });
        res.json({ success: true });
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка' });
    }
});
// Get unread count
router.get('/unread', auth_1.authenticate, async (req, res) => {
    try {
        const count = await prisma.notification.count({
            where: { receiverId: req.userId, isRead: false },
        });
        res.json({ count });
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
exports.default = router;
//# sourceMappingURL=notifications.js.map