import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pkg;

const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: "postgres",
  password: process.env.DB_PASSWORD || "1234",
  port: parseInt(process.env.DB_PORT, 10) || 5432,
});

async function createDb() {
  try {
    const res = await pool.query("SELECT datname FROM pg_database WHERE datname = 'zemen_cars'");
    if (res.rows.length === 0) {
      await pool.query('CREATE DATABASE zemen_cars');
      console.log("? Database zemen_cars created successfully.");
    } else {
      console.log("? Database zemen_cars already exists.");
    }
  } catch (err) {
    console.error("? Error creating database:", err);
  } finally {
    await pool.end();
  }
}

createDb();
