"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const upload_1 = require("../middleware/upload");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Get user profile by username
router.get('/:username', auth_1.optionalAuth, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { username: req.params.username },
            select: {
                id: true,
                username: true,
                displayName: true,
                avatar: true,
                cover: true,
                bio: true,
                city: true,
                birthDate: true,
                isVerified: true,
                createdAt: true,
                cars: true,
                _count: { select: { posts: true, followers: true, following: true } },
            },
        });
        if (!user) {
            res.status(404).json({ error: 'Пользователь не найден' });
            return;
        }
        let isFollowing = false;
        if (req.userId) {
            const follow = await prisma.follow.findUnique({
                where: { followerId_followingId: { followerId: req.userId, followingId: user.id } },
            });
            isFollowing = !!follow;
        }
        res.json({ ...user, isFollowing });
    }
    catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
// Update profile
router.put('/profile', auth_1.authenticate, async (req, res) => {
    try {
        const { displayName, bio, city, birthDate } = req.body;
        const normalizedBirthDate = birthDate === undefined ? undefined : (birthDate ? new Date(birthDate) : null);
        if (birthDate && normalizedBirthDate && Number.isNaN(normalizedBirthDate.getTime())) {
            res.status(400).json({ error: 'Некорректная дата рождения' });
            return;
        }
        const user = await prisma.user.update({
            where: { id: req.userId },
            data: { displayName, bio, city, birthDate: normalizedBirthDate },
            select: {
                id: true, username: true, displayName: true,
                avatar: true, cover: true, bio: true, city: true, birthDate: true, isAdmin: true,
            },
        });
        res.json(user);
    }
    catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Ошибка при обновлении профиля' });
    }
});
// Upload avatar
router.post('/avatar', auth_1.authenticate, upload_1.upload.single('avatar'), async (req, res) => {
    try {
        if (!req.file) {
            res.status(400).json({ error: 'Файл не загружен' });
            return;
        }
        const avatarUrl = `/uploads/${req.file.filename}`;
        const user = await prisma.user.update({
            where: { id: req.userId },
            data: { avatar: avatarUrl },
            select: { id: true, avatar: true },
        });
        res.json(user);
    }
    catch (error) {
        console.error('Upload avatar error:', error);
        res.status(500).json({ error: 'Ошибка при загрузке аватара' });
    }
});
// Upload cover
router.post('/cover', auth_1.authenticate, upload_1.upload.single('cover'), async (req, res) => {
    try {
        if (!req.file) {
            res.status(400).json({ error: 'Файл не загружен' });
            return;
        }
        const coverUrl = `/uploads/${req.file.filename}`;
        const user = await prisma.user.update({
            where: { id: req.userId },
            data: { cover: coverUrl },
            select: { id: true, cover: true },
        });
        res.json(user);
    }
    catch (error) {
        console.error('Upload cover error:', error);
        res.status(500).json({ error: 'Ошибка при загрузке обложки' });
    }
});
// Follow user
router.post('/:id/follow', auth_1.authenticate, async (req, res) => {
    try {
        const { id } = req.params;
        if (id === req.userId) {
            res.status(400).json({ error: 'Нельзя подписаться на себя' });
            return;
        }
        const existing = await prisma.follow.findUnique({
            where: { followerId_followingId: { followerId: req.userId, followingId: id } },
        });
        if (existing) {
            await prisma.follow.delete({ where: { id: existing.id } });
            res.json({ following: false });
        }
        else {
            await prisma.follow.create({
                data: { followerId: req.userId, followingId: id },
            });
            // Create notification
            await prisma.notification.create({
                data: {
                    receiverId: id,
                    senderId: req.userId,
                    type: 'follow',
                    content: 'подписался на вас',
                },
            });
            res.json({ following: true });
        }
    }
    catch (error) {
        console.error('Follow error:', error);
        res.status(500).json({ error: 'Ошибка' });
    }
});
// Get user followers
router.get('/:id/followers', async (req, res) => {
    try {
        const follows = await prisma.follow.findMany({
            where: { followingId: req.params.id },
            include: {
                follower: {
                    select: { id: true, username: true, displayName: true, avatar: true, bio: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json(follows.map((f) => f.follower));
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
// Get user following
router.get('/:id/following', async (req, res) => {
    try {
        const follows = await prisma.follow.findMany({
            where: { followerId: req.params.id },
            include: {
                following: {
                    select: { id: true, username: true, displayName: true, avatar: true, bio: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json(follows.map((f) => f.following));
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
// Add car to profile
router.post('/cars', auth_1.authenticate, upload_1.upload.single('photo'), async (req, res) => {
    try {
        const { make, model, year, engineType, horsepower, description, isPrimary } = req.body;
        const photo = req.file ? `/uploads/${req.file.filename}` : undefined;
        const car = await prisma.car.create({
            data: {
                userId: req.userId,
                make,
                model,
                year: parseInt(year),
                engineType,
                horsepower: horsepower ? parseInt(horsepower) : undefined,
                description,
                photo,
                isPrimary: isPrimary === 'true',
            },
        });
        res.status(201).json(car);
    }
    catch (error) {
        console.error('Add car error:', error);
        res.status(500).json({ error: 'Ошибка при добавлении автомобиля' });
    }
});
// Get user cars
router.get('/:id/cars', async (req, res) => {
    try {
        const cars = await prisma.car.findMany({
            where: { userId: req.params.id },
            orderBy: { isPrimary: 'desc' },
        });
        res.json(cars);
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
exports.default = router;
//# sourceMappingURL=users.js.map