import type { CanonicalDocument } from "../types/canonical-document.js";
import type { RawData, Source } from "../types/source.js";
import { fingerprint } from "./fingerprint.js";
import { normalizeText } from "./normalize-text.js";
import type { Ticket } from "./read-source.js";

function fromMarkdown(source: Source, markdown: string) {
  const title = markdown.match(/^# (.+)$/m)?.[1]?.trim() ?? source.id;
  return { title, text: markdown };
}

// Sin títulos Markdown: cada ticket es un único chunk
function fromTicket(json: string) {
  const ticket: Ticket = JSON.parse(json);
  const conversation = ticket.messages
    .map((m) => `**${m.author}:** ${m.text}`)
    .join("\n\n");

  return {
    title: `Ticket ${ticket.id}: ${ticket.product}`,
    text: `**Producto:** ${ticket.product}\n**Estado:** ${ticket.status}\n\n${conversation}`,
  };
}

export function toCanonicalDocument(
  source: Source,
  raw: RawData,
): CanonicalDocument {
  const { title, text: rawText } =
    source.origin === "tickets"
      ? fromTicket(raw.content)
      : fromMarkdown(source, raw.content);
  const text = normalizeText(rawText);

  return {
    id: source.id,
    source: source.path,
    title,
    text,
    updatedAt: raw.updatedAt,
    allowedGroups: source.allowedGroups,
    fingerprint: fingerprint(text),
  };
}
