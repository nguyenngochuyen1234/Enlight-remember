import { updateWord } from '@/data/sqlite/word.sqlite';
import { Word } from '@/data/types/word.type';
import { getNextStudyTime, updateStatus } from '@/utils/spacedRepetition';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

export interface SRMStage {
  id: string;
  label: string;
  days: number;
  count: number;
}

interface WordsState {
  newWords: Word[];
  wordsToReview: Word[];
  stats: {
    total: number;
    newWords: number;
    toReview: number;
    srm: {
      new: number;
      learning: number;
      retaining: number;
      mastered: number;
    };
  };
  loading: boolean;
  error: string | null;
  srmStages: SRMStage[];
}

const initialState: WordsState = {
  newWords: [],
  wordsToReview: [],
  stats: {
    total: 0,
    newWords: 0,
    toReview: 0,
    srm: {
      new: 0,
      learning: 0,
      retaining: 0,
      mastered: 0,
    },
  },
  loading: false,
  error: null,
  srmStages: [
    { id: '1', label: 'Học mới', days: 1, count: 0 },
    { id: '2', label: 'Ghi nhớ', days: 3, count: 0 },
    { id: '3', label: 'Củng cố', days: 7, count: 0 },
    { id: '4', label: 'Thành thạo', days: 30, count: 0 },
  ],
};

// Async thunks
export const fetchWordsData = createAsyncThunk(
  'words/fetchWordsData',
  async () => {
    const { getNewWords, getWordStats, getWordsToReview, getSRMDistribution } = await import('@/data/sqlite/wordStats.sqlite');
    const [newWords, wordsToReview, stats, srm] = await Promise.all([
      getNewWords(),
      getWordsToReview(),
      getWordStats(),
      getSRMDistribution(),
    ]);

    return {
      newWords,
      wordsToReview,
      stats: {
        ...stats,
        srm,
      },
    };
  }
);


export const checkAndUpdateOverdueWords = createAsyncThunk(
  'words/updateOverdue',
  async (_, { dispatch }) => {
    const { updateOverdueWords } = await import('@/data/sqlite/word.sqlite');
    await updateOverdueWords();
    // After updating, refetch stats to ensure UI is in sync
    dispatch(fetchWordsData());
  }
);

export const reviewWord = createAsyncThunk(
  'words/reviewWord',
  async ({ wordId, isCorrect }: { wordId: string; isCorrect: boolean }) => {
    // Get the current word from the database
    const { getWordById } = await import('@/data/sqlite/word.sqlite');
    const word = await getWordById(Number(wordId));
    
    if (!word) {
      throw new Error('Word not found');
    }

    // Calculate new status
    const newStatus = updateStatus(word.status, isCorrect);
    
    // Calculate next study time
    const newStudyTime = getNextStudyTime(newStatus);

    // Update the word in the database
    await updateWord(Number(wordId), {
      status: newStatus,
      study_time: newStudyTime,
    });

    return {
      wordId,
      newStatus,
      newStudyTime,
    };
  }
);

const wordsSlice = createSlice({
  name: 'words',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setSrmStages: (state, action) => {
      state.srmStages = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchWordsData
      .addCase(fetchWordsData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWordsData.fulfilled, (state, action) => {
        state.loading = false;
        state.newWords = action.payload.newWords;
        state.wordsToReview = action.payload.wordsToReview;
        state.stats = action.payload.stats;
      })
      .addCase(fetchWordsData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch words data';
      })
      // reviewWord
      .addCase(reviewWord.pending, (state) => {
        state.error = null;
      })
      .addCase(reviewWord.fulfilled, (state, action) => {
        // Remove the word from appropriate arrays and update stats
        const { wordId } = action.payload;
        state.newWords = state.newWords.filter(w => w.id !== wordId);
        state.wordsToReview = state.wordsToReview.filter(w => w.id !== wordId);
        
        // Update stats (we'll refetch to get accurate counts)
        // In a real app, you might want to just decrement the counts
        state.stats.newWords = state.newWords.length;
        state.stats.toReview = state.wordsToReview.length;
      })
      .addCase(reviewWord.rejected, (state, action) => {
        state.error = action.error.message || 'Failed to review word';
      });
  },
});

export const { clearError, setSrmStages } = wordsSlice.actions;
export default wordsSlice.reducer;
