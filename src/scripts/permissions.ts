import { pool } from "../db/client.js";
import { syncPermissions } from "../helpers/sync-permissions.js";

// Uso: npm run permissions -- drive-bandas-salariales employees
const [canonicalId, groups] = process.argv.slice(2);
if (!canonicalId || !groups)
  throw new Error("Uso: npm run permissions -- <id> <grupo1,grupo2>");

try {
  await syncPermissions(canonicalId, groups.split(","));
  console.log(`${canonicalId}: ${groups}`);
} finally {
  await pool.end();
}
