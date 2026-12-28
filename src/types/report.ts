export interface IngestReport {
  startedAt: string;
  finishedAt: string;
  loaded: string[];
  ignored: { id: string; duplicateOf: string }[];
}
