"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const upload_1 = require("../middleware/upload");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Create project
router.post('/', auth_1.authenticate, upload_1.upload.single('cover'), async (req, res) => {
    try {
        const { title, description, budget, deadline, totalSteps, coverUrl } = req.body;
        const cover = req.file ? `/uploads/${req.file.filename}` : (coverUrl || undefined);
        const project = await prisma.tuningProject.create({
            data: {
                userId: req.userId,
                title,
                description,
                cover,
                budget: budget ? parseFloat(budget) : undefined,
                deadline,
                totalSteps: totalSteps ? parseInt(totalSteps) : 1,
            },
            include: {
                user: { select: { id: true, username: true, displayName: true, avatar: true } },
                _count: { select: { posts: true } },
            },
        });
        res.status(201).json(project);
    }
    catch (error) {
        console.error('Create project error:', error);
        res.status(500).json({ error: 'Ошибка при создании проекта' });
    }
});
// Get all projects
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        const projects = await prisma.tuningProject.findMany({
            include: {
                user: { select: { id: true, username: true, displayName: true, avatar: true } },
                _count: { select: { posts: true } },
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: limit,
        });
        res.json({ projects, page, hasMore: projects.length === limit });
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
// Get single project
router.get('/:id', auth_1.optionalAuth, async (req, res) => {
    try {
        const project = await prisma.tuningProject.findUnique({
            where: { id: req.params.id },
            include: {
                user: { select: { id: true, username: true, displayName: true, avatar: true } },
                posts: {
                    include: {
                        images: { orderBy: { order: 'asc' } },
                        _count: { select: { likes: true, comments: true } },
                    },
                    orderBy: { createdAt: 'asc' },
                },
            },
        });
        if (!project) {
            res.status(404).json({ error: 'Проект не найден' });
            return;
        }
        res.json(project);
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
// Update project
router.put('/:id', auth_1.authenticate, async (req, res) => {
    try {
        const project = await prisma.tuningProject.findUnique({ where: { id: req.params.id } });
        if (!project || project.userId !== req.userId) {
            res.status(403).json({ error: 'Нет доступа' });
            return;
        }
        const { title, description, budget, deadline, totalSteps, doneSteps, status } = req.body;
        const updated = await prisma.tuningProject.update({
            where: { id: req.params.id },
            data: {
                title, description,
                budget: budget ? parseFloat(budget) : undefined,
                deadline, totalSteps, doneSteps, status,
            },
        });
        res.json(updated);
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка при обновлении' });
    }
});
// Get user projects
router.get('/user/:userId', async (req, res) => {
    try {
        const projects = await prisma.tuningProject.findMany({
            where: { userId: req.params.userId },
            include: {
                user: { select: { id: true, username: true, displayName: true, avatar: true } },
                _count: { select: { posts: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json(projects);
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
exports.default = router;
//# sourceMappingURL=projects.js.map