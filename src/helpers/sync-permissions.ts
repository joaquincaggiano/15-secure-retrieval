import { updateChunkGroups } from "../db/chunks.js";
import { withTransaction } from "../db/client.js";

/** Cambia los permisos del documento y de todos sus chunks a la vez */
export async function syncPermissions(
  canonicalId: string,
  allowedGroups: string[],
): Promise<void> {
  await withTransaction(async (client) => {
    const { rowCount } = await client.query(
      "UPDATE canonical_documents SET allowed_groups = $2 WHERE id = $1",
      [canonicalId, allowedGroups],
    );
    if (!rowCount) throw new Error(`No existe el documento ${canonicalId}`);

    await updateChunkGroups(client, canonicalId, allowedGroups);
  });
}
