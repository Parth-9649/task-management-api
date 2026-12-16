import dotenv from "dotenv";

dotenv.config();

const requiredEnvVariables = ["DB_PASSWORD"];

for (const variable of requiredEnvVariables) {
    if (!process.env[variable]) {
        throw new Error(`Missing required environment variable: ${variable}`);
    }
}

export const env = {
    DB_PASSWORD: process.env.DB_PASSWORD,
    DB_HOST: process.env.DB_HOST || "localhost",
    DB_PORT: Number(process.env.DB_PORT) || 5432,
    DB_NAME: process.env.DB_NAME || "backend_db",
    DB_USER: process.env.DB_USER || "postgres"
};