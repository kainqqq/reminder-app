import { Client } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

//пул соединений
export const pool = new Client({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'reminder_db',
});

export const connectDB = async () => {
  try {
    await pool.connect();
    console.log('✅ Connected to PostgreSQL');
    return pool;
  } catch (error) {
    console.error('❌ Database connection error:', error);
    throw error;
  }
};

export const disconnectDB = async () => {
  try {
    await pool.end();
    console.log('✅ Disconnected from PostgreSQL');
  } catch (error) {
    console.error('❌ Error disconnecting from database:', error);
  }
};