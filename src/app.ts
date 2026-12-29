import { readFile, writeFile } from "node:fs/promises";
import { findDuplicate, upsertDocument } from "./db/canonical-documents.js";
import { initSchema, pool } from "./db/client.js";
import { indexDocument } from "./helpers/index-document.js";
import { findNearDuplicates } from "./helpers/near-duplicates.js";
import { readSource } from "./helpers/read-source.js";
import { saveBronze } from "./helpers/save-bronze.js";
import { toCanonicalDocument } from "./helpers/to-canonical-document.js";
import type { CanonicalDocument } from "./types/canonical-document.js";
import type { IngestReport } from "./types/report.js";
import type { Source } from "./types/source.js";

async function main() {
  try {
    await initSchema();
    const sources: Source[] = JSON.parse(
      await readFile("sources.json", "utf-8"),
    );

    const report: IngestReport = {
      startedAt: new Date().toISOString(),
      finishedAt: "",
      loaded: [],
      ignored: [],
      nearDuplicates: [],
    };
    const loadedDocuments: CanonicalDocument[] = [];
    let newChunks = 0;

    // En orden y de uno en uno: de dos duplicados se queda el primero
    for (const source of sources) {
      const raw = await readSource(source);
      await saveBronze(source.id, raw);
      const document = toCanonicalDocument(source, raw);

      const duplicateOf = await findDuplicate(document);
      if (duplicateOf) {
        report.ignored.push({ id: document.id, duplicateOf });
        continue;
      }

      await upsertDocument(document);
      newChunks += await indexDocument(document);
      report.loaded.push(document.id);
      loadedDocuments.push(document);
    }

    // Solo se informan: los dos documentos se conservan
    report.nearDuplicates = findNearDuplicates(loadedDocuments);
    report.finishedAt = new Date().toISOString();
    await writeFile("informe.json", `${JSON.stringify(report, null, 2)}\n`);
    console.log(report);
    console.log(`Chunks nuevos: ${newChunks}`);
  } finally {
    await pool.end();
  }
}

await main();
