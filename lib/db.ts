import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS van_ban (
  id TEXT PRIMARY KEY,
  so_hieu TEXT NOT NULL,
  loai TEXT NOT NULL,
  ten TEXT NOT NULL,
  co_quan TEXT,
  linh_vuc TEXT NOT NULL,
  ngay_ban_hanh TEXT,
  ngay_hieu_luc TEXT NOT NULL,
  ngay_het_hieu_luc TEXT,
  het_hieu_luc_mot_phan INTEGER NOT NULL DEFAULT 0,
  la_cong_van INTEGER NOT NULL DEFAULT 0,
  ghi_chu TEXT,
  nguon TEXT NOT NULL,
  nguon_url TEXT,
  noi_dung_tom_tat INTEGER NOT NULL DEFAULT 0,
  da_co_toan_van INTEGER NOT NULL DEFAULT 0,
  cap_nhat_luc TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS dieu_khoan (
  id TEXT PRIMARY KEY,
  van_ban_id TEXT NOT NULL REFERENCES van_ban(id) ON DELETE CASCADE,
  thu_tu INTEGER NOT NULL,
  so_dieu TEXT,
  tieu_de TEXT NOT NULL,
  noi_dung TEXT NOT NULL,
  hieu_luc_tu TEXT,
  hieu_luc_den TEXT
);
CREATE INDEX IF NOT EXISTS idx_dieu_khoan_vb ON dieu_khoan(van_ban_id, thu_tu);

CREATE TABLE IF NOT EXISTS quan_he (
  tu_van_ban TEXT NOT NULL REFERENCES van_ban(id) ON DELETE CASCADE,
  den_van_ban TEXT NOT NULL,
  loai TEXT NOT NULL,
  PRIMARY KEY (tu_van_ban, den_van_ban, loai)
);

CREATE VIRTUAL TABLE IF NOT EXISTS dieu_khoan_fts USING fts5(
  tieu_de, noi_dung, ten_van_ban, so_hieu,
  dieu_khoan_id UNINDEXED,
  tokenize = 'unicode61 remove_diacritics 2'
);
`;

let instance: Database.Database | null = null;

export function moDb(dbPath?: string): Database.Database {
  const file = dbPath ?? process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "phaply.db");
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(SCHEMA);
  return db;
}

export function db(): Database.Database {
  if (!instance) instance = moDb();
  return instance;
}
