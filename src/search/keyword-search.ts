import { pool } from "../db/client.js";
import type { SearchResult } from "../types/search-result.js";

/** Búsqueda por palabras clave entre los chunks que el usuario puede ver */
export async function keywordSearch(
  question: string,
  userGroups: string[],
  k: number,
): Promise<SearchResult[]> {
  // plainto_tsquery une las palabras con AND; se cambia a OR para que
  // una pregunta larga encuentre algo
  const { rows } = await pool.query<SearchResult>(
    `SELECT canonical_id AS "canonicalId",
            section,
            chunk_text AS "chunkText",
            ts_rank(tsv, query) AS score
     FROM chunks,
          to_tsquery('spanish', replace(plainto_tsquery('spanish', $1)::text, '&', '|')) AS query
     WHERE tsv @@ query
       AND allowed_groups && $2::text[]
     ORDER BY score DESC
     LIMIT $3`,
    [question, userGroups, k],
  );
  return rows;
}
