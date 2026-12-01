import { execSync } from "node:child_process";
import path from "node:path";
import { config as loadEnv } from "dotenv";
import { Client } from "pg";

loadEnv({ quiet: true, path: path.resolve(process.cwd(), "..", "..", ".env") });

const connectionString = process.env.DATABASE_URL;

async function waitForAllServices(): Promise<void> {
  const maxAttempts = 30;
  const intervalMs = 500;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const client = new Client({ connectionString });

    try {
      await client.connect();
      await client.end();
      return;
    } catch {
      await client.end().catch(() => undefined);
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
  }

  throw new Error(
    "Banco de dados sem resposta, verifique se os serviços estão de pé",
  );
}

async function clearDatabase(): Promise<void> {
  const client = new Client({ connectionString });
  await client.connect();

  try {
    const { rows } = await client.query<{ tablename: string }>(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename<>'_prisma_migrations';`,
    );

    if (rows.length == 0) return;

    const tables = rows.map((row) => `"${row.tablename}"`).join(", ");
    await client.query(`TRUNCATE TABLE ${tables} RESTART IDENTITY CASCADE;`);
  } finally {
    await client.end();
  }
}

function runPendingMigrations(): void {
  execSync("npm run prisma:migrate:deploy", { stdio: "inherit" });
}

const orchestator = {
  waitForAllServices,
  clearDatabase,
  runPendingMigrations,
};

export default orchestator;
