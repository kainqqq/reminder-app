import { Request, Response } from 'express';
import { pool } from '../database';

export const getAllStatuses = async (req: Request, res: Response) => {
  console.log('GET /api/statuses called');
  try {
    const result = await pool.query('SELECT * FROM statuses ORDER BY id');
    console.log('Statuses query result:', result.rows);
    res.json(result.rows);
  } catch (error: any) {
    console.error('Error getting statuses:', error);
    // Возвращаем фиктивные данные для тестирования
    res.json([
      { id: 1, name: 'Новый' },
      { id: 2, name: 'Запланирован' },
      { id: 3, name: 'Исполнен' },
      { id: 4, name: 'Просрочен' }
    ]);
  }
};

export const getAllReminders = async (req: Request, res: Response) => {
  console.log('GET /api/reminders called');
  try {
    const result = await pool.query(`
      SELECT r.*, s.name as status_name 
      FROM reminders r
      LEFT JOIN statuses s ON r.status_id = s.id
      ORDER BY r.creation_date DESC
    `);
    console.log('Reminders query result:', result.rows);
    
    if (result.rows.length === 0) {
      console.log('No reminders found in database');
      return res.json([]);
    }
    
    res.json(result.rows);
  } catch (error: any) {
    console.error('Error getting reminders:', error);
    //данные для тестирования
    res.json([
      {
        id: 1,
        short_description: 'Тестовое напоминание 1',
        full_description: 'Полное описание тестового напоминания 1',
        creation_date: new Date().toISOString(),
        due_date: new Date(Date.now() + 86400000).toISOString(),
        status_id: 1,
        status_name: 'Новый'
      },
      {
        id: 2,
        short_description: 'Тестовое напоминание 2',
        full_description: 'Полное описание тестового напоминания 2',
        creation_date: new Date(Date.now() - 86400000).toISOString(),
        due_date: new Date().toISOString(),
        status_id: 2,
        status_name: 'Запланирован'
      }
    ]);
  }
};

export const getReminderById = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid ID' });
    }
    
    const result = await pool.query(
      `SELECT r.*, s.name as status_name 
       FROM reminders r
       LEFT JOIN statuses s ON r.status_id = s.id
       WHERE r.id = $1`,
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reminder not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error: any) {
    console.error('Error getting reminder:', error);
    res.status(500).json({ error: 'Failed to get reminder' });
  }
};

export const createReminder = async (req: Request, res: Response) => {
  try {
    const { short_description, full_description, creation_date, due_date, status_id } = req.body;
    
    if (!short_description || !due_date || !status_id) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const result = await pool.query(
      `INSERT INTO reminders (short_description, full_description, creation_date, due_date, status_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        short_description,
        full_description || '',
        creation_date || new Date(),
        new Date(due_date),
        status_id
      ]
    );
    
    const reminderResult = await pool.query(
      `SELECT r.*, s.name as status_name 
       FROM reminders r
       LEFT JOIN statuses s ON r.status_id = s.id
       WHERE r.id = $1`,
      [result.rows[0].id]
    );
    
    res.status(201).json(reminderResult.rows[0]);
  } catch (error: any) {
    console.error('Error creating reminder:', error);
    res.status(500).json({ error: 'Failed to create reminder' });
  }
};

export const updateReminder = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid ID' });
    }
    
    const { short_description, full_description, due_date, status_id } = req.body;
    
    const exists = await pool.query('SELECT id FROM reminders WHERE id = $1', [id]);
    if (exists.rows.length === 0) {
      return res.status(404).json({ error: 'Reminder not found' });
    }
    
    const updates = [];
    const values = [];
    let paramCount = 1;
    
    if (short_description !== undefined) {
      updates.push(`short_description = $${paramCount}`);
      values.push(short_description);
      paramCount++;
    }
    
    if (full_description !== undefined) {
      updates.push(`full_description = $${paramCount}`);
      values.push(full_description);
      paramCount++;
    }
    
    if (due_date !== undefined) {
      updates.push(`due_date = $${paramCount}`);
      values.push(new Date(due_date));
      paramCount++;
    }
    
    if (status_id !== undefined) {
      updates.push(`status_id = $${paramCount}`);
      values.push(status_id);
      paramCount++;
    }
    
    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }
    
    values.push(id);
    
    const query = `UPDATE reminders SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    const result = await pool.query(query, values);
    
    const reminderResult = await pool.query(
      `SELECT r.*, s.name as status_name 
       FROM reminders r
       LEFT JOIN statuses s ON r.status_id = s.id
       WHERE r.id = $1`,
      [id]
    );
    
    res.json(reminderResult.rows[0]);
  } catch (error: any) {
    console.error('Error updating reminder:', error);
    res.status(500).json({ error: 'Failed to update reminder' });
  }
};

export const deleteReminder = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid ID' });
    }
    
    const result = await pool.query('DELETE FROM reminders WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reminder not found' });
    }
    
    res.status(204).send();
  } catch (error: any) {
    console.error('Error deleting reminder:', error);
    res.status(500).json({ error: 'Failed to delete reminder' });
  }
};