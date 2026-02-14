import {
  clamp,
  formatDuration,
  calculateRemainingPerQuestion,
  calculateElapsed,
} from "./timerMath.js";

const totalMinutesInput = document.getElementById("totalMinutes");
const questionCountInput = document.getElementById("questionCount");
const applySetupButton = document.getElementById("applySetup");
const totalRemainingEl = document.getElementById("totalRemaining");
const totalElapsedEl = document.getElementById("totalElapsed");
const avgRemainingEl = document.getElementById("avgRemaining");
const questionsRemainingEl = document.getElementById("questionsRemaining");
const startAllButton = document.getElementById("startAll");
const pauseAllButton = document.getElementById("pauseAll");
const resetAllButton = document.getElementById("resetAll");
const questionList = document.getElementById("questionList");
const questionTemplate = document.getElementById("questionTemplate");

const state = {
  totalSeconds: 3600,
  remainingSeconds: 3600,
  questions: [],
  activeQuestionIndex: null,
  timerId: null,
};

const createQuestion = (index) => ({
  id: index + 1,
  spentSeconds: 0,
  isRunning: false,
  isComplete: false,
});

const stopActiveQuestion = () => {
  if (state.activeQuestionIndex === null) {
    return;
  }
  const question = state.questions[state.activeQuestionIndex];
  if (question) {
    question.isRunning = false;
  }
  state.activeQuestionIndex = null;
};

const startNextQuestionFrom = (startIndex) => {
  const nextIndex = state.questions.findIndex(
    (question, idx) => idx > startIndex && !question.isComplete
  );
  const fallbackIndex =
    nextIndex === -1
      ? state.questions.findIndex((question) => !question.isComplete)
      : nextIndex;

  if (fallbackIndex === -1) {
    state.activeQuestionIndex = null;
    return;
  }

  stopActiveQuestion();
  const nextQuestion = state.questions[fallbackIndex];
  nextQuestion.isRunning = true;
  state.activeQuestionIndex = fallbackIndex;
  if (!state.timerId) {
    startTimers();
  }
};

const updateTotals = () => {
  const remainingQuestions = state.questions.filter((q) => !q.isComplete).length;
  const avgRemaining = calculateRemainingPerQuestion(
    state.remainingSeconds,
    remainingQuestions
  );

  totalRemainingEl.textContent = formatDuration(state.remainingSeconds);
  totalElapsedEl.textContent = formatDuration(
    calculateElapsed(state.totalSeconds, state.remainingSeconds)
  );
  avgRemainingEl.textContent = formatDuration(avgRemaining);
  questionsRemainingEl.textContent = String(remainingQuestions);

  document.querySelectorAll("[data-remaining]").forEach((node) => {
    node.textContent = formatDuration(avgRemaining);
  });
};

const updateQuestionUI = () => {
  state.questions.forEach((question) => {
    const card = questionList.querySelector(`[data-question-id="${question.id}"]`);
    if (!card) return;

    card.querySelector("[data-spent]").textContent = formatDuration(
      question.spentSeconds
    );
    card.classList.toggle("is-running", question.isRunning);
    card.classList.toggle("is-complete", question.isComplete);
  });
};

const renderQuestions = () => {
  questionList.innerHTML = "";
  state.questions.forEach((question) => {
    const node = questionTemplate.content.cloneNode(true);
    const card = node.querySelector(".question");
    card.dataset.questionId = String(question.id);

    node.querySelector("[data-question-number]").textContent = String(question.id);
    node.querySelector("[data-spent]").textContent = formatDuration(0);
    node.querySelector("[data-remaining]").textContent = formatDuration(
      calculateRemainingPerQuestion(
        state.remainingSeconds,
        state.questions.length
      )
    );

    const startButton = node.querySelector("[data-start]");
    const stopButton = node.querySelector("[data-stop]");
    const completeButton = node.querySelector("[data-complete]");

    startButton.addEventListener("click", () => {
      if (question.isComplete) return;
      stopActiveQuestion();
      question.isRunning = true;
      state.activeQuestionIndex = state.questions.indexOf(question);
      if (!state.timerId) {
        startTimers();
      }
      updateQuestionUI();
    });

    stopButton.addEventListener("click", () => {
      question.isRunning = false;
      if (state.activeQuestionIndex === state.questions.indexOf(question)) {
        state.activeQuestionIndex = null;
      }
      updateQuestionUI();
    });

    completeButton.addEventListener("click", () => {
      question.isRunning = false;
      question.isComplete = true;
      const currentIndex = state.questions.indexOf(question);
      startNextQuestionFrom(currentIndex);
      updateTotals();
      updateQuestionUI();
    });

    questionList.appendChild(node);
  });
};

const tick = () => {
  if (state.remainingSeconds <= 0) {
    pauseTimers();
    return;
  }

  state.remainingSeconds = clamp(state.remainingSeconds - 1, 0, state.totalSeconds);

  if (state.activeQuestionIndex !== null) {
    const question = state.questions[state.activeQuestionIndex];
    if (question && question.isRunning && !question.isComplete) {
      question.spentSeconds += 1;
    }
  }

  updateTotals();
  updateQuestionUI();
};

const startTimers = () => {
  if (state.timerId) return;
  state.timerId = window.setInterval(tick, 1000);
};

const pauseTimers = () => {
  if (!state.timerId) return;
  window.clearInterval(state.timerId);
  state.timerId = null;
  stopActiveQuestion();
  updateQuestionUI();
};

const resetTimers = () => {
  pauseTimers();
  state.remainingSeconds = state.totalSeconds;
  state.questions.forEach((question) => {
    question.spentSeconds = 0;
    question.isRunning = false;
    question.isComplete = false;
  });
  state.activeQuestionIndex = null;
  updateTotals();
  updateQuestionUI();
};

const applySetup = () => {
  const minutes = clamp(Number(totalMinutesInput.value) || 1, 1, 300);
  const questions = clamp(Number(questionCountInput.value) || 1, 1, 10);

  state.totalSeconds = minutes * 60;
  state.remainingSeconds = minutes * 60;
  state.questions = Array.from({ length: questions }, (_, idx) => createQuestion(idx));
  state.activeQuestionIndex = null;

  pauseTimers();
  renderQuestions();
  updateTotals();
  updateQuestionUI();
};

applySetupButton.addEventListener("click", applySetup);
startAllButton.addEventListener("click", () => {
  startNextQuestionFrom(-1);
});
pauseAllButton.addEventListener("click", () => {
  pauseTimers();
});
resetAllButton.addEventListener("click", () => {
  resetTimers();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    pauseTimers();
  }
});

applySetup();
