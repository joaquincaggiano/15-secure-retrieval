import type { CanonicalDocument } from "../types/canonical-document.js";
import { pool, type Queryable } from "./client.js";

export async function upsertDocument(
  db: Queryable,
  doc: CanonicalDocument,
): Promise<void> {
  await db.query(
    `INSERT INTO canonical_documents (id, source, title, text, updated_at, allowed_groups, fingerprint)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (id) DO UPDATE SET
       source = EXCLUDED.source,
       title = EXCLUDED.title,
       text = EXCLUDED.text,
       updated_at = EXCLUDED.updated_at,
       allowed_groups = EXCLUDED.allowed_groups,
       fingerprint = EXCLUDED.fingerprint`,
    [
      doc.id,
      doc.source,
      doc.title,
      doc.text,
      doc.updatedAt,
      doc.allowedGroups,
      doc.fingerprint,
    ],
  );
}

export async function findDuplicate(
  doc: CanonicalDocument,
): Promise<string | undefined> {
  const { rows } = await pool.query<{ id: string }>(
    "SELECT id FROM canonical_documents WHERE fingerprint = $1 AND id <> $2 LIMIT 1",
    [doc.fingerprint, doc.id],
  );
  return rows[0]?.id;
}

/** Huella con la que está guardado el documento, si ya existe */
export async function findStoredFingerprint(
  id: string,
): Promise<string | undefined> {
  const { rows } = await pool.query<{ fingerprint: string }>(
    "SELECT fingerprint FROM canonical_documents WHERE id = $1",
    [id],
  );
  return rows[0]?.fingerprint;
}
