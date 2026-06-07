"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const requireAdmin_1 = require("../middleware/requireAdmin");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// All available models and their Prisma delegates
const modelMap = {
    user: prisma.user,
    car: prisma.car,
    post: prisma.post,
    postImage: prisma.postImage,
    comment: prisma.comment,
    like: prisma.like,
    save: prisma.save,
    repost: prisma.repost,
    follow: prisma.follow,
    conversation: prisma.conversation,
    message: prisma.message,
    tuningProject: prisma.tuningProject,
    marketListing: prisma.marketListing,
    event: prisma.event,
    eventParticipant: prisma.eventParticipant,
    achievement: prisma.achievement,
    userAchievement: prisma.userAchievement,
    notification: prisma.notification,
};
// Model display names (Russian)
const modelNames = {
    user: 'Пользователи',
    car: 'Автомобили',
    post: 'Посты',
    postImage: 'Изображения постов',
    comment: 'Комментарии',
    like: 'Лайки',
    save: 'Сохранения',
    repost: 'Репосты',
    follow: 'Подписки',
    conversation: 'Диалоги',
    message: 'Сообщения',
    tuningProject: 'Проекты тюнинга',
    marketListing: 'Объявления',
    event: 'Мероприятия',
    eventParticipant: 'Участники мероприятий',
    achievement: 'Достижения',
    userAchievement: 'Достижения юзеров',
    notification: 'Уведомления',
};
// Helper: get model delegate
function getModel(name) {
    return modelMap[name] || null;
}
router.use(auth_1.authenticate, requireAdmin_1.requireAdmin);
// GET /api/admin/models — list all models
router.get('/models', (_req, res) => {
    const models = Object.keys(modelMap).map((key) => ({
        key,
        name: modelNames[key] || key,
    }));
    res.json(models);
});
// GET /api/admin/:model — list records with pagination
router.get('/:model', async (req, res) => {
    try {
        const model = getModel(req.params.model);
        if (!model) {
            res.status(404).json({ error: 'Модель не найдена' });
            return;
        }
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;
        const search = req.query.search || '';
        // Build where clause for search
        let where = undefined;
        if (search) {
            // Get a sample record to determine string fields
            const sample = await model.findFirst();
            if (sample) {
                const stringFields = Object.keys(sample).filter((k) => typeof sample[k] === 'string' && k !== 'password');
                if (stringFields.length > 0) {
                    where = {
                        OR: stringFields.map((field) => ({
                            [field]: { contains: search },
                        })),
                    };
                }
            }
        }
        const [records, total] = await Promise.all([
            model.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }).catch(() => model.findMany({ where, skip, take: limit })),
            model.count({ where }).catch(() => model.count()),
        ]);
        res.json({ records, total, page, limit, pages: Math.ceil(total / limit) });
    }
    catch (err) {
        console.error('Admin GET error:', err);
        res.status(500).json({ error: err.message });
    }
});
// GET /api/admin/:model/:id — get single record
router.get('/:model/:id', async (req, res) => {
    try {
        const model = getModel(req.params.model);
        if (!model) {
            res.status(404).json({ error: 'Модель не найдена' });
            return;
        }
        const record = await model.findUnique({ where: { id: req.params.id } });
        if (!record) {
            res.status(404).json({ error: 'Запись не найдена' });
            return;
        }
        res.json(record);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// POST /api/admin/:model — create record
router.post('/:model', async (req, res) => {
    try {
        const model = getModel(req.params.model);
        if (!model) {
            res.status(404).json({ error: 'Модель не найдена' });
            return;
        }
        // Clean up data — convert numeric strings, handle booleans, dates
        const data = cleanData(req.body);
        const record = await model.create({ data });
        res.status(201).json(record);
    }
    catch (err) {
        console.error('Admin POST error:', err);
        res.status(500).json({ error: err.message });
    }
});
// PUT /api/admin/:model/:id — update record
router.put('/:model/:id', async (req, res) => {
    try {
        const model = getModel(req.params.model);
        if (!model) {
            res.status(404).json({ error: 'Модель не найдена' });
            return;
        }
        const data = cleanData(req.body);
        // Remove id and auto-generated fields from update data
        delete data.id;
        delete data.createdAt;
        delete data.updatedAt;
        const record = await model.update({
            where: { id: req.params.id },
            data,
        });
        res.json(record);
    }
    catch (err) {
        console.error('Admin PUT error:', err);
        res.status(500).json({ error: err.message });
    }
});
// DELETE /api/admin/:model/:id — delete record
router.delete('/:model/:id', async (req, res) => {
    try {
        const model = getModel(req.params.model);
        if (!model) {
            res.status(404).json({ error: 'Модель не найдена' });
            return;
        }
        await model.delete({ where: { id: req.params.id } });
        res.json({ success: true });
    }
    catch (err) {
        console.error('Admin DELETE error:', err);
        res.status(500).json({ error: err.message });
    }
});
// Helper: smart data type conversion
function cleanData(raw) {
    const data = {};
    for (const [key, value] of Object.entries(raw)) {
        if (value === '' || value === null || value === undefined) {
            data[key] = null;
            continue;
        }
        // Boolean strings
        if (value === 'true') {
            data[key] = true;
            continue;
        }
        if (value === 'false') {
            data[key] = false;
            continue;
        }
        // Integer fields
        if (['year', 'horsepower', 'totalSteps', 'doneSteps', 'maxPeople', 'order', 'views', 'threshold'].includes(key)) {
            const n = parseInt(value);
            data[key] = isNaN(n) ? null : n;
            continue;
        }
        // Float fields
        if (['price', 'budget', 'latitude', 'longitude'].includes(key)) {
            const f = parseFloat(value);
            data[key] = isNaN(f) ? null : f;
            continue;
        }
        // Date fields
        if (key === 'date' || key === 'unlockedAt') {
            data[key] = new Date(value);
            continue;
        }
        // Boolean fields
        if (['isVerified', 'isPrivate', 'isMarket', 'isSold', 'isRead', 'isPrimary'].includes(key)) {
            data[key] = value === true || value === 'true';
            continue;
        }
        data[key] = value;
    }
    return data;
}
exports.default = router;
//# sourceMappingURL=admin.js.map