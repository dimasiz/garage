"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Add comment
router.post('/:postId', auth_1.authenticate, async (req, res) => {
    try {
        const { content, parentId } = req.body;
        if (!content) {
            res.status(400).json({ error: 'Комментарий не может быть пустым' });
            return;
        }
        const comment = await prisma.comment.create({
            data: {
                postId: req.params.postId,
                userId: req.userId,
                content,
                parentId: parentId || undefined,
            },
            include: {
                user: { select: { id: true, username: true, displayName: true, avatar: true } },
                replies: {
                    include: {
                        user: { select: { id: true, username: true, displayName: true, avatar: true } },
                    },
                },
            },
        });
        // Notify post owner
        const post = await prisma.post.findUnique({ where: { id: req.params.postId }, select: { userId: true } });
        if (post && post.userId !== req.userId) {
            await prisma.notification.create({
                data: {
                    receiverId: post.userId,
                    senderId: req.userId,
                    type: 'comment',
                    entityId: req.params.postId,
                    content: `прокомментировал ваш пост: "${content.substring(0, 50)}"`,
                },
            });
        }
        res.status(201).json(comment);
    }
    catch (error) {
        console.error('Add comment error:', error);
        res.status(500).json({ error: 'Ошибка при добавлении комментария' });
    }
});
// Get comments for post
router.get('/:postId', async (req, res) => {
    try {
        const comments = await prisma.comment.findMany({
            where: { postId: req.params.postId, parentId: null },
            include: {
                user: { select: { id: true, username: true, displayName: true, avatar: true } },
                replies: {
                    include: {
                        user: { select: { id: true, username: true, displayName: true, avatar: true } },
                    },
                    orderBy: { createdAt: 'asc' },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json(comments);
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
// Delete comment
router.delete('/:id', auth_1.authenticate, async (req, res) => {
    try {
        const comment = await prisma.comment.findUnique({ where: { id: req.params.id } });
        if (!comment) {
            res.status(404).json({ error: 'Комментарий не найден' });
            return;
        }
        if (comment.userId !== req.userId) {
            res.status(403).json({ error: 'Нет доступа' });
            return;
        }
        await prisma.comment.delete({ where: { id: req.params.id } });
        res.json({ deleted: true });
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка при удалении' });
    }
});
exports.default = router;
//# sourceMappingURL=comments.js.map