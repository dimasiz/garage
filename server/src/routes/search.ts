import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// Search all
router.get('/', async (req, res: Response) => {
  try {
    const q = req.query.q as string;
    const type = req.query.type as string || 'all';

    if (!q || q.length < 2) {
      res.status(400).json({ error: 'Минимум 2 символа для поиска' });
      return;
    }

    const results: any = {};

    if (type === 'all' || type === 'users') {
      results.users = await prisma.user.findMany({
        where: {
          OR: [
            { username: { contains: q } },
            { displayName: { contains: q } },
            { bio: { contains: q } },
          ],
        },
        select: {
          id: true, username: true, displayName: true, avatar: true, bio: true,
          _count: { select: { followers: true, posts: true } },
        },
        take: 20,
      });
    }

    if (type === 'all' || type === 'posts') {
      results.posts = await prisma.post.findMany({
        where: {
          OR: [
            { content: { contains: q } },
            { make: { contains: q } },
            { carModel: { contains: q } },
            { tuningType: { contains: q } },
            { location: { contains: q } },
          ],
        },
        include: {
          user: { select: { id: true, username: true, displayName: true, avatar: true } },
          images: { orderBy: { order: 'asc' }, take: 1 },
          _count: { select: { likes: true, comments: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 20,
      });
    }

    if (type === 'all' || type === 'projects') {
      results.projects = await prisma.tuningProject.findMany({
        where: {
          OR: [
            { title: { contains: q } },
            { description: { contains: q } },
          ],
        },
        include: {
          user: { select: { id: true, username: true, displayName: true, avatar: true } },
          _count: { select: { posts: true } },
        },
        take: 10,
      });
    }

    if (type === 'all' || type === 'market') {
      results.listings = await prisma.marketListing.findMany({
        where: {
          isSold: false,
          OR: [
            { title: { contains: q } },
            { description: { contains: q } },
            { make: { contains: q } },
            { carModel: { contains: q } },
          ],
        },
        include: {
          user: { select: { id: true, username: true, displayName: true, avatar: true } },
        },
        take: 10,
      });
    }

    res.json(results);
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Ошибка поиска' });
  }
});

// Filter posts
router.get('/posts', async (req, res: Response) => {
  try {
    const { make, model, tuningType, engineType, minHp, maxHp, type: contentType, location } = req.query;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (make) where.make = { contains: make as string };
    if (model) where.carModel = { contains: model as string };
    if (tuningType) where.tuningType = tuningType;
    if (engineType) where.engineType = engineType;
    if (contentType) where.type = contentType;
    if (location) where.location = { contains: location as string };
    if (minHp || maxHp) {
      where.horsepower = {};
      if (minHp) where.horsepower.gte = parseInt(minHp as string);
      if (maxHp) where.horsepower.lte = parseInt(maxHp as string);
    }

    const posts = await prisma.post.findMany({
      where,
      include: {
        user: { select: { id: true, username: true, displayName: true, avatar: true } },
        images: { orderBy: { order: 'asc' } },
        _count: { select: { likes: true, comments: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });

    res.json({ posts, page, hasMore: posts.length === limit });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

export default router;
