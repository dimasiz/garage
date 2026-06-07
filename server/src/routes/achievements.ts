import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get all achievements
router.get('/', async (_req, res: Response) => {
  try {
    const achievements = await prisma.achievement.findMany({
      orderBy: { threshold: 'asc' },
    });
    res.json(achievements);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Get user achievements
router.get('/user/:userId', async (req, res: Response) => {
  try {
    const userAchievements = await prisma.userAchievement.findMany({
      where: { userId: req.params.userId },
      include: { achievement: true },
      orderBy: { unlockedAt: 'desc' },
    });
    res.json(userAchievements);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Check and unlock achievements for current user
router.post('/check', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;

    // Count user stats
    const [postsCount, likesReceived, followersCount] = await Promise.all([
      prisma.post.count({ where: { userId } }),
      prisma.like.count({ where: { post: { userId } } }),
      prisma.follow.count({ where: { followingId: userId } }),
    ]);

    const stats: Record<string, number> = {
      posts_count: postsCount,
      likes_received: likesReceived,
      followers_count: followersCount,
    };

    // Get all achievements
    const achievements = await prisma.achievement.findMany();

    // Get user's existing achievements
    const existing = await prisma.userAchievement.findMany({
      where: { userId },
      select: { achievementId: true },
    });
    const existingSet = new Set(existing.map((e) => e.achievementId));

    const unlocked: any[] = [];

    for (const ach of achievements) {
      if (existingSet.has(ach.id)) continue;

      const codePrefix = ach.code.split('_').slice(0, -1).join('_');
      const statKey = `${codePrefix}_count` in stats ? `${codePrefix}_count` : ach.code.includes('post') ? 'posts_count' : ach.code.includes('like') ? 'likes_received' : 'followers_count';

      if (stats[statKey] >= ach.threshold) {
        await prisma.userAchievement.create({
          data: { userId, achievementId: ach.id },
        });
        unlocked.push(ach);
      }
    }

    res.json({ unlocked, stats });
  } catch (error) {
    console.error('Check achievements error:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

export default router;
