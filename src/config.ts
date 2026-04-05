
import { loadEnvFile } from 'node:process';
loadEnvFile();
import type { MigrationConfig } from "drizzle-orm/migrator";
if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in .env file");
}

const migrationConfig: MigrationConfig = {
  migrationsFolder: "./src/db/migrations",
};
type DBConfig={
  url: string;
migrationConfig: MigrationConfig
}

type APIConfig = {
  fileserverHits: number;
   db:DBConfig;
   platform:string;
   SECRET:string;
    POLKA_KEY:string;

};
function envOrThrow(key:string):string{
  const value= process.env[key];
  if(!value){
    throw new Error (`Missing environment variable: ${key}`);
  }
  return value;
}
export  const config: APIConfig ={
    fileserverHits:0,
   db:{url:envOrThrow("DB_URL"),
    migrationConfig:migrationConfig,
   },
   platform:process.env.PLATFORM || "production",
   SECRET:process.env.JWT_SECRET,
   POLKA_KEY:process.env.POLKA_KEY!

   

};
