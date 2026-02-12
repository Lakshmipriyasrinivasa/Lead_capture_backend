// db.js
import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pkg;

// Encode password if it has special characters
const dbPassword = encodeURIComponent(process.env.DB_PASSWORD);

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: dbPassword,
  port: process.env.DB_PORT,
});

export default pool;
