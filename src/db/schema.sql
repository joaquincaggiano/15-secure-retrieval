CREATE TABLE IF NOT EXISTS canonical_documents (
  id             TEXT PRIMARY KEY,
  source         TEXT NOT NULL,
  title          TEXT NOT NULL,
  text           TEXT NOT NULL,
  updated_at     TIMESTAMPTZ NOT NULL,
  allowed_groups TEXT[] NOT NULL
);


ALTER TABLE canonical_documents ADD COLUMN IF NOT EXISTS fingerprint TEXT;

CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS chunks (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  canonical_id   TEXT NOT NULL REFERENCES canonical_documents (id) ON DELETE CASCADE,
  section        TEXT NOT NULL,
  chunk_text     TEXT NOT NULL,
  embedding      VECTOR(1024) NOT NULL,
  allowed_groups TEXT[] NOT NULL,
  tsv            TSVECTOR GENERATED ALWAYS AS (to_tsvector('spanish', chunk_text)) STORED
);

CREATE INDEX IF NOT EXISTS chunks_tsv_idx ON chunks USING gin (tsv);
