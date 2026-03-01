# Spaced Repetition System Implementation

## Overview
This document describes the implementation of a spaced repetition system with 6 learning stages for the English learning app.

## Learning Stages

The system uses 6 stages (0-5) with the following intervals:

| Stage | Interval | Next Review |
|-------|----------|-------------|
| 0 | Immediately | Now |
| 1 | 1 day | +1 day |
| 2 | 3 days | +3 days |
| 3 | 1 week | +7 days |
| 4 | 2 weeks | +14 days |
| 5 | 1 month | +30 days |

## Database Schema

The `words` table includes two key fields:
- `status` (INTEGER): Current learning stage (0-5)
- `study_time` (INTEGER): Unix timestamp for when the word should be reviewed

## Initial State

When a new word is created:
- `status` = 0 (new word)
- `study_time` = current timestamp

## Status Update Logic

After each review:

### Correct Answer
- `status` increases by 1 (max 5)
- `study_time` is updated based on the new status interval

### Incorrect Answer
- `status` decreases by 1 (min 1)
- `study_time` is updated based on the new status interval

## Redux State Management

### Store Structure

```typescript
{
  words: {
    newWords: Word[],        // Words with status = 0
    wordsToReview: Word[],  // Words due for review today
    stats: {
      total: number,
      newWords: number,
      toReview: number
    },
    loading: boolean,
    error: string | null
  }
}
```

### Actions

- `fetchWordsData()`: Fetches all words data (new words, words to review, stats)
- `reviewWord({ wordId, isCorrect })`: Updates word status after review

## Key Files

### Utility Functions
- `utils/spacedRepetition.ts`: Core spaced repetition logic
  - `getNextStudyTime(status)`: Calculates next review time
  - `updateStatus(currentStatus, isCorrect)`: Updates status after review
  - `isDueForReview(studyTime)`: Checks if word is due today
  - `startOfDay(timestamp)`: Normalizes timestamp to midnight

### Database Queries
- `data/sqlite/wordStats.sqlite.ts`: Queries for spaced repetition
  - `getNewWords()`: Returns words with status = 0
  - `getWordsToReview()`: Returns words due today
  - `getWordStats()`: Returns statistics for dashboard

### Redux
- `store/store.ts`: Redux store configuration
- `store/wordsSlice.ts`: Words state slice with async actions
- `store/hooks.ts`: Typed Redux hooks

### React Hooks
- `hooks/use-word-review.ts`: Hook for submitting word reviews

### Screens
- `app/(tabs)/index.tsx`: Home screen with stats cards
- `app/review.tsx`: Review screen showing new words and words to review
- `app/study.tsx`: Study screen integrated with review system

## Word Review Flow

1. User studies a word through games (Quiz, Scramble, Spelling)
2. After each game, the result (correct/incorrect) is captured
3. `submitReview(wordId, isCorrect)` is called
4. The system:
   - Updates the word's status (+1 if correct, -1 if incorrect)
   - Calculates the next study_time based on the new status
   - Updates the database
   - Refreshes Redux state
5. The home screen automatically updates to show new counts

## Categories on Home Screen

### "Cần ôn tập" (Words to Review)
- Shows count of words where `startOfDay(study_time) <= startOfDay(today)`
- Clicking navigates to review screen

### "Từ mới tinh" (New Words)
- Shows count of words where `status = 0`
- Clicking navigates to review screen

## Review Screen

Features:
- Tab filtering between "New Words" and "Words to Review"
- Displays word cards with audio playback
- Modal detail view for each word
- Automatically refreshes when focused

## Integration Points

### Creating New Words
When adding a word via `add-word.tsx`:
- Automatically sets `status = 0`
- Sets `study_time = Date.now()`

### Game Components
Games (QuizGame, SpellingGame, WordScrambleGame) should:
- Call `onFinish(isCorrect)` when user completes
- Parent screen handles status update via `useWordReview()` hook

### Study Flow
1. User selects a folder or uses review screen
2. Learns words via flashcards
3. Plays games for each word
4. System updates status and schedule automatically

## Testing the System

1. **Create New Words**: Add words and verify they appear in "Từ mới tinh"
2. **Study Words**: Complete games and check status updates
3. review "Cần ôn tập": Verify words appear when due
4. **Check Schedule**: Confirm `study_time` is correctly calculated for each status

## Future Enhancements

Potential improvements:
- Add analytics/progress tracking
- Implement streak system
- Add difficulty adjustments
- Export/import learning data
- Notifications for daily reviews
