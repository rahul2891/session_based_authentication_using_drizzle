import express from 'express';
import userRoutes from './routes/user.routes.js';
import db from './db/index.js';
import { userSessionsTable, usersTable } from './db/schema.js';
import { eq } from 'drizzle-orm';

const app = express();
const PORT = process.env.PORT ?? 8000;

app.use(express.json());

app.use(async function(req, res, next) {
     const sessionId = req.headers['session-id'];
  if (!sessionId) {
    return next();
  }

  const [data] = await db.select({
    sessionId: userSessionsTable.id,
    id: usersTable.id,
    userId: userSessionsTable.userId,
    name: usersTable.name,
    email: usersTable.email,
  })
  .from(userSessionsTable)
  .rightJoin(usersTable, eq(usersTable.id, userSessionsTable.userId))
  .where((table) => eq(table.sessionId, sessionId))

    if (!data) {
        return next();
    }

    req.user = data;
    next();
})

app.get('/', (req, res) => {
    res.send('Hello, World!');
}); 

app.use('/user', userRoutes);


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});