import dotenv from "dotenv";

dotenv.config();

const NODE_ENV = process.env.NODE_ENV || "development";

const requiredEnvVariables = [
    "DATABASE_URL",
    "JWT_SECRET",
    ...(NODE_ENV === "test" ? ["TEST_DATABASE_URL"] : [])
];

for (const variable of requiredEnvVariables) {
    if (!process.env[variable]?.trim()) {
        throw new Error(`Missing required environment variable: ${variable}`);
    }
}

const JWT_SECRET = process.env.JWT_SECRET!;

// Validate JWT secret strength
if (Buffer.byteLength(JWT_SECRET, "utf8") < 32) {
    throw new Error("JWT_SECRET must be at least 32 bytes long");
}

// Validate database URL
const DATABASE_URL =
    NODE_ENV === "test"
        ? process.env.TEST_DATABASE_URL!
        : process.env.DATABASE_URL!;

try {
    new URL(DATABASE_URL);
} catch {
    throw new Error("DATABASE_URL must be a valid connection URL");
}

export const env = {
    NODE_ENV,
    DATABASE_URL,
    JWT_SECRET
};