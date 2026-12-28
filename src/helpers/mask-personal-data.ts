const EMAIL_REGEX = /[\p{L}\d._%+-]+@[\p{L}\d-]+(?:\.[\p{L}\d-]+)+/gu;

// 8 cifras y una letra, con o sin puntos y guion: 12345678Z, 12.345.678-Z
const DNI_REGEX = /(?<![\p{L}\d])\d{2}\.?\d{3}\.?\d{3}-?[A-Z](?![\p{L}\d])/giu;

// Teléfonos españoles de 9 cifras, con o sin prefijo (+34 / 0034) y con
// espacios, puntos o guiones entre las cifras.
const PHONE_REGEX =
  /(?<![\p{L}\d])(?:(?:\+|00)34[\s.-]?)?[6789]\d(?:[\s.-]?\d){7}(?!\d)/gu;

export function maskPersonalData(text: string): string {
  return text
    .replace(EMAIL_REGEX, "[EMAIL]")
    .replace(DNI_REGEX, "[DNI]")
    .replace(PHONE_REGEX, "[TELEFONO]");
}
