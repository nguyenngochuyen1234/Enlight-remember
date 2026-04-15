// src/data/sqlite/folder.sqlite.ts
import { Folder } from "../types/folder.type";
import { dbPromise } from "./db";

export const createFolder = async (
  name: string,
  color: string,
  icon: string,
): Promise<void> => {
  const db = await dbPromise;

  await db.runAsync(
    `
    INSERT INTO folders (name, color, icon, created_at)
    VALUES (?, ?, ?, ?)
    `,
    [name, color, icon, Date.now()],
  );
};
export const getFolders = async (): Promise<Folder[]> => {
  const db = await dbPromise;

  return await db.getAllAsync<Folder>(
    `
    SELECT f.*, COUNT(w.id) as wordCount 
    FROM folders f
    LEFT JOIN words w ON f.id = w.folder_id
    GROUP BY f.id
    ORDER BY f.created_at DESC
    `,
  );
};
export const updateFolder = async (
  id: number,
  name: string,
  color: string,
  icon: string,
): Promise<void> => {
  const db = await dbPromise;

  await db.runAsync(
    `
    UPDATE folders 
    SET name = ?, color = ?, icon = ?, updated_at = ?
    WHERE id = ?
    `,
    [name, color, icon, Date.now(), id],
  );
};

export const deleteFolder = async (id: number): Promise<void> => {
  const db = await dbPromise;

  // Manual cleanup of words in the folder since cascade is not in schema
  await db.runAsync(`DELETE FROM words WHERE folder_id = ?`, [id]);
  await db.runAsync(`DELETE FROM folders WHERE id = ?`, [id]);
};
