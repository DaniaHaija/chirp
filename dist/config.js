import { loadEnvFile } from 'node:process';
loadEnvFile();
if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in .env file");
}
const migrationConfig = {
    migrationsFolder: "./src/db/migrations",
};
function envOrThrow(key) {
    const value = process.env[key];
    if (!value) {
        throw new Error(`Missing environment variable: ${key}`);
    }
    return value;
}
export const config = {
    fileserverHits: 0,
    db: { url: envOrThrow("DB_URL"),
        migrationConfig: migrationConfig,
    },
    platform: process.env.PLATFORM || "production",
    SECRET: process.env.JWT_SECRET,
    POLKA_KEY: process.env.POLKA_KEY
};
