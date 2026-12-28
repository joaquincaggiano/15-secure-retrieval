import { readFile, stat } from "node:fs/promises";
import { extname } from "node:path";
import type { RawData, Source } from "../types/source.js";
import { maskPersonalData } from "./mask-personal-data.js";

export interface Ticket {
  id: string;
  product: string;
  status: string;
  updatedAt: string;
  messages: { author: string; text: string }[];
}

/** Lee una fuente y enmascara los datos personales antes de devolverla */
export async function readSource(source: Source): Promise<RawData> {
  const file = await readFile(source.path, "utf-8");

  if (source.origin === "tickets") {
    const tickets: Ticket[] = JSON.parse(file);
    const ticket = tickets.find(({ id }) => id === source.id);
    if (!ticket)
      throw new Error(`No existe el ticket ${source.id} en ${source.path}`);

    return {
      content: maskPersonalData(JSON.stringify(ticket, null, 2)),
      extension: ".json",
      updatedAt: ticket.updatedAt,
    };
  }

  const { mtime } = await stat(source.path);
  return {
    content: maskPersonalData(file),
    extension: extname(source.path),
    updatedAt: mtime.toISOString(),
  };
}
