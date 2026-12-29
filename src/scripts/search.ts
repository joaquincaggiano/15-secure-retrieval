import { pool } from "../db/client.js";
import { searchChunks } from "../search/search-chunks.js";

// Uso: npm run search -- "pregunta" employees,executives
const [question, groups = "employees"] = process.argv.slice(2);
if (!question) throw new Error('Uso: npm run search -- "pregunta" [grupos]');

try {
  const results = await searchChunks(question, groups.split(","), 3);

  console.log(`\nBúsqueda densa [${groups}]`);
  for (const [i, r] of results.entries()) {
    console.log(`${i + 1}. ${r.score.toFixed(3)}  ${r.canonicalId} › ${r.section}`);
  }
} finally {
  await pool.end();
}
