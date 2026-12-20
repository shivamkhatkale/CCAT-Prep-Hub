-- CCAT Prep Hub schema (SQLite / Turso). Apply with: npm run init-db
CREATE TABLE IF NOT EXISTS students (
  id        TEXT PRIMARY KEY,
  username  TEXT NOT NULL,
  data      TEXT NOT NULL,          -- JSON: name, salt, hash, created, disabled, sess{...}
  created   INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS students_username_uq ON students (lower(username));
CREATE TABLE IF NOT EXISTS progress (
  id        TEXT PRIMARY KEY,       -- = students.id
  data      TEXT NOT NULL,          -- JSON progress document
  updated   INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS admin (
  k         TEXT PRIMARY KEY,       -- 'sess' = admin session document
  data      TEXT NOT NULL
);
