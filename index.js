import express from 'express';
import userRoutes from './routes/user.routes.js';
import db from './db/index.js';
import { userSessionsTable, usersTable } from './db/schema.js';
import { eq } from 'drizzle-orm';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = process.env.PORT ?? 8000;

app.use(express.json());

app.use(async function(req, res, next) {
     const tokenHeader = req.headers['authorization'];
  if (!tokenHeader) {
    return next();
  }

  if(!tokenHeader.startsWith('Bearer ')) {
    return res.status(400).json({ message: 'Invalid token format' });
  }

  const token = tokenHeader.split(' ')[1];

  const decode = jwt.verify(token, process.env.JWT_SECRET);

//   const [data] = await db.select({
//     sessionId: userSessionsTable.id,
//     id: usersTable.id,
//     userId: userSessionsTable.userId,
//     name: usersTable.name,
//     email: usersTable.email,
//   })
//   .from(userSessionsTable)
//   .rightJoin(usersTable, eq(usersTable.id, userSessionsTable.userId))
//   .where((table) => eq(table.sessionId, sessionId))

//     if (!data) {
//         return next();
//     }

    req.user = decode;
    next();
})

app.get('/', (req, res) => {
    res.send('Hello, World!');
}); 

app.use('/user', userRoutes);


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});