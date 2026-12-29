import { hasChunks, insertChunks } from "../db/chunks.js";
import { embed } from "../embeddings/embeddings.js";
import type { CanonicalDocument } from "../types/canonical-document.js";
import { splitByHeadings } from "./split-by-headings.js";

/** Genera los chunks de un documento que aún no los tiene. Devuelve cuántos */
export async function indexDocument(doc: CanonicalDocument): Promise<number> {
  if (await hasChunks(doc.id)) return 0;

  const sections = splitByHeadings(doc.text);
  if (sections.length === 0) return 0;

  // El título del documento da contexto a las secciones al generar el embedding
  const embeddings = await embed(
    sections.map((s) => `${doc.title}\n\n${s.text}`),
  );
  await insertChunks(doc, sections, embeddings);
  return sections.length;
}
