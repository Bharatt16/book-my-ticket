import { pool } from "./pg.js";

export const initDB = async () => {

  // 👤 USERS
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255),
      email VARCHAR(255) UNIQUE,
      password TEXT
    );
  `);

  // 🎬 SHOWS TABLE
  await pool.query(`
    CREATE TABLE IF NOT EXISTS shows (
      id VARCHAR PRIMARY KEY,
      name VARCHAR(255)
    );
  `);

  // 💺 SEATS TABLE (RELATION)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS seats (
      id SERIAL PRIMARY KEY,
      show_id VARCHAR REFERENCES shows(id) ON DELETE CASCADE,
      name VARCHAR(255),
      isbooked INT DEFAULT 0
    );
  `);

  // 🎯 INSERT SHOWS (ONLY IF EMPTY)
  const showCount = await pool.query("SELECT COUNT(*) FROM shows");

  if (parseInt(showCount.rows[0].count) === 0) {
    console.log("Seeding shows...");

    await pool.query(`
      INSERT INTO shows (id, name) VALUES
      ('show1', 'Dhurandhar'),
      ('show2', 'Interstellar'),
      ('show3', 'Batman');
    `);
  }

  // 🎯 INSERT SEATS (ONLY IF EMPTY)
  const seatCount = await pool.query("SELECT COUNT(*) FROM seats");

 console.log("Resetting seats...");

// 🔥 ALWAYS RESET
await pool.query("TRUNCATE seats RESTART IDENTITY");

const shows = ["show1", "show2", "show3"];

for (const show of shows) {
  await pool.query(`
    INSERT INTO seats (show_id, isbooked)
    SELECT '${show}', 0 FROM generate_series(1, 50);
  `);
}

  console.log("DB Initialized");
};