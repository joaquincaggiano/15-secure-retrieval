// Guion opcional, espacios de ancho cero, marcas de dirección y BOM
const INVISIBLE_REGEX = /[\u00AD\u200B-\u200F\u2060\uFEFF]/g;

export function normalizeText(text: string): string {
  return (
    text
      .replace(/\r\n?/g, "\n")
      // Palabra cortada al final de la línea: "devolu-\nción" o con guion opcional
      .replace(/\u00AD[ \t]*\n[ \t]*/g, "")
      .replace(/(\p{L})-[ \t]*\n[ \t]*(?=\p{Ll})/gu, "$1")
      .replace(INVISIBLE_REGEX, "")
      // Tabuladores: al principio de línea conservan la sangría de Markdown
      .replace(/^\t+/gm, (tabs) => "    ".repeat(tabs.length))
      .replace(/\t/g, " ")
      // Espacios múltiples (incluido el de no separación), salvo la sangría
      .replace(/\u00A0/g, " ")
      .replace(/(?<=\S) {2,}/g, " ")
      .replace(/ +$/gm, "")
      // Como mucho una línea en blanco entre párrafos
      .replace(/\n{3,}/g, "\n\n")
      .trim()
  );
}
