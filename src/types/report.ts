export interface IngestReport {
  startedAt: string;
  finishedAt: string;
  loaded: string[];
  ignored: {
    id: string;
    duplicateOf: string;
  }[];
  nearDuplicates: {
    a: string;
    b: string;
    similarity: number;
  }[];
}
