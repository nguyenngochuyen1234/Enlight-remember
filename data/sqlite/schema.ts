// src/data/sqlite/schema.ts
import { dbPromise } from "./db";

export const initDatabase = async () => {
  const db = await dbPromise;

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS folders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      color TEXT NOT NULL,
      icon TEXT NOT NULL,
      created_at INTEGER,
      updated_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS words (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      word TEXT NOT NULL,
      definition TEXT NOT NULL,
      ipa TEXT,
      example TEXT,
      image_uri TEXT,
      audio_uri TEXT,
      folder_id INTEGER,
      status INTEGER DEFAULT 0,
      study_time INTEGER,
      created_at INTEGER,
      updated_at INTEGER,
      FOREIGN KEY (folder_id) REFERENCES folders (id)
    );
  `);
};
