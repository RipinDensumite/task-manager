import express from 'express';
import { dbPromise } from '../db';
import { Task } from '../types';

const router = express.Router();

router.get('/', async (_req, res) => {
  try {
    const db = await dbPromise;
    const tasks = await db.all('SELECT * FROM tasks');

    const enrichedTasks = await Promise.all(tasks.map(async (task) => {
      const dependencies = await db.all('SELECT * FROM task_dependencies WHERE taskId = ?', task.id);
      const tagRows = await db.all('SELECT tag FROM task_tags WHERE taskId = ?', task.id);
      const tags = tagRows.map(row => row.tag);
      return { ...task, dependencies, tags };
    }));

    res.json(enrichedTasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

router.post('/', async (req, res) => {
  try {
    const task: Task = req.body;
    
    // Basic validation
    if (!task.id || !task.title) {
      return res.status(400).json({ error: 'Task ID and title are required' });
    }

    const db = await dbPromise;

    // Begin transaction
    await db.run('BEGIN TRANSACTION');

    try {
      await db.run(`
        INSERT INTO tasks (
          id, title, description, type, status, priority, dueDate, notes,
          folderId, estimatedHours, isStarred, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
        task.id, task.title, task.description, task.type, task.status, task.priority,
        task.dueDate, task.notes, task.folderId, task.estimatedHours, task.isStarred,
        task.createdAt, task.updatedAt
      );

      // Insert dependencies if they exist
      if (task.dependencies && task.dependencies.length > 0) {
        for (const dep of task.dependencies) {
          await db.run(`
            INSERT INTO task_dependencies (id, taskId, person, task, completed)
            VALUES (?, ?, ?, ?, ?)
          `, dep.id, task.id, dep.person, dep.task, dep.completed);
        }
      }

      // Insert tags if they exist
      if (task.tags && task.tags.length > 0) {
        for (const tag of task.tags) {
          await db.run(`INSERT INTO task_tags (taskId, tag) VALUES (?, ?)`, task.id, tag);
        }
      }

      // Commit transaction
      await db.run('COMMIT');
      res.status(201).json({ message: 'Task created successfully', id: task.id });
    } catch (error) {
      // Rollback transaction on error
      await db.run('ROLLBACK');
      throw error;
    }
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// Add PUT route for updating tasks
router.put('/:id', async (req, res) => {
  try {
    const taskId = req.params.id;
    const task: Partial<Task> = req.body;
    const db = await dbPromise;

    await db.run('BEGIN TRANSACTION');

    try {
      // Update main task
      await db.run(`
        UPDATE tasks SET 
          title = COALESCE(?, title),
          description = COALESCE(?, description),
          type = COALESCE(?, type),
          status = COALESCE(?, status),
          priority = COALESCE(?, priority),
          dueDate = COALESCE(?, dueDate),
          notes = COALESCE(?, notes),
          folderId = COALESCE(?, folderId),
          estimatedHours = COALESCE(?, estimatedHours),
          isStarred = COALESCE(?, isStarred),
          updatedAt = ?
        WHERE id = ?
      `,
        task.title, task.description, task.type, task.status, task.priority,
        task.dueDate, task.notes, task.folderId, task.estimatedHours, task.isStarred,
        new Date().toISOString(), taskId
      );

      await db.run('COMMIT');
      res.json({ message: 'Task updated successfully' });
    } catch (error) {
      await db.run('ROLLBACK');
      throw error;
    }
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// Add DELETE route
router.delete('/:id', async (req, res) => {
  try {
    const taskId = req.params.id;
    const db = await dbPromise;

    await db.run('BEGIN TRANSACTION');

    try {
      // Delete dependencies and tags first (foreign key constraints)
      await db.run('DELETE FROM task_dependencies WHERE taskId = ?', taskId);
      await db.run('DELETE FROM task_tags WHERE taskId = ?', taskId);
      
      // Delete the task
      const result = await db.run('DELETE FROM tasks WHERE id = ?', taskId);
      
      if (result.changes === 0) {
        await db.run('ROLLBACK');
        return res.status(404).json({ error: 'Task not found' });
      }

      await db.run('COMMIT');
      res.json({ message: 'Task deleted successfully' });
    } catch (error) {
      await db.run('ROLLBACK');
      throw error;
    }
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

export default router;