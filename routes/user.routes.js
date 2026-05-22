import express from 'express';
import { userSessionsTable, usersTable } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import db from '../db/index.js';
import { randomBytes, createHmac } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { ensureAuthenticated } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.patch('/', ensureAuthenticated, async (req, res) => {
    const { name } = req.body;

    await db.update(usersTable).set({ name }).where(eq(usersTable.id, user.id));

    res.json({ status: "success", message: 'User updated successfully' });
});

// Define your user-related routes here
router.get('/', ensureAuthenticated, async(req, res) => {
 
    res.json({ status: "success", data: user });
});

router.post('/signup', async (req, res) => {
    const { name, email, password } = req.body;

    const [existingUser] = await db.select().from(usersTable).where((table) => eq(table.email, email));
    if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
    }

    const salt = randomBytes(256).toString('hex');
    const hashedPassword = createHmac('sha256', salt).update(password).digest('hex');

    const [user] = await db.insert(usersTable).values({ name, email, password: hashedPassword, salt }).returning({ id: usersTable.id });
    res.status(201).json({ status: "success", message: 'User created successfully' });
});
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    const [user] = await db.select({
        id: usersTable.id,
        name: usersTable.name,
        email: usersTable.email,
        password: usersTable.password,
        salt: usersTable.salt,
        role: usersTable.role,
    }).from(usersTable).where((table) => eq(table.email, email));
    if (!user) {
        return res.status(400).json({ message: 'Invalid email or password' });
    }

    const hashedPassword = createHmac('sha256', user.salt).update(password).digest('hex');
    if (hashedPassword !== user.password) {
        return res.status(400).json({ message: 'Invalid email or password' });
    }

    // const session = await db.insert(userSessionsTable).values({ userId: user.id }).returning({ id: userSessionsTable.id });

    const payload ={
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
    }

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.json({ status: "success", message: 'Login successful', token});

});

export default router;