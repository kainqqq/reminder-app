import express from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import { pool, connectDB } from './database';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors({
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ 
    message: 'Reminder API is running!',
    endpoints: {
      statuses: 'GET /api/statuses',
      reminders: 'GET /api/reminders',
      health: 'GET /api/health'
    }
  });
});

//для тестов работы бэка
app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW() as current_time');
    res.json({ 
      status: 'OK', 
      database: 'connected',
      timestamp: result.rows[0].current_time
    });
  } catch (error: any) {
    res.status(500).json({ 
      status: 'ERROR', 
      database: 'disconnected',
      error: error.message
    });
  }
});

import {
  getAllStatuses,
  getAllReminders,
  getReminderById,
  createReminder,
  updateReminder,
  deleteReminder,
} from './controllers/reminders.controller';

app.get('/api/statuses', getAllStatuses);

app.get('/api/reminders', getAllReminders);
app.get('/api/reminders/:id', getReminderById);
app.post('/api/reminders', createReminder);
app.put('/api/reminders/:id', updateReminder);
app.delete('/api/reminders/:id', deleteReminder);

//404
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

//обработка ошибок
app.use((err: any, req: any, res: any, next: any) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

//подключаемся к БД и запускаем сервер
connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`🚀 Server is running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });