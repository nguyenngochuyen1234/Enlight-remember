import { useAppDispatch } from '@/store/hooks';
import { fetchWordsData, reviewWord } from '@/store/wordsSlice';
import { useCallback } from 'react';

/**
 * Hook for managing word review with spaced repetition
 */
export const useWordReview = () => {
  const dispatch = useAppDispatch();

  /**
   * Submit a word review
   * @param wordId - ID of the word being reviewed
   * @param isCorrect - Whether the user answered correctly
   */
  const submitReview = useCallback(
    async (wordId: string, isCorrect: boolean) => {
      try {
        await dispatch(reviewWord({ wordId, isCorrect })).unwrap();
        // Refresh the words data after review
        await dispatch(fetchWordsData()).unwrap();
      } catch (error) {
        console.error('Error submitting review:', error);
        throw error;
      }
    },
    [dispatch]
  );

  return {
    submitReview,
  };
};
