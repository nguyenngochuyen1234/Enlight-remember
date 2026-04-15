import { Word } from "../types/word.type";
import { dbPromise } from "./db";

export const createWord = async (wordData: Omit<Word, "id" | "created_at" | "updated_at">): Promise<void> => {
  const db = await dbPromise;
  
  // Initialize study_time to current time for new words (status 0)
  const now = Date.now();

  await db.runAsync(
    `
    INSERT INTO words (word, definition, ipa, example, image_uri, audio_uri, folder_id, status, study_time, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      wordData.word,
      wordData.definition,
      wordData.ipa || null,
      wordData.example || null,
      wordData.image_uri || null,
      wordData.audio_uri || null,
      wordData.folder_id || null,
      0, // Always start with status 0
      now, // Set study_time to current time
      now,
      now,
    ],
  );
};

export const getWordsToStudy = async (folderId: number): Promise<Word[]> => {
  const db = await dbPromise;

  if (folderId === 0) {
    return await db.getAllAsync<Word>(
      `SELECT * FROM words WHERE status = 0 ORDER BY created_at ASC`
    );
  }

  return await db.getAllAsync<Word>(
    `SELECT * FROM words WHERE folder_id = ? AND status = 0 ORDER BY created_at ASC`,
    [folderId]
  );
};

export const getWordsByFolder = async (folderId: number): Promise<Word[]> => {
  const db = await dbPromise;

  return await db.getAllAsync<Word>(
    `SELECT * FROM words WHERE folder_id = ? ORDER BY created_at DESC`,
    [folderId]
  );
};

export const getAllWords = async (): Promise<Word[]> => {
  const db = await dbPromise;

  return await db.getAllAsync<Word>(
    `SELECT * FROM words ORDER BY created_at DESC`
  );
};

export const deleteWord = async (id: number): Promise<void> => {
  const db = await dbPromise;
  await db.runAsync(`DELETE FROM words WHERE id = ?`, [id]);
};

export const bulkDeleteWords = async (ids: number[]): Promise<void> => {
  const db = await dbPromise;
  if (ids.length === 0) return;
  const placeholders = ids.map(() => "?").join(",");
  await db.runAsync(`DELETE FROM words WHERE id IN (${placeholders})`, ids);
};
export const getWordsByIds = async (ids: number[]): Promise<Word[]> => {
  const db = await dbPromise;
  if (ids.length === 0) return [];
  const placeholders = ids.map(() => "?").join(",");
  return await db.getAllAsync<Word>(
    `SELECT * FROM words WHERE id IN (${placeholders})`,
    ids
  );
};

export const getWordById = async (id: number): Promise<Word | null> => {
  const db = await dbPromise;
  return await db.getFirstAsync<Word>(
    `SELECT * FROM words WHERE id = ?`,
    [id]
  );
};
export const updateWord = async (id: number, wordData: Partial<Omit<Word, "id" | "created_at" | "updated_at">>): Promise<void> => {
  const db = await dbPromise;

  const sets: string[] = [];
  const args: any[] = [];

  Object.entries(wordData).forEach(([key, value]) => {
    sets.push(`${key} = ?`);
    args.push(value);
  });

  if (sets.length === 0) return;

  sets.push(`updated_at = ?`);
  args.push(Date.now());
  args.push(id);

  await db.runAsync(
    `UPDATE words SET ${sets.join(", ")} WHERE id = ?`,
    args
  );
};

export const updateOverdueWords = async (): Promise<void> => {
  const db = await dbPromise;
  const now = Date.now();
  
  // Set study_time to now if it's in the past and status > 0
  // (status 0 is for "New" words which might not have a strict study schedule yet,
  // but usually study_time is set for them too. However, the user's logic 
  // seems to target those already in the learning loop).
  await db.runAsync(
    `UPDATE words SET study_time = ?, updated_at = ? WHERE study_time < ? AND status > 0`,
    [now, now, now]
  );
};
