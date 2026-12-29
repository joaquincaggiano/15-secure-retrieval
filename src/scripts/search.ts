import { pool } from "../db/client.js";
import { keywordSearch } from "../search/keyword-search.js";
import { searchChunks } from "../search/search-chunks.js";

// Uso: npm run search -- "pregunta" employees,executives
const [question, groups = "employees"] = process.argv.slice(2);
if (!question) throw new Error('Uso: npm run search -- "pregunta" [grupos]');

try {
  const groupList = groups.split(",");
  const searches = [
    ["Búsqueda densa", searchChunks],
    ["Búsqueda por palabras clave", keywordSearch],
  ] as const;

  for (const [name, search] of searches) {
    const results = await search(question, groupList, 3);

    console.log(`\n${name} [${groups}]`);
    if (results.length === 0) console.log("(sin resultados)");
    for (const [i, r] of results.entries()) {
      console.log(`${i + 1}. ${r.score.toFixed(3)}  ${r.canonicalId} › ${r.section}`);
    }
  }
} finally {
  await pool.end();
}
