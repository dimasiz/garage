"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Register
router.post('/register', async (req, res) => {
    try {
        const { email, username, password, displayName, birthDate } = req.body;
        if (!email || !username || !password || !displayName) {
            res.status(400).json({ error: 'Все поля обязательны' });
            return;
        }
        const existing = await prisma.user.findFirst({
            where: { OR: [{ email }, { username }] },
        });
        if (existing) {
            res.status(400).json({ error: 'Пользователь с таким email или username уже существует' });
            return;
        }
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        const user = await prisma.user.create({
            data: {
                email,
                username,
                password: hashedPassword,
                displayName,
                birthDate: birthDate ? new Date(birthDate) : undefined,
            },
            select: { id: true, email: true, username: true, displayName: true, avatar: true, birthDate: true, isAdmin: true },
        });
        const token = jsonwebtoken_1.default.sign({ userId: user.id }, process.env.JWT_SECRET || 'secret', {
            expiresIn: process.env.JWT_EXPIRES_IN || '7d',
        });
        res.status(201).json({ user, token });
    }
    catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ error: 'Ошибка при регистрации' });
    }
});
// Login
router.post('/login', async (req, res) => {
    try {
        const { login, password } = req.body;
        if (!login || !password) {
            res.status(400).json({ error: 'Все поля обязательны' });
            return;
        }
        const user = await prisma.user.findFirst({
            where: { OR: [{ email: login }, { username: login }] },
        });
        if (!user) {
            res.status(401).json({ error: 'Неверный логин или пароль' });
            return;
        }
        const valid = await bcryptjs_1.default.compare(password, user.password);
        if (!valid) {
            res.status(401).json({ error: 'Неверный логин или пароль' });
            return;
        }
        const token = jsonwebtoken_1.default.sign({ userId: user.id }, process.env.JWT_SECRET || 'secret', {
            expiresIn: process.env.JWT_EXPIRES_IN || '7d',
        });
        res.json({
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                displayName: user.displayName,
                avatar: user.avatar,
                birthDate: user.birthDate,
                isAdmin: user.isAdmin,
            },
            token,
        });
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Ошибка при входе' });
    }
});
// Get current user
router.get('/me', auth_1.authenticate, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.userId },
            select: {
                id: true,
                email: true,
                username: true,
                displayName: true,
                avatar: true,
                cover: true,
                bio: true,
                city: true,
                birthDate: true,
                isAdmin: true,
                createdAt: true,
                _count: {
                    select: { posts: true, followers: true, following: true },
                },
            },
        });
        if (!user) {
            res.status(404).json({ error: 'Пользователь не найден' });
            return;
        }
        res.json(user);
    }
    catch (error) {
        console.error('Get me error:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
exports.default = router;
//# sourceMappingURL=auth.js.map