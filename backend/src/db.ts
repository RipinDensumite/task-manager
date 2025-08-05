import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';

// Enable async/await API
sqlite3.verbose();

const dbPromise = open({
  filename: path.join(process.cwd(), 'tasks.db'),
  driver: sqlite3.Database,
});

async function initDB() {
  const db = await dbPromise;

  await db.exec(`
    CREATE TABLE IF NOT EXISTS folders (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      color TEXT,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      type TEXT NOT NULL,
      status TEXT NOT NULL,
      priority TEXT,
      dueDate TEXT,
      notes TEXT,
      folderId TEXT NOT NULL,
      estimatedHours INTEGER,
      isStarred BOOLEAN,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (folderId) REFERENCES folders(id)
    );

    CREATE TABLE IF NOT EXISTS task_dependencies (
      id TEXT PRIMARY KEY,
      taskId TEXT NOT NULL,
      person TEXT NOT NULL,
      task TEXT NOT NULL,
      completed BOOLEAN NOT NULL,
      FOREIGN KEY (taskId) REFERENCES tasks(id)
    );

    CREATE TABLE IF NOT EXISTS task_tags (
      taskId TEXT NOT NULL,
      tag TEXT NOT NULL,
      PRIMARY KEY (taskId, tag),
      FOREIGN KEY (taskId) REFERENCES tasks(id)
    );
  `);
}

export { dbPromise, initDB };
