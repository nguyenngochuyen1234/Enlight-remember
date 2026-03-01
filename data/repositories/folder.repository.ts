import { Folder } from "../types/folder.type";

export interface FolderRepository {
  getAll(): Promise<Folder[]>;
  insert(folder: Folder): Promise<void>;
  update(folder: Folder): Promise<void>;
  remove(id: string): Promise<void>;
}
