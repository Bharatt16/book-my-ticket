import { pool } from "./pg.js";

export const initDB = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS seats (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255),
      isbooked INT DEFAULT 0
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255),
      email VARCHAR(255) UNIQUE,
      password TEXT
    );
  `);

  const result = await pool.query("SELECT COUNT(*) FROM seats");

  if (parseInt(result.rows[0].count) === 0) {
    await pool.query(`
      INSERT INTO seats (isbooked)
      SELECT 0 FROM generate_series(1, 20);
    `);
  }

  console.log("DB Initialized");
};