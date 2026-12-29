export interface SearchResult {
  canonicalId: string;
  section: string;
  chunkText: string;
  /** Cuanto más alto, más relevante */
  score: number;
}
