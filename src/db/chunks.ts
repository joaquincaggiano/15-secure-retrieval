import type { Queryable } from "./client.js";
import type { CanonicalDocument } from "../types/canonical-document.js";
import type { Section } from "../helpers/split-by-headings.js";

/** Borra los chunks de un documento e inserta los nuevos */
export async function replaceChunks(
  db: Queryable,
  doc: CanonicalDocument,
  sections: Section[],
  embeddings: number[][],
): Promise<void> {
  await db.query("DELETE FROM chunks WHERE canonical_id = $1", [doc.id]);
  await db.query(
    `INSERT INTO chunks (canonical_id, section, chunk_text, embedding, allowed_groups)
     SELECT $1, c.section, c.chunk_text, c.embedding::vector, $2::text[]
     FROM unnest($3::text[], $4::text[], $5::text[]) AS c (section, chunk_text, embedding)`,
    [
      doc.id,
      doc.allowedGroups,
      sections.map((s) => s.section),
      sections.map((s) => s.text),
      embeddings.map((e) => JSON.stringify(e)),
    ],
  );
}

/** Copia los permisos del documento a sus chunks, sin tocar los embeddings */
export async function updateChunkGroups(
  db: Queryable,
  canonicalId: string,
  allowedGroups: string[],
): Promise<void> {
  await db.query(
    "UPDATE chunks SET allowed_groups = $2 WHERE canonical_id = $1",
    [canonicalId, allowedGroups],
  );
}
