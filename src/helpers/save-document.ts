import {
  findStoredFingerprint,
  upsertDocument,
} from "../db/canonical-documents.js";
import { replaceChunks, updateChunkGroups } from "../db/chunks.js";
import { withTransaction } from "../db/client.js";
import { embed } from "../embeddings/embeddings.js";
import type { CanonicalDocument } from "../types/canonical-document.js";
import { splitByHeadings } from "./split-by-headings.js";

/**
 * Guarda el documento. Solo si su contenido cambió, regenera sus chunks.
 * Devuelve cuántos chunks se generaron.
 */
export async function saveDocument(doc: CanonicalDocument): Promise<number> {
  const changed = (await findStoredFingerprint(doc.id)) !== doc.fingerprint;
  const sections = changed ? splitByHeadings(doc.text) : [];

  // Los embeddings se piden antes, para no tener la transacción abierta
  const embeddings = sections.length
    ? await embed(sections.map((s) => `${doc.title}\n\n${s.text}`))
    : [];

  await withTransaction(async (client) => {
    await upsertDocument(client, doc);
    if (changed) await replaceChunks(client, doc, sections, embeddings);
    else await updateChunkGroups(client, doc.id, doc.allowedGroups);
  });

  return sections.length;
}
