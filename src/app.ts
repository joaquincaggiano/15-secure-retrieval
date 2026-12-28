import { readFile } from "node:fs/promises";
import { upsertDocument } from "./db/canonical-documents.js";
import { initSchema, pool } from "./db/client.js";
import { readSource } from "./helpers/read-source.js";
import { saveBronze } from "./helpers/save-bronze.js";
import { toCanonicalDocument } from "./helpers/to-canonical-document.js";
import type { Source } from "./types/source.js";

async function main() {
  try {
    await initSchema();
    const sources: Source[] = JSON.parse(
      await readFile("sources.json", "utf-8"),
    );

    for (const source of sources) {
      const raw = await readSource(source);
      await saveBronze(source.id, raw);
      await upsertDocument(toCanonicalDocument(source, raw));
    }

    console.log(`Documentos cargados: ${sources.length}`);
  } finally {
    await pool.end();
  }
}

await main();
