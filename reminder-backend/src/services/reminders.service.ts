import { pool } from '../database';
import { Reminder, ReminderWithStatus } from '../entities/reminder.entity';
import { Status } from '../entities/status.entity';

export class ReminderService {
  async getAllStatuses(): Promise<Status[]> {
    const result = await pool.query('SELECT * FROM statuses ORDER BY id');
    return result.rows;
  }

  async getAllReminders(): Promise<ReminderWithStatus[]> {
    const result = await pool.query(`
      SELECT r.*, s.name as status_name 
      FROM reminders r
      JOIN statuses s ON r.status_id = s.id
      ORDER BY r.creation_date DESC
    `);
    return result.rows;
  }

  async getReminderById(id: number): Promise<ReminderWithStatus | null> {
    const result = await pool.query(
      `SELECT r.*, s.name as status_name 
       FROM reminders r
       JOIN statuses s ON r.status_id = s.id
       WHERE r.id = $1`,
      [id]
    );
    return result.rows[0] || null;
  }

  async createReminder(reminder: Omit<Reminder, 'id'>): Promise<Reminder> {
    const { short_description, full_description, creation_date, due_date, status_id } = reminder;
    const result = await pool.query(
      `INSERT INTO reminders (short_description, full_description, creation_date, due_date, status_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [short_description, full_description, creation_date, due_date, status_id]
    );
    return result.rows[0];
  }

  async updateReminder(id: number, reminder: Partial<Reminder>): Promise<Reminder | null> {
    const fields = [];
    const values = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(reminder)) {
      if (value !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    }

    if (fields.length === 0) {
      return this.getReminderById(id);
    }

    values.push(id);
    const query = `UPDATE reminders SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }

  async deleteReminder(id: number): Promise<boolean> {
    const result = await pool.query('DELETE FROM reminders WHERE id = $1 RETURNING id', [id]);
    return result.rows.length > 0;
  }
}