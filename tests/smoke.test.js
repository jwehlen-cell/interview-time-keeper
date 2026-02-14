import {
  clamp,
  formatDuration,
  calculateRemainingPerQuestion,
  calculateElapsed,
} from "../src/timerMath.js";

const assert = (condition, message) => {
  if (!condition) {
    throw new Error(message);
  }
};

assert(clamp(5, 1, 10) === 5, "clamp preserves value in range");
assert(clamp(-2, 0, 4) === 0, "clamp floors to min");
assert(clamp(9, 0, 4) === 4, "clamp caps to max");

assert(formatDuration(3661) === "01:01:01", "formatDuration shows hours");
assert(formatDuration(59) === "00:59", "formatDuration formats minutes/seconds");

assert(
  calculateRemainingPerQuestion(120, 4) === 30,
  "remaining per question divides evenly"
);
assert(calculateRemainingPerQuestion(100, 0) === 0, "remaining per question handles zero");

assert(calculateElapsed(600, 500) === 100, "elapsed derived from remaining");
assert(calculateElapsed(600, 999) === 0, "elapsed clamps to min");

console.log("Smoke tests passed.");
