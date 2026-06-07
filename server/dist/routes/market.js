"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const upload_1 = require("../middleware/upload");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Create listing
router.post('/', auth_1.authenticate, upload_1.upload.array('photos', 5), async (req, res) => {
    try {
        const { title, description, price, currency, category, condition, location, make, carModel } = req.body;
        const files = req.files;
        const photos = files ? JSON.stringify(files.map((f) => `/uploads/${f.filename}`)) : undefined;
        const listing = await prisma.marketListing.create({
            data: {
                userId: req.userId,
                title,
                description,
                price: parseFloat(price),
                currency: currency || 'BYN',
                category,
                condition: condition || 'used',
                location,
                photos,
                make,
                carModel,
            },
            include: {
                user: { select: { id: true, username: true, displayName: true, avatar: true } },
            },
        });
        res.status(201).json(listing);
    }
    catch (error) {
        console.error('Create listing error:', error);
        res.status(500).json({ error: 'Ошибка при создании объявления' });
    }
});
// Get listings
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        const { category, make, minPrice, maxPrice, condition: cond } = req.query;
        const where = { isSold: false };
        if (category)
            where.category = category;
        if (make)
            where.make = { contains: make };
        if (cond)
            where.condition = cond;
        if (minPrice || maxPrice) {
            where.price = {};
            if (minPrice)
                where.price.gte = parseFloat(minPrice);
            if (maxPrice)
                where.price.lte = parseFloat(maxPrice);
        }
        const listings = await prisma.marketListing.findMany({
            where,
            include: {
                user: { select: { id: true, username: true, displayName: true, avatar: true } },
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: limit,
        });
        res.json({ listings, page, hasMore: listings.length === limit });
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
// Get single listing
router.get('/:id', async (req, res) => {
    try {
        const listing = await prisma.marketListing.findUnique({
            where: { id: req.params.id },
            include: {
                user: { select: { id: true, username: true, displayName: true, avatar: true, city: true } },
            },
        });
        if (!listing) {
            res.status(404).json({ error: 'Объявление не найдено' });
            return;
        }
        res.json(listing);
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
// Mark as sold
router.put('/:id/sold', auth_1.authenticate, async (req, res) => {
    try {
        const listing = await prisma.marketListing.findUnique({ where: { id: req.params.id } });
        if (!listing || listing.userId !== req.userId) {
            res.status(403).json({ error: 'Нет доступа' });
            return;
        }
        const updated = await prisma.marketListing.update({
            where: { id: req.params.id },
            data: { isSold: true },
        });
        res.json(updated);
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка' });
    }
});
// Delete listing
router.delete('/:id', auth_1.authenticate, async (req, res) => {
    try {
        const listing = await prisma.marketListing.findUnique({ where: { id: req.params.id } });
        if (!listing || listing.userId !== req.userId) {
            res.status(403).json({ error: 'Нет доступа' });
            return;
        }
        await prisma.marketListing.delete({ where: { id: req.params.id } });
        res.json({ deleted: true });
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка при удалении' });
    }
});
exports.default = router;
//# sourceMappingURL=market.js.map