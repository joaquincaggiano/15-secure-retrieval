import "dotenv/config";
import { readFile } from "node:fs/promises";
import pg from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("Falta DATABASE_URL en el .env");

export const pool = new pg.Pool({ connectionString });

export type Queryable = pg.Pool | pg.PoolClient;

export async function initSchema(): Promise<void> {
  const sql = await readFile(
    new URL("./schema.sql", import.meta.url),
    "utf-8",
  );
  await pool.query(sql);
}

/** Ejecuta las consultas en una transacción: o se aplican todas o ninguna */
export async function withTransaction(
  work: (client: pg.PoolClient) => Promise<void>,
): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await work(client);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
