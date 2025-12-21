import { Client } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

const client = new Client({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

async function createTables() {
  try {
    await client.connect();

    await client.query(`
      CREATE TABLE IF NOT EXISTS statuses (
        id SERIAL PRIMARY KEY,
        name VARCHAR(50) NOT NULL UNIQUE
      );
    `);

    await client.query(`
      INSERT INTO statuses (name) 
      VALUES ('Новый'), ('Запланирован'), ('Исполнен'), ('Просрочен')
      ON CONFLICT (name) DO NOTHING;
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS reminders (
        id SERIAL PRIMARY KEY,
        short_description VARCHAR(100) NOT NULL,
        full_description TEXT,
        creation_date TIMESTAMP NOT NULL,
        due_date TIMESTAMP NOT NULL,
        status_id INTEGER NOT NULL,
        FOREIGN KEY (status_id) REFERENCES statuses (id)
      );
    `);

    console.log('Tables created successfully');
  } catch (error) {
    console.error('Error creating tables:', error);
  } finally {
    await client.end();
  }
}

createTables();