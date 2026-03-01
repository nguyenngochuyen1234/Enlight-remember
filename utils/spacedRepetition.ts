// Spaced Repetition Utility Functions

/**
 * Get the next study time based on the current status
 * @param status - Current learning stage (0-5)
 * @returns Date representing the next study time
 */
export const getNextStudyTime = (status: number): number => {
  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000; // milliseconds in a day

  switch (status) {
    case 0:
      return now; // Immediately
    case 1:
      return now + oneDay; // After 1 day
    case 2:
      return now + 3 * oneDay; // After 3 days
    case 3:
      return now + 7 * oneDay; // After 1 week
    case 4:
      return now + 14 * oneDay; // After 2 weeks
    case 5:
      return now + 30 * oneDay; // After 1 month
    default:
      return now;
  }
};

/**
 * Update status after user review
 * @param currentStatus - Current status (0-5)
 * @param isCorrect - Whether the user answered correctly
 * @returns New status value
 */
export const updateStatus = (currentStatus: number, isCorrect: boolean): number => {
  if (isCorrect) {
    // Increase status by 1, maximum is 5
    return Math.min(currentStatus + 1, 5);
  } else {
    // Decrease status by 1, minimum is 1
    return Math.max(currentStatus - 1, 1);
  }
};

/**
 * Check if a word is due for review today
 * @param studyTime - The scheduled study time (timestamp)
 * @returns true if the word should be reviewed today
 */
export const isDueForReview = (studyTime: number | undefined): boolean => {
  if (!studyTime) return false;

  const today = startOfDay(Date.now());
  const studyDay = startOfDay(studyTime);

  return studyDay <= today;
};

/**
 * Normalize a timestamp to the start of the day (00:00:00)
 * @param timestamp - Timestamp to normalize
 * @returns Timestamp at the start of the day
 */
export const startOfDay = (timestamp: number): number => {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
};
