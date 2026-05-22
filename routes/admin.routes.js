import express from 'express';
import db from '../db/index.js';
import { usersTable } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { ensureAuthenticated, restrictToRole } from '../middlewares/auth.middleware.js';

const router = express.Router();

const ensureAdmin = restrictToRole('admin');

router.get('/user', ensureAuthenticated, ensureAdmin, async (req, res) => {
    const user = await db.select({
        id: usersTable.id,
        name: usersTable.name,
        email: usersTable.email,
    }).from(usersTable);
    return res.json({ status: "success", data: user });
});


export default router;