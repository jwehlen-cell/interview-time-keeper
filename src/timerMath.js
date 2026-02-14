export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export const formatDuration = (totalSeconds) => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  const pad = (val) => String(val).padStart(2, "0");
  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
};

export const calculateRemainingPerQuestion = (totalRemainingSeconds, remainingQuestions) => {
  if (remainingQuestions <= 0) {
    return 0;
  }
  return Math.floor(totalRemainingSeconds / remainingQuestions);
};

export const calculateElapsed = (totalSeconds, remainingSeconds) => {
  return clamp(totalSeconds - remainingSeconds, 0, totalSeconds);
};
