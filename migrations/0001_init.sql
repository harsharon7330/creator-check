-- Creator Check schema.
-- Rule: there is no score, rating, rank or verdict column anywhere. Facts are sourced statements.

CREATE TABLE creators (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  slug          TEXT NOT NULL UNIQUE,
  name          TEXT NOT NULL,
  name_hi       TEXT,
  followers     TEXT,                       -- display text, e.g. "1.2M"
  sebi_reg_no   TEXT,                       -- links to sebi_registry when registered
  is_sample     INTEGER NOT NULL DEFAULT 0, -- 1 = fictional sample creator
  status        TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','hidden')),
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE creator_handles (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  creator_id  INTEGER NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  platform    TEXT NOT NULL CHECK (platform IN ('instagram','youtube','x','telegram','facebook','linkedin','website','other')),
  handle      TEXT NOT NULL,               -- stored lower-case, without @
  UNIQUE (platform, handle)
);
CREATE INDEX idx_handles_handle ON creator_handles(handle);

CREATE TABLE sources (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  title         TEXT NOT NULL,
  url           TEXT,
  publisher     TEXT,
  kind          TEXT NOT NULL CHECK (kind IN ('sebi_list','creator_post','bio_link','parrva','news','other')),
  retrieved_on  TEXT NOT NULL,             -- YYYY-MM-DD
  notes         TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE facts (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  creator_id   INTEGER NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  kind         TEXT NOT NULL CHECK (kind IN ('registration','paid_posts','earnings','past_calls')),
  headline_en  TEXT NOT NULL,
  detail_en    TEXT NOT NULL,
  short_en     TEXT,                       -- short label for preview cards
  headline_hi  TEXT,
  detail_hi    TEXT,
  source_id    INTEGER NOT NULL REFERENCES sources(id),
  checked_on   TEXT NOT NULL,              -- YYYY-MM-DD
  status       TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published','hidden')),
  updated_at   TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (creator_id, kind)
);

CREATE TABLE sebi_registry (
  reg_no          TEXT PRIMARY KEY,
  type            TEXT NOT NULL CHECK (type IN ('IA','RA')),
  name            TEXT NOT NULL,
  name_norm       TEXT NOT NULL,
  email           TEXT,
  contact_person  TEXT,
  address         TEXT,
  validity        TEXT,
  first_seen      TEXT NOT NULL DEFAULT (datetime('now')),
  last_seen       TEXT NOT NULL DEFAULT (datetime('now')),
  active          INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX idx_sebi_name ON sebi_registry(name_norm);

CREATE TABLE import_runs (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  cycle_id     TEXT NOT NULL,
  type         TEXT NOT NULL,
  pages        TEXT,                       -- e.g. "0-29"
  records      INTEGER NOT NULL DEFAULT 0,
  total        INTEGER,
  status       TEXT NOT NULL CHECK (status IN ('ok','error','cycle_done')),
  error        TEXT,
  started_at   TEXT NOT NULL DEFAULT (datetime('now')),
  finished_at  TEXT
);

CREATE TABLE suggestions (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  query          TEXT NOT NULL,
  link           TEXT,
  note           TEXT,
  status         TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','accepted','rejected')),
  reviewer_note  TEXT,
  creator_id     INTEGER REFERENCES creators(id),
  reviewed_by    INTEGER REFERENCES admins(id),
  reviewed_at    TEXT,
  created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE corrections (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  kind          TEXT NOT NULL CHECK (kind IN ('error','takedown')),
  creator_id    INTEGER REFERENCES creators(id),
  creator_name  TEXT,
  fact_kind     TEXT CHECK (fact_kind IN ('registration','paid_posts','earnings','past_calls','other')),
  message       TEXT NOT NULL,
  contact       TEXT,                      -- optional email or phone typed by the reporter
  is_creator    INTEGER NOT NULL DEFAULT 0,
  upload_key    TEXT,                      -- R2 key of an optional screenshot
  status        TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_review','resolved','rejected')),
  resolution    TEXT,
  reviewed_by   INTEGER REFERENCES admins(id),
  reviewed_at   TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE glossary (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  term        TEXT NOT NULL UNIQUE,
  term_hi     TEXT,
  meaning_en  TEXT NOT NULL,
  meaning_hi  TEXT,
  aliases     TEXT,                        -- comma-separated extra spellings to match in posts
  sort        INTEGER NOT NULL DEFAULT 100
);

CREATE TABLE admins (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  email          TEXT NOT NULL UNIQUE,
  name           TEXT NOT NULL,
  password_hash  TEXT NOT NULL,
  role           TEXT NOT NULL DEFAULT 'moderator' CHECK (role IN ('admin','moderator')),
  active         INTEGER NOT NULL DEFAULT 1,
  last_login     TEXT,
  created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE audit_log (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_id   INTEGER REFERENCES admins(id),
  action     TEXT NOT NULL,
  entity     TEXT NOT NULL,
  entity_id  TEXT,
  before     TEXT,
  after      TEXT,
  at         TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_audit_at ON audit_log(at);
