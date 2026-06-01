import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pkg;

// PostgreSQL connection pool
const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "zemen_cars",
  password: process.env.DB_PASSWORD || "0000",
  port: parseInt(process.env.DB_PORT, 10) || 5432,
});

pool.connect()
  .then(() => console.log("✅ Connected to PostgreSQL (zemen_cars)"))
  .catch(err => console.error("❌ PostgreSQL connection error:", err));

export default pool;
