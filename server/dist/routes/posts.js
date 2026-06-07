"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const upload_1 = require("../middleware/upload");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Create post
router.post('/', auth_1.authenticate, upload_1.upload.fields([
    { name: 'images', maxCount: 10 },
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
]), async (req, res) => {
    try {
        const { content, type, videoUrl, thumbnail, location, make, carModel, year, engineType, horsepower, tuningType, carId, projectId, } = req.body;
        const files = req.files || {};
        const uploadedVideo = files.video?.[0];
        const uploadedThumb = files.thumbnail?.[0];
        const resolvedVideoUrl = uploadedVideo ? `/uploads/${uploadedVideo.filename}` : videoUrl;
        const resolvedThumb = uploadedThumb ? `/uploads/${uploadedThumb.filename}` : thumbnail;
        const post = await prisma.post.create({
            data: {
                userId: req.userId,
                content,
                type: resolvedVideoUrl ? 'video' : (type || 'photo'),
                videoUrl: resolvedVideoUrl,
                thumbnail: resolvedThumb,
                location,
                make,
                carModel,
                year: year ? parseInt(year) : undefined,
                engineType,
                horsepower: horsepower ? parseInt(horsepower) : undefined,
                tuningType,
                carId: carId || undefined,
                projectId: projectId || undefined,
            },
        });
        // Handle uploaded images
        const imageFiles = files.images || [];
        if (imageFiles.length > 0) {
            const imageData = imageFiles.map((file, index) => ({
                postId: post.id,
                url: `/uploads/${file.filename}`,
                order: index,
            }));
            await prisma.postImage.createMany({ data: imageData });
        }
        const fullPost = await prisma.post.findUnique({
            where: { id: post.id },
            include: {
                user: { select: { id: true, username: true, displayName: true, avatar: true } },
                images: { orderBy: { order: 'asc' } },
                _count: { select: { likes: true, comments: true, reposts: true } },
            },
        });
        res.status(201).json(fullPost);
    }
    catch (error) {
        console.error('Create post error:', error);
        res.status(500).json({ error: 'Ошибка при создании поста' });
    }
});
// Get feed (posts from followed users + recommendations)
router.get('/feed', auth_1.authenticate, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        const sort = req.query.sort || 'latest';
        // Get followed user IDs
        const follows = await prisma.follow.findMany({
            where: { followerId: req.userId },
            select: { followingId: true },
        });
        const followedIds = follows.map((f) => f.followingId);
        followedIds.push(req.userId); // Include own posts
        const orderBy = sort === 'popular'
            ? { likes: { _count: 'desc' } }
            : { createdAt: 'desc' };
        const posts = await prisma.post.findMany({
            where: { userId: { in: followedIds } },
            include: {
                user: { select: { id: true, username: true, displayName: true, avatar: true, isVerified: true } },
                images: { orderBy: { order: 'asc' } },
                _count: { select: { likes: true, comments: true, reposts: true, saves: true } },
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: limit,
        });
        // Check which posts user liked/saved
        const postIds = posts.map((p) => p.id);
        const userLikes = await prisma.like.findMany({
            where: { userId: req.userId, postId: { in: postIds } },
            select: { postId: true },
        });
        const userSaves = await prisma.save.findMany({
            where: { userId: req.userId, postId: { in: postIds } },
            select: { postId: true },
        });
        const likedSet = new Set(userLikes.map((l) => l.postId));
        const savedSet = new Set(userSaves.map((s) => s.postId));
        const enriched = posts.map((p) => ({
            ...p,
            isLiked: likedSet.has(p.id),
            isSaved: savedSet.has(p.id),
        }));
        res.json({ posts: enriched, page, hasMore: posts.length === limit });
    }
    catch (error) {
        console.error('Get feed error:', error);
        res.status(500).json({ error: 'Ошибка при загрузке ленты' });
    }
});
// Get explore / all posts
router.get('/explore', auth_1.optionalAuth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        const posts = await prisma.post.findMany({
            include: {
                user: { select: { id: true, username: true, displayName: true, avatar: true, isVerified: true } },
                images: { orderBy: { order: 'asc' } },
                _count: { select: { likes: true, comments: true, reposts: true, saves: true } },
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: limit,
        });
        let enriched = posts;
        if (req.userId) {
            const postIds = posts.map((p) => p.id);
            const userLikes = await prisma.like.findMany({
                where: { userId: req.userId, postId: { in: postIds } },
                select: { postId: true },
            });
            const userSaves = await prisma.save.findMany({
                where: { userId: req.userId, postId: { in: postIds } },
                select: { postId: true },
            });
            const likedSet = new Set(userLikes.map((l) => l.postId));
            const savedSet = new Set(userSaves.map((s) => s.postId));
            enriched = posts.map((p) => ({
                ...p,
                isLiked: likedSet.has(p.id),
                isSaved: savedSet.has(p.id),
            }));
        }
        res.json({ posts: enriched, page, hasMore: posts.length === limit });
    }
    catch (error) {
        console.error('Get explore error:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
// Get single post
router.get('/:id', auth_1.optionalAuth, async (req, res) => {
    try {
        const post = await prisma.post.findUnique({
            where: { id: req.params.id },
            include: {
                user: { select: { id: true, username: true, displayName: true, avatar: true, isVerified: true } },
                images: { orderBy: { order: 'asc' } },
                comments: {
                    where: { parentId: null },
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
                },
                _count: { select: { likes: true, comments: true, reposts: true, saves: true } },
            },
        });
        if (!post) {
            res.status(404).json({ error: 'Пост не найден' });
            return;
        }
        // Increment views
        await prisma.post.update({ where: { id: post.id }, data: { views: { increment: 1 } } });
        let isLiked = false;
        let isSaved = false;
        if (req.userId) {
            const like = await prisma.like.findUnique({
                where: { postId_userId: { postId: post.id, userId: req.userId } },
            });
            const save = await prisma.save.findUnique({
                where: { postId_userId: { postId: post.id, userId: req.userId } },
            });
            isLiked = !!like;
            isSaved = !!save;
        }
        res.json({ ...post, isLiked, isSaved });
    }
    catch (error) {
        console.error('Get post error:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
// Get user posts
router.get('/user/:userId', auth_1.optionalAuth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        const posts = await prisma.post.findMany({
            where: { userId: req.params.userId },
            include: {
                user: { select: { id: true, username: true, displayName: true, avatar: true } },
                images: { orderBy: { order: 'asc' } },
                _count: { select: { likes: true, comments: true, reposts: true } },
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: limit,
        });
        res.json({ posts, page, hasMore: posts.length === limit });
    }
    catch (error) {
        console.error('Get user posts error:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
// Like / Unlike post
router.post('/:id/like', auth_1.authenticate, async (req, res) => {
    try {
        const existing = await prisma.like.findUnique({
            where: { postId_userId: { postId: req.params.id, userId: req.userId } },
        });
        if (existing) {
            await prisma.like.delete({ where: { id: existing.id } });
            res.json({ liked: false });
        }
        else {
            await prisma.like.create({
                data: { postId: req.params.id, userId: req.userId },
            });
            // Notify post owner
            const post = await prisma.post.findUnique({ where: { id: req.params.id }, select: { userId: true } });
            if (post && post.userId !== req.userId) {
                await prisma.notification.create({
                    data: {
                        receiverId: post.userId,
                        senderId: req.userId,
                        type: 'like',
                        entityId: req.params.id,
                        content: 'поставил лайк вашему посту',
                    },
                });
            }
            res.json({ liked: true });
        }
    }
    catch (error) {
        console.error('Like error:', error);
        res.status(500).json({ error: 'Ошибка' });
    }
});
// Save / Unsave post
router.post('/:id/save', auth_1.authenticate, async (req, res) => {
    try {
        const existing = await prisma.save.findUnique({
            where: { postId_userId: { postId: req.params.id, userId: req.userId } },
        });
        if (existing) {
            await prisma.save.delete({ where: { id: existing.id } });
            res.json({ saved: false });
        }
        else {
            await prisma.save.create({
                data: { postId: req.params.id, userId: req.userId },
            });
            res.json({ saved: true });
        }
    }
    catch (error) {
        console.error('Save error:', error);
        res.status(500).json({ error: 'Ошибка' });
    }
});
// Repost
router.post('/:id/repost', auth_1.authenticate, async (req, res) => {
    try {
        const { comment } = req.body;
        const existing = await prisma.repost.findUnique({
            where: { postId_userId: { postId: req.params.id, userId: req.userId } },
        });
        if (existing) {
            await prisma.repost.delete({ where: { id: existing.id } });
            res.json({ reposted: false });
        }
        else {
            await prisma.repost.create({
                data: { postId: req.params.id, userId: req.userId, comment },
            });
            const post = await prisma.post.findUnique({ where: { id: req.params.id }, select: { userId: true } });
            if (post && post.userId !== req.userId) {
                await prisma.notification.create({
                    data: {
                        receiverId: post.userId,
                        senderId: req.userId,
                        type: 'repost',
                        entityId: req.params.id,
                        content: 'поделился вашим постом',
                    },
                });
            }
            res.json({ reposted: true });
        }
    }
    catch (error) {
        console.error('Repost error:', error);
        res.status(500).json({ error: 'Ошибка' });
    }
});
// Delete post
router.delete('/:id', auth_1.authenticate, async (req, res) => {
    try {
        const post = await prisma.post.findUnique({ where: { id: req.params.id } });
        if (!post) {
            res.status(404).json({ error: 'Пост не найден' });
            return;
        }
        if (post.userId !== req.userId) {
            res.status(403).json({ error: 'Нет доступа' });
            return;
        }
        await prisma.post.delete({ where: { id: req.params.id } });
        res.json({ deleted: true });
    }
    catch (error) {
        console.error('Delete post error:', error);
        res.status(500).json({ error: 'Ошибка при удалении' });
    }
});
// Get saved posts
router.get('/saved/me', auth_1.authenticate, async (req, res) => {
    try {
        const saves = await prisma.save.findMany({
            where: { userId: req.userId },
            include: {
                post: {
                    include: {
                        user: { select: { id: true, username: true, displayName: true, avatar: true } },
                        images: { orderBy: { order: 'asc' } },
                        _count: { select: { likes: true, comments: true, reposts: true } },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json(saves.map((s) => ({ ...s.post, isSaved: true })));
    }
    catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});
exports.default = router;
//# sourceMappingURL=posts.js.map