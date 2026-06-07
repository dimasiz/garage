"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
dotenv_1.default.config();
const auth_1 = __importDefault(require("./routes/auth"));
const users_1 = __importDefault(require("./routes/users"));
const posts_1 = __importDefault(require("./routes/posts"));
const comments_1 = __importDefault(require("./routes/comments"));
const chat_1 = __importDefault(require("./routes/chat"));
const projects_1 = __importDefault(require("./routes/projects"));
const market_1 = __importDefault(require("./routes/market"));
const events_1 = __importDefault(require("./routes/events"));
const search_1 = __importDefault(require("./routes/search"));
const achievements_1 = __importDefault(require("./routes/achievements"));
const notifications_1 = __importDefault(require("./routes/notifications"));
const admin_1 = __importDefault(require("./routes/admin"));
const socket_1 = require("./socket");
const app = (0, express_1.default)();
const server = http_1.default.createServer(app);
const io = new socket_io_1.Server(server, {
    cors: {
        origin: ['http://localhost:5173', 'http://localhost:3000'],
        methods: ['GET', 'POST'],
    },
});
exports.io = io;
// Ensure upload directory exists
const uploadDir = path_1.default.join(__dirname, '..', 'uploads');
if (!fs_1.default.existsSync(uploadDir)) {
    fs_1.default.mkdirSync(uploadDir, { recursive: true });
}
// Middleware
app.use((0, cors_1.default)({ origin: ['http://localhost:5173', 'http://localhost:3000'] }));
app.use(express_1.default.json({ limit: '50mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express_1.default.static(uploadDir));
// Routes
app.use('/api/auth', auth_1.default);
app.use('/api/users', users_1.default);
app.use('/api/posts', posts_1.default);
app.use('/api/comments', comments_1.default);
app.use('/api/chat', chat_1.default);
app.use('/api/projects', projects_1.default);
app.use('/api/market', market_1.default);
app.use('/api/events', events_1.default);
app.use('/api/search', search_1.default);
app.use('/api/achievements', achievements_1.default);
app.use('/api/notifications', notifications_1.default);
app.use('/api/admin', admin_1.default);
// Health check
app.get('/api/health', (_, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
// Socket.io
(0, socket_1.setupSocket)(io);
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
    console.log(`🚗 GarageFeed API запущен на http://localhost:${PORT}`);
});
//# sourceMappingURL=index.js.map