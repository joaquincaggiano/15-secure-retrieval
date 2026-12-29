import { pool } from "../db/client.js";
import { embed } from "../embeddings/embeddings.js";
import type { SearchResult } from "../types/search-result.js";

/** Búsqueda densa (coseno) entre los chunks que el usuario puede ver */
export async function searchChunks(
  question: string,
  userGroups: string[],
  k: number,
): Promise<SearchResult[]> {
  const [embedding] = await embed([question]);

  // El filtro va en el WHERE: el top-k sale solo de los chunks permitidos
  const { rows } = await pool.query<SearchResult>(
    `SELECT canonical_id AS "canonicalId",
            section,
            chunk_text AS "chunkText",
            1 - (embedding <=> $1::vector) AS score
     FROM chunks
     WHERE allowed_groups && $2::text[]
     ORDER BY embedding <=> $1::vector
     LIMIT $3`,
    [JSON.stringify(embedding), userGroups, k],
  );
  return rows;
}
