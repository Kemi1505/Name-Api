import "reflect-metadata";
import dotenv from "dotenv";
import { DataSource } from "typeorm";
import { Profile } from "./entities/Profile";

dotenv.config()
export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432"),
  username: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  synchronize: true, // Auto-create tables (disable in production)
  logging: false,
  entities: [Profile],
  ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
  extra: {
    max: 1,  // Keep connection count low for the free tier
  },
  migrations: [],
  subscribers: [],
  // extra: {
  //   max: 20,               // connection pool size
  //   connectionTimeoutMillis: 5000,
  // },
});