import dotenv from "dotenv";
import { Pool } from "pg";

dotenv.config();

const pool = new Pool({
    user: "postgres",
    host: "localhost",
    database: "backend_db",
    password: process.env.DB_PASSWORD,
    port: 5432
});

export default pool;

