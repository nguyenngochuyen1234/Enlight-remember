import { createFolder, deleteFolder, getFolders, updateFolder } from "@/data/sqlite/folder.sqlite";
import { Folder } from "@/data/types/folder.type";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

export const useFolders = () => {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [loading, setLoading] = useState(false);

  const loadFolders = async () => {
    setLoading(true);
    const data = await getFolders();
    setFolders(data);
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadFolders();
    }, []),
  );

  const addFolder = async (name: string, color: string, icon: string) => {
    await createFolder(name, color, icon);
    await loadFolders();
  };

  const handleUpdateFolder = async (id: number, name: string, color: string, icon: string) => {
    await updateFolder(id, name, color, icon);
    await loadFolders();
  };

  const handleDeleteFolder = async (id: number) => {
    await deleteFolder(id);
    await loadFolders();
  };

  return {
    folders,
    loading,
    reload: loadFolders,
    addFolder,
    updateFolder: handleUpdateFolder,
    deleteFolder: handleDeleteFolder,
  };
};
