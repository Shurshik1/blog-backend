import express, { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

// 1. Импортируем новые инструменты для Prisma 7
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config'; // Подгружаем наш .env файл с паролем
import cors from 'cors';

const app = express();
const PORT = 3000;

// 2. Создаем подключение к базе напрямую через драйвер
const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

// 3. Передаем адаптер в Присму!
const prisma = new PrismaClient({ adapter });

app.use(cors());
app.use(express.json());

// --- МАРШРУТ 1: ПОЛУЧИТЬ ВСЕХ АДМИНОВ ---
app.get('/api/admins', async (req: Request, res: Response) => {
    try {
        const allAdmins = await prisma.admin.findMany();
        res.json(allAdmins);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при получении данных' });
    }
});

// --- МАРШРУТ 2: ДОБАВИТЬ НОВОГО АДМИНА ---
app.post('/api/admins', async (req: Request, res: Response) => {
    try {
        const { name, email } = req.body;
        const newAdmin = await prisma.admin.create({
            data: { name: name, email: email }
        });
        res.json(newAdmin);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'Не удалось создать админа' });
    }
});

// 1. Получить все посты
app.get('/api/posts', async (req: Request, res: Response) => {
    try {
        const posts = await prisma.post.findMany();
        res.json(posts);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// 2. Создать пост
app.post('/api/posts', async (req: Request, res: Response) => {
    try {
        const { title, body } = req.body;
        const newPost = await prisma.post.create({
            data: { title, body } // TypeScript сам поймет, что title: title
        });
        res.json(newPost);
    } catch (error) {
        res.status(500).json({ error: 'Не удалось создать пост' });
    }
});

// 3. Удалить пост по ID
app.delete('/api/posts/:id', async (req: Request, res: Response) => {
    try {
        const postId = Number(req.params.id); // Достаем ID из URL
        await prisma.post.delete({
            where: { id: postId }
        });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Не удалось удалить пост' });
    }
});

app.listen(PORT, () => {
    console.log(`Сервер успешно запущен: http://localhost:${PORT}`);
});