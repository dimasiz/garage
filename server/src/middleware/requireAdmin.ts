import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from './auth';

const prisma = new PrismaClient();

export const requireAdmin = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({ error: 'Требуется авторизация' });
    return;
  }
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { isAdmin: true },
    });
    if (!user?.isAdmin) {
      res.status(403).json({ error: 'Недостаточно прав' });
      return;
    }
    next();
  } catch {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};
