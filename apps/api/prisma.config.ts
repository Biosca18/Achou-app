import path from "path";
import dotenv from "dotenv";
import { defineConfig, env } from "prisma/config";

dotenv.config({ quiet: true, path: path.resolve(__dirname, "../../.env") });

export default defineConfig({
  schema: "../../infra/prisma/schema.prisma",
  migrations: {
    path: "../../infra/prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
