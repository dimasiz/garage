"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Заполнение базы данных...');
    // Create achievements
    const achievements = [
        { code: 'posts_1', title: 'Первый пост', description: 'Опубликуйте первый пост', icon: '📝', threshold: 1 },
        { code: 'posts_10', title: 'Активный автор', description: 'Опубликуйте 10 постов', icon: '✍️', threshold: 10 },
        { code: 'posts_50', title: 'Блогер', description: 'Опубликуйте 50 постов', icon: '🏆', threshold: 50 },
        { code: 'likes_100', title: 'Популярный', description: 'Получите 100 лайков', icon: '❤️', threshold: 100 },
        { code: 'likes_1000', title: 'Звезда', description: 'Получите 1000 лайков', icon: '⭐', threshold: 1000 },
        { code: 'followers_10', title: 'Набирающий обороты', description: 'Наберите 10 подписчиков', icon: '👥', threshold: 10 },
        { code: 'followers_100', title: 'Лидер мнений', description: 'Наберите 100 подписчиков', icon: '🔥', threshold: 100 },
        { code: 'followers_1000', title: 'Инфлюенсер', description: 'Наберите 1000 подписчиков', icon: '👑', threshold: 1000 },
    ];
    for (const ach of achievements) {
        await prisma.achievement.upsert({
            where: { code: ach.code },
            update: {},
            create: ach,
        });
    }
    // Create demo users
    const password = await bcryptjs_1.default.hash('password123', 10);
    const adminPassword = await bcryptjs_1.default.hash('admin123', 10);
    await prisma.user.upsert({
        where: { username: 'admin' },
        update: {
            isAdmin: true,
            password: adminPassword,
        },
        create: {
            email: 'admin@garage.app',
            username: 'admin',
            password: adminPassword,
            displayName: 'Администратор',
            city: 'Москва',
            isAdmin: true,
        },
    });
    const user1 = await prisma.user.upsert({
        where: { username: 'alex_drift' },
        update: { isAdmin: true },
        create: {
            email: 'alex@garage.app',
            username: 'alex_drift',
            password,
            displayName: 'Алексей Дрифтер',
            bio: 'BMW E46 330i | Свап M54B30 | Чип Stage 2 | Drift Life 🏁',
            city: 'Москва',
            birthDate: new Date('2000-04-12'),
            isAdmin: true,
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex',
        },
    });
    const user2 = await prisma.user.upsert({
        where: { username: 'maria_turbo' },
        update: {},
        create: {
            email: 'maria@garage.app',
            username: 'maria_turbo',
            password,
            displayName: 'Мария Турбо',
            bio: 'Subaru WRX STI | 450 л.с. | Трек-дни каждые выходные 🏎',
            city: 'Санкт-Петербург',
            birthDate: new Date('2001-09-03'),
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=maria',
        },
    });
    const user3 = await prisma.user.upsert({
        where: { username: 'ivan_jdm' },
        update: {},
        create: {
            email: 'ivan@garage.app',
            username: 'ivan_jdm',
            password,
            displayName: 'Иван JDM',
            bio: 'Toyota Supra MK4 | 2JZ-GTE | 600+ л.с. | JDM is life 🇯🇵',
            city: 'Екатеринбург',
            birthDate: new Date('1999-11-21'),
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ivan',
        },
    });
    const user4 = await prisma.user.upsert({
        where: { username: 'dima_vag' },
        update: {},
        create: {
            email: 'dima@garage.app',
            username: 'dima_vag',
            password,
            displayName: 'Дмитрий VAG',
            bio: 'VW Golf GTI Mk7 | IS38+ | Daily + трек | VAG family 🐰',
            city: 'Казань',
            birthDate: new Date('1998-02-15'),
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=dima',
        },
    });
    const user5 = await prisma.user.upsert({
        where: { username: 'kate_stance' },
        update: {},
        create: {
            email: 'kate@garage.app',
            username: 'kate_stance',
            password,
            displayName: 'Катя Stance',
            bio: 'Mazda MX-5 ND | Coilovers | Лёгкий стенс, много углов 📐',
            city: 'Нижний Новгород',
            birthDate: new Date('2002-07-27'),
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=kate',
        },
    });
    // Create cars
    const car1 = await prisma.car.create({
        data: {
            userId: user1.id,
            make: 'BMW',
            model: 'E46 330i',
            year: 2002,
            engineType: 'Бензин',
            horsepower: 310,
            description: 'Свап M54B30, чип Stage 2, выхлоп Custom',
            isPrimary: true,
        },
    });
    const car2 = await prisma.car.create({
        data: {
            userId: user2.id,
            make: 'Subaru',
            model: 'WRX STI',
            year: 2018,
            engineType: 'Бензин Турбо',
            horsepower: 450,
            description: 'Турбокит EFR 8374, интеркулер FMIC, полный выхлоп',
            isPrimary: true,
        },
    });
    const car3 = await prisma.car.create({
        data: {
            userId: user3.id,
            make: 'Toyota',
            model: 'Supra MK4',
            year: 2001,
            engineType: 'Бензин Турбо',
            horsepower: 620,
            description: '2JZ-GTE, сингл-турбо BorgWarner S366, Haltech Elite',
            isPrimary: true,
        },
    });
    const car4 = await prisma.car.create({
        data: {
            userId: user4.id,
            make: 'Volkswagen',
            model: 'Golf GTI Mk7',
            year: 2016,
            engineType: 'Бензин Турбо',
            horsepower: 380,
            description: 'IS38+, downpipe, интеркулер Wagner, прошивка E85',
            isPrimary: true,
        },
    });
    const car5 = await prisma.car.create({
        data: {
            userId: user5.id,
            make: 'Mazda',
            model: 'MX-5 ND',
            year: 2019,
            engineType: 'Бензин',
            horsepower: 200,
            description: 'BC Racing, развальный рычаг, лёгкие диски Rays',
            isPrimary: true,
        },
    });
    // Create follows
    const followsData = [
        { followerId: user1.id, followingId: user2.id },
        { followerId: user1.id, followingId: user3.id },
        { followerId: user1.id, followingId: user4.id },
        { followerId: user1.id, followingId: user5.id },
        { followerId: user2.id, followingId: user1.id },
        { followerId: user2.id, followingId: user3.id },
        { followerId: user2.id, followingId: user5.id },
        { followerId: user3.id, followingId: user1.id },
        { followerId: user3.id, followingId: user4.id },
        { followerId: user4.id, followingId: user1.id },
        { followerId: user4.id, followingId: user2.id },
        { followerId: user5.id, followingId: user1.id },
        { followerId: user5.id, followingId: user3.id },
    ];
    for (const f of followsData) {
        await prisma.follow.create({ data: f }).catch(() => { });
    }
    // Create posts
    const post1 = await prisma.post.create({
        data: {
            userId: user1.id,
            type: 'photo',
            content: 'Наконец-то поставил Stage 2 чип на мой E46! Разница невероятная — машина поехала совсем по-другому 🔥 Плюс 40 л.с. к стоку, отклик педали просто космос. Кто ещё чипует свои BMW — как вам результат?',
            make: 'BMW',
            carModel: 'E46 330i',
            year: 2002,
            engineType: 'Бензин',
            horsepower: 310,
            tuningType: 'chip',
            location: 'Москва, Россия',
            carId: car1.id,
        },
    });
    await prisma.postImage.createMany({
        data: [
            { postId: post1.id, url: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800', order: 0 },
            { postId: post1.id, url: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800', order: 1 },
        ],
    });
    const post2 = await prisma.post.create({
        data: {
            userId: user2.id,
            type: 'photo',
            content: 'Трек-день на Игора Драйв! STI показала себя великолепно 🏁 Лучшее время круга — 1:52. Подвеска Öhlins + тормоза Brembo делают разницу на каждом повороте. Следующая цель — 1:48!',
            make: 'Subaru',
            carModel: 'WRX STI',
            year: 2018,
            engineType: 'Бензин Турбо',
            horsepower: 450,
            tuningType: 'suspension',
            location: 'Санкт-Петербург, Россия',
            carId: car2.id,
        },
    });
    await prisma.postImage.createMany({
        data: [
            { postId: post2.id, url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTW4jMy07rdjGKi3Z7qOYLPk5SP8MvL1T2K6w&s', order: 0 },
        ],
    });
    const post3 = await prisma.post.create({
        data: {
            userId: user3.id,
            type: 'photo',
            content: 'Сингл-турбо конверсия завершена! BorgWarner S366 на 2JZ-GTE. Дайно показало 620 л.с. на колёсах при давлении 1.8 бар. Следующий шаг — настройка Haltech для стрит/трек пресетов 🇯🇵💨',
            make: 'Toyota',
            carModel: 'Supra MK4',
            year: 2001,
            engineType: 'Бензин Турбо',
            horsepower: 620,
            tuningType: 'turbo',
            location: 'Екатеринбург, Россия',
            carId: car3.id,
        },
    });
    await prisma.postImage.createMany({
        data: [
            { postId: post3.id, url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS0jlYWzC7oxQURJmpnZiWIAZppXCTgIMPhdA&s', order: 0 },
        ],
    });
    const post4 = await prisma.post.create({
        data: {
            userId: user1.id,
            type: 'video',
            content: 'Дрифт-тренировка на закрытой площадке. E46 — идеальная база для дрифта! Задний привод, отличный баланс, и после свапа мощности хватает за глаза 💨🏁',
            make: 'BMW',
            carModel: 'E46 330i',
            year: 2002,
            engineType: 'Бензин',
            horsepower: 310,
            tuningType: 'exterior',
            videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
            thumbnail: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRyNmPAJeEZuL9jdfqfG7-dxV79bjHlU4OZpQ&s',
            location: 'Москва, Россия',
            carId: car1.id,
        },
    });
    // Create likes
    const likesData = [
        { postId: post1.id, userId: user2.id },
        { postId: post1.id, userId: user3.id },
        { postId: post2.id, userId: user1.id },
        { postId: post2.id, userId: user3.id },
        { postId: post3.id, userId: user1.id },
        { postId: post3.id, userId: user2.id },
        { postId: post4.id, userId: user2.id },
    ];
    for (const l of likesData) {
        await prisma.like.create({ data: l }).catch(() => { });
    }
    // Create comments
    await prisma.comment.createMany({
        data: [
            { postId: post1.id, userId: user2.id, content: 'Огонь! Какой чип-тюнер использовал? MHD или Bootmod3?' },
            { postId: post1.id, userId: user3.id, content: 'E46 — вечная классика! 🔥 Планируешь турбо-кит в будущем?' },
            { postId: post2.id, userId: user1.id, content: '1:52 — отличное время! На каких шинах ехала?' },
            { postId: post3.id, userId: user1.id, content: '620 на колёсах — это монстр! Какой расход топлива получается? 😂' },
            { postId: post3.id, userId: user2.id, content: 'Supra мечты! S366 — отличный выбор для стрита' },
        ],
    });
    // Create tuning project
    const project1 = await prisma.tuningProject.create({
        data: {
            userId: user3.id,
            title: 'Toyota Supra MK4 — Турбо билд',
            description: 'Полная сборка Supra с нуля. Цель — 800+ л.с. для стрит и трек-дней. Проект включает: сингл-турбо конверсию, усиление мотора, кастом выхлоп, roll cage, аэродинамику.',
            budget: 83000,
            deadline: '2026-12-31',
            totalSteps: 8,
            doneSteps: 5,
            status: 'active',
        },
    });
    // Link post to project
    await prisma.post.update({
        where: { id: post3.id },
        data: { projectId: project1.id },
    });
    // Create event
    await prisma.event.create({
        data: {
            userId: user1.id,
            title: 'BMW Meetup Москва — Весенний слёт',
            description: 'Весенний слёт владельцев BMW в Москве! Приглашаем всех — от E30 до G80. Будет фотозона, призы за лучший стенс, дрифт-шоу.',
            location: 'Москва, Крокус Экспо',
            latitude: 55.7522,
            longitude: 37.6156,
            date: new Date('2026-06-15T14:00:00'),
            maxPeople: 200,
        },
    });
    const seedPhotoPost = async (userId, carId, row, imageUrls) => {
        const post = await prisma.post.create({
            data: { userId, carId, type: 'photo', ...row },
        });
        await prisma.postImage.createMany({
            data: imageUrls.map((url, order) => ({ postId: post.id, url, order })),
        });
        return post;
    };
    const u = { user1, user2, user3, user4, user5 };
    const c = { car1, car2, car3, car4, car5 };
    const extraPosts = [
        { key: 'user1', ckey: 'car1', row: { content: 'Зимняя резина снята, ставим спорт-комплект. E46 на 18" выглядит по-другому — занижение -35 мм, без потери комфорта на Москве.', make: 'BMW', carModel: 'E46 330i', year: 2002, engineType: 'Бензин', horsepower: 310, tuningType: 'wheels', location: 'Москва' }, imgs: ['https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800', 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800'] },
        { key: 'user1', ckey: 'car1', row: { content: 'Ночной заезд по ТТК — чистый звук выхлопа и пустая полоса. Кто ещё любит город после полуночи?', make: 'BMW', carModel: 'E46 330i', year: 2002, engineType: 'Бензин', horsepower: 310, tuningType: 'exhaust', location: 'Москва' }, imgs: ['https://images.unsplash.com/photo-1542362567-b07e54358753?w=800'] },
        { key: 'user2', ckey: 'car2', row: { content: 'Сход-развал после установки рычагов Whiteline. STI стала острее на входе в поворот — рекомендую всем субаристам.', make: 'Subaru', carModel: 'WRX STI', year: 2018, engineType: 'Бензин Турбо', horsepower: 450, tuningType: 'suspension', location: 'Санкт-Петербург' }, imgs: ['https://i.redd.it/alignment-gone-really-wrong-v0-vvwth6p18lrf1.jpg?width=4032&format=pjpg&auto=webp&s=3a5178cbede2bc255c3ae01ec6e48794750aa0b8'] },
        { key: 'user2', ckey: 'car2', row: { content: 'Коврики, буст-контроллер и логи на Accessport — маленькие шаги к большому кругу. Цель сезона — стабильные 1.6 бара.', make: 'Subaru', carModel: 'WRX STI', year: 2018, engineType: 'Бензин Турбо', horsepower: 450, tuningType: 'electronics', location: 'Санкт-Петербург' }, imgs: ['https://images.unsplash.com/photo-1549924231-f129b911e442?w=800'] },
        { key: 'user3', ckey: 'car3', row: { content: 'Масло Motul 300V, интервал 3000 км на форсированном 2JZ — не экономим на сердце мотора.', make: 'Toyota', carModel: 'Supra MK4', year: 2001, engineType: 'Бензин Турбо', horsepower: 620, tuningType: 'engine', location: 'Екатеринбург' }, imgs: ['https://www.motul-ishop.ru/filestore/productPhotos/biggest/p_qfd44tk69ila.jpg'] },
        { key: 'user3', ckey: 'car3', row: { content: 'Фотосет после мойки: линии кузова Supra не стареют. Спасибо детейлеру за керамику.', make: 'Toyota', carModel: 'Supra MK4', year: 2001, engineType: 'Бензин Турбо', horsepower: 620, tuningType: 'exterior', location: 'Екатеринбург' }, imgs: ['https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800', 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800'] },
        { key: 'user4', ckey: 'car4', row: { content: 'Первый выезд на Нижегородское кольцо с новой прошивкой E85. Температуры в норме, откат только под нагрузкой — едем дальше.', make: 'Volkswagen', carModel: 'Golf GTI Mk7', year: 2016, engineType: 'Бензин Турбо', horsepower: 380, tuningType: 'chip', location: 'Казань' }, imgs: ['https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800'] },
        { key: 'user4', ckey: 'car4', row: { content: 'Выхлоп Milltek + pops в спорт-режиме. Соседи недовольны, я — в восторге 🔊', make: 'Volkswagen', carModel: 'Golf GTI Mk7', year: 2016, engineType: 'Бензин Турбо', horsepower: 380, tuningType: 'exhaust', location: 'Казань' }, imgs: ['https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800', 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800'] },
        { key: 'user5', ckey: 'car5', row: { content: 'Сезон открыт: первые сотни километров с новыми углами. MX-5 — это про чистое удовольствие, а не про цифры.', make: 'Mazda', carModel: 'MX-5 ND', year: 2019, engineType: 'Бензин', horsepower: 200, tuningType: 'suspension', location: 'Нижний Новгород' }, imgs: ['https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800'] },
        { key: 'user5', ckey: 'car5', row: { content: 'Кофе, рассвет, пустая набережная. Лучший будильник — выхлоп на холостых.', make: 'Mazda', carModel: 'MX-5 ND', year: 2019, engineType: 'Бензин', horsepower: 200, tuningType: 'other', location: 'Нижний Новгород' }, imgs: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800'] },
        { key: 'user1', ckey: 'car1', row: { content: 'Сбор на каршеринг-мит: кто приедет на стоке — тоже welcome. Главное — уважение к чужому труду и безопасность на дороге.', make: 'BMW', carModel: 'E46 330i', year: 2002, engineType: 'Бензин', horsepower: 310, tuningType: 'other', location: 'Москва' }, imgs: ['https://images.unsplash.com/photo-1502877338535-766e1452684a?w=800'] },
        { key: 'user2', ckey: 'car2', row: { content: 'Сравнил semi-slick и UHP на мокром асфальте — разница ощутима. Делюсь таблицей давлений в комментариях по запросу.', make: 'Subaru', carModel: 'WRX STI', year: 2018, engineType: 'Бензин Турбо', horsepower: 450, tuningType: 'wheels', location: 'Санкт-Петербург' }, imgs: ['https://a.d-cd.net/P5AAAgFi8uA-480.jpg'] },
        { key: 'user3', ckey: 'car3', row: { content: 'Подборка аэродинамики: сплиттер + диффузор без «кричащего» вида. JDM-эстетика.', make: 'Toyota', carModel: 'Supra MK4', year: 2001, engineType: 'Бензин Турбо', horsepower: 620, tuningType: 'exterior', location: 'Екатеринбург' }, imgs: ['https://images.unsplash.com/photo-1619405399517-d7fce0f13302?w=800'] },
        { key: 'user2', ckey: 'car2', row: { content: 'Кто какой конфиг давления в шинах держит на трек-день? Делюсь своим сетапом и жду советы по перегреву передней оси.', make: 'Subaru', carModel: 'WRX STI', year: 2018, engineType: 'Бензин Турбо', horsepower: 450, tuningType: 'wheels', location: 'Санкт-Петербург' }, imgs: ['https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=800'] },
        { key: 'user4', ckey: 'car4', row: { content: 'Мини-тема: стоит ли переходить на более жесткие стабилизаторы для daily GTI? В комментах аргументы «за/против».', make: 'Volkswagen', carModel: 'Golf GTI Mk7', year: 2016, engineType: 'Бензин Турбо', horsepower: 380, tuningType: 'suspension', location: 'Казань' }, imgs: ['https://images.unsplash.com/photo-1493238792000-8113da705763?w=800'] },
        { key: 'user1', ckey: 'car1', row: { content: 'Обсуждение по бюджету: что первым ставить на E46 для трека — тормоза или подвеску? Хочу собрать приоритетный список.', make: 'BMW', carModel: 'E46 330i', year: 2002, engineType: 'Бензин', horsepower: 310, tuningType: 'other', location: 'Москва' }, imgs: ['https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800'] },
        { key: 'user5', ckey: 'car5', row: { content: 'Тема для обсуждения: реально ли комфортно жить каждый день на очень низком клиренсе в городе?', make: 'Mazda', carModel: 'MX-5 ND', year: 2019, engineType: 'Бензин', horsepower: 200, tuningType: 'suspension', location: 'Нижний Новгород' }, imgs: ['https://images.unsplash.com/photo-1485291571150-772bcfc10da5?w=800'] },
        { key: 'user3', ckey: 'car3', row: { content: 'Собираю мнения: какой интеркулер под 700+ л.с. на 2JZ показывает лучшую стабильность на жаре?', make: 'Toyota', carModel: 'Supra MK4', year: 2001, engineType: 'Бензин Турбо', horsepower: 620, tuningType: 'engine', location: 'Екатеринбург' }, imgs: ['https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800'] },
        { key: 'user4', ckey: 'car4', row: { content: 'Диагностика на VCDS после форсирования — все адаптации в норме. Доверяйте, но проверяйте цифры.', make: 'Volkswagen', carModel: 'Golf GTI Mk7', year: 2016, engineType: 'Бензин Турбо', horsepower: 380, tuningType: 'electronics', location: 'Казань' }, imgs: ['https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800'] },
        { key: 'user5', ckey: 'car5', row: { content: 'Новый руль Momo + quick release. Салон стал чуть более «гоночным», но daily всё ещё ок.', make: 'Mazda', carModel: 'MX-5 ND', year: 2019, engineType: 'Бензин', horsepower: 200, tuningType: 'interior', location: 'Нижний Новгород' }, imgs: ['https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?w=800'] },
    ];
    const seededPostIds = [];
    for (const ep of extraPosts) {
        const post = await seedPhotoPost(u[ep.key].id, c[ep.ckey].id, ep.row, ep.imgs);
        seededPostIds.push(post.id);
    }
    const likePairs = [];
    const likers = [user1.id, user2.id, user3.id, user4.id, user5.id];
    seededPostIds.forEach((pid, pi) => {
        likers.forEach((uid, ui) => {
            if ((pi + ui + pi * 3) % 4 !== 0)
                likePairs.push({ postId: pid, userId: uid });
        });
    });
    for (const pair of likePairs) {
        await prisma.like.create({ data: pair }).catch(() => { });
    }
    await prisma.tuningProject.createMany({
        data: [
            {
                userId: user1.id,
                title: 'BMW E46 — дорожный дрифт-пакет',
                description: 'Усиленный подрамник, блокировка 40%, гидро ручник, сцепление Stage 2. Цель — стабильные заносы на автодроме.',
                budget: 14000,
                deadline: '2026-09-01',
                totalSteps: 6,
                doneSteps: 2,
                status: 'active',
            },
            {
                userId: user2.id,
                title: 'STI — охлаждение и топливо',
                description: 'Большой радиатор, топливная система на E85, форсунки ID. Подготовка к 500 л.с.',
                budget: 23000,
                deadline: '2026-11-20',
                totalSteps: 5,
                doneSteps: 3,
                status: 'active',
            },
            {
                userId: user4.id,
                title: 'GTI Mk7 — IS38+ и тормоза',
                description: 'Турбина гибрид, HPFP, тормоза 6-поршневые спереди, усиленные шланги.',
                budget: 17000,
                deadline: '2026-08-15',
                totalSteps: 7,
                doneSteps: 4,
                status: 'active',
            },
            {
                userId: user5.id,
                title: 'MX-5 ND — стенс без компромиссов',
                description: 'Обвес, воздух или винт? Пока винт. Работаем над fitment и покраской дисков.',
                budget: 6500,
                deadline: '2026-07-01',
                totalSteps: 4,
                doneSteps: 1,
                status: 'active',
            },
            {
                userId: user3.id,
                title: 'Supra — трансмиссия и сцепление',
                description: 'Коробка V160 rebuild, twin disc, дифф 2-way. Всё держит крутящий момент 2JZ.',
                budget: 30000,
                deadline: '2026-10-10',
                totalSteps: 4,
                doneSteps: 4,
                status: 'completed',
            },
        ],
    });
    const img = (path) => `https://images.unsplash.com/${path}?w=800`;
    await prisma.marketListing.createMany({
        data: [
            { userId: user3.id, title: 'BorgWarner S366 — после апгрейда на S485', description: 'Наработка 2 сезона, без люфтов. Отправлю ТК.', price: 3200, category: 'engine', condition: 'used', location: 'Екатеринбург', make: 'Универсально', carModel: 'Турбо', photos: JSON.stringify([img('photo-1619405399517-d7fce0f13302')]) },
            { userId: user1.id, title: 'Диски BBS RS 18" 8.5J ET35 5x120', description: 'Полировка свежая, без гнутых. Пара отличная для E46/E9x.', price: 2600, category: 'wheels', condition: 'used', location: 'Москва', make: 'BMW', carModel: 'E46', photos: JSON.stringify([img('photo-1555215695-3004980ad54e')]) },
            { userId: user2.id, title: 'Белорусский руль «Минск» 350 мм', description: 'Новый, крепление 6x70, приятная кожа и толстый обод.', price: 230, category: 'interior', condition: 'new', location: 'Минск', make: 'Универсально', carModel: 'Классика', photos: JSON.stringify([img('photo-1503736334956-4c8f8e92946d')]) },
            { userId: user5.id, title: 'Белорусские рули «Гомель» 330 мм (пара)', description: 'Комплект из двух рулей, под вылет 70 мм, без дефектов.', price: 250, category: 'interior', condition: 'new', location: 'Минск', make: 'Универсально', carModel: 'Спорт', photos: JSON.stringify([img('photo-1558618666-fcd25c85cd64')]) },
            { userId: user4.id, title: 'Downpipe catted 200 cell Mk7 GTI', description: 'Нержавейка, датчик лямбды второй оставлен. Снят при установке full turbo back.', price: 750, category: 'exhaust', condition: 'used', location: 'Казань', make: 'VW', carModel: 'Golf 7', photos: JSON.stringify([img('photo-1606664515524-ed2f786a0bd6')]) },
            { userId: user2.id, title: 'Тормозные колодки Ferodo DS2500 перед', description: 'Остаток 70%, для трека и города. STI 2015+', price: 500, category: 'suspension', condition: 'used', location: 'Санкт-Петербург', make: 'Subaru', carModel: 'WRX STI', photos: JSON.stringify(['https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRpHE2xt4ZcFvB5LJewZJ_6T4UvBeDmclMeKA&s']) },
            { userId: user5.id, title: 'Койловеры BC Racing BR — MX-5 ND', description: 'Пробег 8000 км, настройки мягкие для города.', price: 1750, category: 'suspension', condition: 'used', location: 'Нижний Новгород', make: 'Mazda', carModel: 'MX-5 ND', photos: JSON.stringify([img('photo-1549317661-bd32c8ce0db2')]) },
            { userId: user2.id, title: 'Accessport V3 для Subaru', description: 'Разблокирован, прошивки сохранены. Коробка и провод в комплекте.', price: 1400, category: 'electronics', condition: 'used', location: 'Санкт-Петербург', make: 'Subaru', carModel: 'WRX', photos: JSON.stringify([img('photo-1549924231-f129b911e442')]) },
            { userId: user1.id, title: 'Распорка стоек передняя E46 алюминий', description: 'Лёгкая, установка 20 минут. Виден в постах.', price: 300, category: 'suspension', condition: 'used', location: 'Москва', make: 'BMW', carModel: 'E46', photos: JSON.stringify([img('photo-1492144534655-ae79c964c9d7')]) },
            { userId: user4.id, title: 'Радиатор интеркулера Wagner Competition', description: 'Новый, не ставился — сменил план на другой кит.', price: 1850, category: 'engine', condition: 'new', location: 'Казань', make: 'VW', carModel: 'Golf 7', photos: JSON.stringify([img('photo-1617814076367-b759c7d7e738')]) },
        ],
    });
    await prisma.event.createMany({
        data: [
            { userId: user2.id, title: 'JDM Night SPB — встреча у Газпром Арены', description: 'Световая фотозона, музыка, уважение к жителям района — без газовок.', location: 'Санкт-Петербург, ЗСД', latitude: 59.972, longitude: 30.211, date: new Date('2026-05-20T19:30:00'), maxPeople: 120 },
            { userId: user3.id, title: 'Уральский трек-день «Открытый круг»', description: 'Группы по уровню, инструкторы, аренда шлемов ограничена — берите свои.', location: 'Екатеринбург, автодром', latitude: 56.843, longitude: 60.645, date: new Date('2026-07-08T10:00:00'), maxPeople: 80 },
            { userId: user4.id, title: 'VAG BBQ Казань', description: 'Семейный формат, гриль, детская зона. Тюнинг — обсуждаем спокойно.', location: 'Казань, парк Горького', latitude: 55.794, longitude: 49.121, date: new Date('2026-05-28T12:00:00'), maxPeople: 150 },
            { userId: user5.id, title: 'Lightweight Sunday — родстеры и кабрио', description: 'MX-5, S2000, Boxster — короткий маршрут за город, завтрак в финале.', location: 'Нижний Новгород, старт у Кремля', latitude: 56.328, longitude: 44.002, date: new Date('2026-06-22T09:00:00'), maxPeople: 40 },
            { userId: user1.id, title: 'Дрифт-инструктаж для новичков', description: 'Теория + площадка. Нужны права и исправный авто с РСА.', location: 'Московская область, полигон', latitude: 55.65, longitude: 37.45, date: new Date('2026-08-02T11:00:00'), maxPeople: 25 },
            { userId: user3.id, title: 'Фестиваль «Ретро-суперкары»', description: 'Выставка 90-х легенд, кофе, лекция про уход за кузовом.', location: 'Екатеринбург, Loft', latitude: 56.838, longitude: 60.603, date: new Date('2026-09-14T16:00:00'), maxPeople: 300 },
            { userId: user2.id, title: 'Subaru Owners Meet — осень', description: 'Субару всех поколений, разбор типичных болячек от механика-партнёра.', location: 'Санкт-Петербург, Севкабель', latitude: 59.932, longitude: 30.239, date: new Date('2026-10-05T15:00:00'), maxPeople: 90 },
        ],
    });
    await prisma.comment.createMany({
        data: [
            { postId: seededPostIds[0], userId: user2.id, content: 'Красивые диски! Какой вылет?' },
            { postId: seededPostIds[1], userId: user3.id, content: 'Ночной город + BMW — классика.' },
            { postId: seededPostIds[6], userId: user1.id, content: 'E85 на GTI — смело. Какой запах на холодную? 😄' },
            { postId: seededPostIds[8], userId: user2.id, content: 'MX-5 forever. Угол передней оси огонь.' },
            { postId: seededPostIds[10], userId: user4.id, content: 'Согласен про безопасность на первом месте. Хорошая инициатива!' },
            { postId: seededPostIds[11], userId: user1.id, content: 'Кинь таблицу, интересно сравнить с моими давлениями.' },
            { postId: seededPostIds[15], userId: user5.id, content: 'VCDS действительно экономит кучу времени на диагностике.' },
            { postId: seededPostIds[16], userId: user3.id, content: 'По треку я бы начал с тормозов, потом уже подвеска.' },
            { postId: seededPostIds[17], userId: user2.id, content: 'На каждый день низкий клиренс тяжело, но выглядит эффектно.' },
            { postId: seededPostIds[18], userId: user4.id, content: 'По интеркулеру смотрел варианты от Mishimoto и CSF, оба хвалят.' },
        ],
    });
    console.log('✅ База данных заполнена успешно!');
    console.log('');
    console.log('📧 Демо-аккаунты:');
    console.log('   alex@garage.app / password123');
    console.log('   maria@garage.app / password123');
    console.log('   ivan@garage.app / password123');
    console.log('   dima@garage.app / password123');
    console.log('   kate@garage.app / password123');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map