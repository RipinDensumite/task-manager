import express from 'express';
import foldersRoute from './routes/folders';
import tasksRoute from './routes/tasks';
import { initDB } from './db';
import cors from 'cors';

const app = express();

app.use(cors({
    origin: [
        'http://localhost:3000',  // Next.js frontend
        'http://127.0.0.1:3000'
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

app.use('/api/folders', foldersRoute);
app.use('/api/tasks', tasksRoute);

const PORT = 3001;

initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to init DB:', err);
});
