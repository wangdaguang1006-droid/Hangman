// Game rules are kept separate so they can be tested without a browser.
export const MAX_WRONG = 6;

export function newRound() {
  return { usedLetters: [], attempts: 0, wrongGuesses: 0, result: null };
}

export function applyGuess(round, targetWord, input, type) {
  if (round.result) return round;
  const guess = input.trim().toLowerCase();
  const target = targetWord.toLowerCase();
  if (!target || !/^[a-z]+$/.test(guess)) return round;
  if (type !== "letter" && type !== "word") return round;

  if (type === "letter" &&
      (guess.length !== 1 || round.usedLetters.includes(guess))) return round;
  if (type === "word" && guess.length < 2) return round;

  const usedLetters = type === "letter" ? [...round.usedLetters, guess] : round.usedLetters;
  const correct = type === "letter" ? target.includes(guess) : target === guess;
  const wrongGuesses = round.wrongGuesses + (correct ? 0 : 1);
  const won = (type === "word" && correct) ||
    [...target].every((letter) => usedLetters.includes(letter));

  return {
    usedLetters,
    attempts: round.attempts + 1,
    wrongGuesses,
    result: won ? "win" : wrongGuesses >= MAX_WRONG ? "lose" : null,
  };
}

// A high score rewards a win and penalizes total and incorrect attempts.
export function calculateScore(round) {
  return Math.max(0, (round.result === "win" ? 100 : 30)
    - 2 * round.attempts - 5 * round.wrongGuesses);
}

export const SCORE_KEY = "hangman.scores";

export function readScores() {
  try {
    const scores = JSON.parse(localStorage.getItem(SCORE_KEY) || "[]");
    return Array.isArray(scores) ? scores : [];
  } catch {
    return [];
  }
}
