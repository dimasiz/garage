"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const upload_1 = require("../middleware/upload");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Create event
router.post('/', auth_1.authenticate, upload_1.upload.single('cover'), async (req, res) => {
    try {
        const { title, description, location, latitude, longitude, date, maxPeople } = req.body;
        const cover = req.file ? `/uploads/${req.file.filename}` : undefined;
        const event = await prisma.event.create({
            data: {
                userId: req.userId,
                title,
                description,
                cover,
                location,
                latitude: latitude ? parseFloat(latitude) : undefined,
                longitude: longitude ? parseFloat(longitude) : undefined,
                date: new Date(date),
                maxPeople: maxPeople ? parseInt(maxPeople) : undefined,
            },
            include: {
                user: { select: { id: true, username: true, displayName: true, avatar: true } },
                _count: { select: { participants: true } },
            },
        });
        res.status(201).json(event);
    }
    catch (error) {
        console.error('Create event error:', error);
        res.status(500).json({ error: 'Ошибка при создании мероприятия' });
    }
});
// Get events
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        const events = await prisma.event.findMany({
            where: { date: { gte: new Date() } },
            include: {
                user: { select: { id: true, username: true, displayName: true, avatar: true } },
                _count: { select: { participants: true } },
            },
            orderBy: { date: 'asc' },
            skip,
            take: limit,
        });
        res.json({ events, page, hasMore: events.length === limit });
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
// Get single event
router.get('/:id', auth_1.optionalAuth, async (req, res) => {
    try {
        const event = await prisma.event.findUnique({
            where: { id: req.params.id },
            include: {
                user: { select: { id: true, username: true, displayName: true, avatar: true } },
                participants: {
                    include: {
                        user: { select: { id: true, username: true, displayName: true, avatar: true } },
                    },
                },
                _count: { select: { participants: true } },
            },
        });
        if (!event) {
            res.status(404).json({ error: 'Мероприятие не найдено' });
            return;
        }
        let isJoined = false;
        if (req.userId) {
            const part = await prisma.eventParticipant.findUnique({
                where: { eventId_userId: { eventId: event.id, userId: req.userId } },
            });
            isJoined = !!part;
        }
        res.json({ ...event, isJoined });
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
// Join / Leave event
router.post('/:id/join', auth_1.authenticate, async (req, res) => {
    try {
        const existing = await prisma.eventParticipant.findUnique({
            where: { eventId_userId: { eventId: req.params.id, userId: req.userId } },
        });
        if (existing) {
            await prisma.eventParticipant.delete({ where: { id: existing.id } });
            res.json({ joined: false });
        }
        else {
            await prisma.eventParticipant.create({
                data: { eventId: req.params.id, userId: req.userId },
            });
            res.json({ joined: true });
        }
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка' });
    }
});
exports.default = router;
//# sourceMappingURL=events.js.map