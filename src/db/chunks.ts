import type { CanonicalDocument } from "../types/canonical-document.js";
import type { Section } from "../helpers/split-by-headings.js";
import { pool } from "./client.js";

export async function hasChunks(canonicalId: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    "SELECT 1 FROM chunks WHERE canonical_id = $1 LIMIT 1",
    [canonicalId],
  );
  return Boolean(rowCount);
}

/** Inserta todos los chunks de un documento en una sola sentencia */
export async function insertChunks(
  doc: CanonicalDocument,
  sections: Section[],
  embeddings: number[][],
): Promise<void> {
  await pool.query(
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
