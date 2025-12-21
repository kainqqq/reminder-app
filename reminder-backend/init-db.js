const { Client } = require('pg');
require('dotenv').config();

async function initDB() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    database: 'postgres' // Подключаемся к системной БД
  });

  try {
    await client.connect();
    
    // Проверяем существование БД
    const dbCheck = await client.query(`
      SELECT 1 FROM pg_database WHERE datname = '${process.env.DB_NAME || 'reminder_db'}'
    `);
    
    if (dbCheck.rows.length === 0) {
      console.log('Creating database...');
      await client.query(`CREATE DATABASE ${process.env.DB_NAME || 'reminder_db'}`);
      console.log('Database created');
    } else {
      console.log('Database already exists');
    }
    
    await client.end();
    
    // Теперь подключаемся к нашей БД и создаем таблицы
    const dbClient = new Client({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
      database: process.env.DB_NAME || 'reminder_db'
    });
    
    await dbClient.connect();
    
    // Создаем таблицу статусов
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS statuses (
        id SERIAL PRIMARY KEY,
        name VARCHAR(50) NOT NULL UNIQUE
      );
    `);
    
    // Вставляем статусы
    await dbClient.query(`
      INSERT INTO statuses (name) 
      VALUES ('Новый'), ('Запланирован'), ('Исполнен'), ('Просрочен')
      ON CONFLICT (name) DO NOTHING;
    `);
    
    // Создаем таблицу напоминаний
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS reminders (
        id SERIAL PRIMARY KEY,
        short_description VARCHAR(100) NOT NULL,
        full_description TEXT,
        creation_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        due_date TIMESTAMP NOT NULL,
        status_id INTEGER NOT NULL REFERENCES statuses(id)
      );
    `);
    
    console.log('Tables created successfully');
    
    // Добавляем тестовые данные
    const testData = await dbClient.query('SELECT COUNT(*) FROM reminders');
    if (parseInt(testData.rows[0].count) === 0) {
      await dbClient.query(`
        INSERT INTO reminders (short_description, full_description, creation_date, due_date, status_id)
        VALUES 
          ('Помыть машину', 'Полная мойка и чистка салона', NOW(), NOW() + INTERVAL '2 days', 1),
          ('Заплатить за квартиру', 'Оплатить коммунальные услуги', NOW() - INTERVAL '1 day', NOW() + INTERVAL '5 days', 2),
          ('Встреча с врачом', 'Ежегодный медосмотр', NOW() - INTERVAL '3 days', NOW() - INTERVAL '1 day', 3);
      `);
      console.log('Test data added');
    }
    
    await dbClient.end();
    console.log('✅ Database initialization completed');
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    process.exit(1);
  }
}

initDB();