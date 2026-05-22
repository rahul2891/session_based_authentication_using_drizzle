import express from 'express';
import userRoutes from './routes/user.routes.js';
import adminRoutes from './routes/admin.routes.js';

import jwt from 'jsonwebtoken';
import { authenticationMiddleware } from './middlewares/auth.middleware.js';

const app = express();
const PORT = process.env.PORT ?? 8000;

app.use(express.json());

app.use(authenticationMiddleware);

app.get('/', (req, res) => {
    res.send('Hello, World!');
}); 

app.use('/user', userRoutes);

app.use('/admin', adminRoutes);


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});