import { bulkDeleteWords, getAllWords, getWordsByFolder, updateWord } from "@/data/sqlite/word.sqlite";
import { Word } from "@/data/types/word.type";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

export const useWords = (folderId?: number) => {
  const [words, setWords] = useState<Word[]>([]);
  const [loading, setLoading] = useState(false);

  const loadWords = async () => {
    setLoading(true);
    try {
      const data = folderId !== undefined 
        ? await getWordsByFolder(folderId) 
        : await getAllWords();
      setWords(data);
    } catch (error) {
      console.error("Error loading words:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteWords = async (ids: number[]) => {
    await bulkDeleteWords(ids);
    await loadWords();
  };

  const handleUpdateWord = async (id: number, wordData: Partial<Omit<Word, "id" | "created_at" | "updated_at">>) => {
    await updateWord(id, wordData);
    await loadWords();
  };

  useFocusEffect(
    useCallback(() => {
      loadWords();
    }, [folderId]),
  );

  return {
    words,
    loading,
    reload: loadWords,
    deleteWords,
    updateWord: handleUpdateWord,
  };
};
