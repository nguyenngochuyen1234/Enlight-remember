import { startOfDay } from "@/utils/spacedRepetition";
import { Word } from "../types/word.type";
import { dbPromise } from "./db";

/**
 * Get all new words (status = 0)
 */
export const getNewWords = async (): Promise<Word[]> => {
  const db = await dbPromise;

  return await db.getAllAsync<Word>(
    `SELECT * FROM words WHERE status = 0 ORDER BY created_at DESC`
  );
};

/**
 * Get words that are due for review today
 * (study_time date equals today's date, ignoring time)
 */
export const getWordsToReview = async (): Promise<Word[]> => {
  const db = await dbPromise;
  
  // Get all words that have a study_time set and status > 0
  const allWords = await db.getAllAsync<Word>(
    `SELECT * FROM words WHERE study_time IS NOT NULL AND status > 0 ORDER BY study_time ASC`
  );

  // Filter words where study_time date is today or earlier
  const today = startOfDay(Date.now());
  
  return allWords.filter(word => {
    if (!word.study_time) return false;
    const wordStudyDay = startOfDay(word.study_time);
    return wordStudyDay <= today;
  });
};

/**
 * Get word statistics for dashboard
 */
export const getWordStats = async (): Promise<{
  total: number;
  newWords: number;
  toReview: number;
}> => {
  const db = await dbPromise;
  
  // Get total words
  const totalResult = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count FROM words`
  );
  
  // Get new words count
  const newWordsResult = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count FROM words WHERE status = 0`
  );
  
  // Get all words with study_time to filter
  const wordsWithStudyTime = await db.getAllAsync<Word>(
    `SELECT study_time FROM words WHERE study_time IS NOT NULL AND status > 0`
  );
  
  const today = startOfDay(Date.now());
  const toReview = wordsWithStudyTime.filter(word => {
    if (!word.study_time) return false;
    const wordStudyDay = startOfDay(word.study_time);
    return wordStudyDay <= today;
  }).length;

  return {
    total: totalResult?.count || 0,
    newWords: newWordsResult?.count || 0,
    toReview,
  };
};

/**
 * Get distribution of words across SRM stages
 */
export const getSRMDistribution = async (): Promise<{
  new: number;      // status 0, 1
  learning: number; // status 2
  retaining: number; // status 3, 4
  mastered: number;  // status 5
}> => {
  const db = await dbPromise;

  const results = await db.getAllAsync<{ status: number, count: number }>(
    `SELECT status, COUNT(*) as count FROM words GROUP BY status`
  );

  const stats = {
    new: 0,
    learning: 0,
    retaining: 0,
    mastered: 0,
  };

  results.forEach(row => {
    if (row.status <= 1) stats.new += row.count;
    else if (row.status === 2) stats.learning += row.count;
    else if (row.status === 3 || row.status === 4) stats.retaining += row.count;
    else if (row.status === 5) stats.mastered += row.count;
  });

  return stats;
};

/**
 * Get words by SRM stage group
 */
export const getWordsBySRMGroup = async (stage: 'new' | 'learning' | 'retaining' | 'mastered'): Promise<Word[]> => {
  const db = await dbPromise;
  
  let query = '';
  if (stage === 'new') {
    query = `SELECT * FROM words WHERE status <= 1 ORDER BY word ASC`;
  } else if (stage === 'learning') {
    query = `SELECT * FROM words WHERE status = 2 ORDER BY word ASC`;
  } else if (stage === 'retaining') {
    query = `SELECT * FROM words WHERE status = 3 OR status = 4 ORDER BY word ASC`;
  } else if (stage === 'mastered') {
    query = `SELECT * FROM words WHERE status = 5 ORDER BY word ASC`;
  }

  return await db.getAllAsync<Word>(query);
};
