import "dotenv/config";
import { Pool } from "pg";

export const sqlPool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  connectionTimeoutMillis: 5000,
});