import { createHash } from "node:crypto";
import { normalizeText } from "./normalize-text.js";

/** SHA-256 del contenido normalizado. No incluye el origen ni el id */
export function fingerprint(text: string): string {
  return createHash("sha256").update(normalizeText(text)).digest("hex");
}
