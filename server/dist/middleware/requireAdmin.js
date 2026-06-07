"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAdmin = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const requireAdmin = async (req, res, next) => {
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
    }
    catch {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};
exports.requireAdmin = requireAdmin;
//# sourceMappingURL=requireAdmin.js.map