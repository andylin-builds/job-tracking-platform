import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client";

// 取得 .env 的資料庫連線字串
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
}

// 建立 adapter
const adapter = new PrismaPg({ connectionString });

// 建立並匯出 Prisma Client
export const prisma = new PrismaClient({ adapter });
