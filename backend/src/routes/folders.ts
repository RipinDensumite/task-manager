import express from 'express';
import { dbPromise } from '../db';
import { TaskFolder } from '../types';

const router = express.Router();

router.get('/', async (_req, res) => {
  const db = await dbPromise;
  const folders = await db.all('SELECT * FROM folders');
  res.json(folders);
});

router.post('/', async (req, res) => {
  const folder: TaskFolder = req.body;
  const db = await dbPromise;
  await db.run(
    'INSERT INTO folders (id, name, color, createdAt) VALUES (?, ?, ?, ?)',
    folder.id, folder.name, folder.color, folder.createdAt
  );
  res.status(201).json({ message: 'Folder created' });
});

export default router;
