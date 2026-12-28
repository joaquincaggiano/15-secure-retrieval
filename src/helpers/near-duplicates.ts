import { normalizeText } from "./normalize-text.js";

/** Conjunto de todas las secuencias de k palabras seguidas del texto */
export function shingles(text: string, k: number): Set<string> {
  const words = normalizeText(text).split(/\s+/).filter(Boolean);
  if (words.length === 0) return new Set();

  const result = new Set<string>();
  // Un texto de menos de k palabras cuenta como un único shingle
  for (let i = 0; i <= Math.max(words.length - k, 0); i++) {
    result.add(words.slice(i, i + k).join(" "));
  }
  return result;
}

/** Shingles en común entre shingles totales: de 0 (nada) a 1 (idénticos) */
export function jaccard(a: Set<string>, b: Set<string>): number {
  let shared = 0;
  for (const item of a) if (b.has(item)) shared++;

  const total = a.size + b.size - shared;
  return total === 0 ? 0 : shared / total;
}

/** Compara todos los documentos entre sí y devuelve los pares casi iguales */
export function findNearDuplicates(
  documents: { id: string; text: string }[],
  k = 5,
  threshold = 0.9,
) {
  const sets = documents.map(({ id, text }) => ({
    id,
    set: shingles(text, k),
  }));

  return sets.flatMap((first, i) =>
    sets.slice(i + 1).flatMap((second) => {
      const similarity = jaccard(first.set, second.set);
      return similarity >= threshold
        ? [{ a: first.id, b: second.id, similarity }]
        : [];
    }),
  );
}
