import test from "node:test";
import assert from "node:assert/strict";
import { applyGuess, newRound, calculateScore } from "../src/game.js";

test("case-insensitive letters are accepted once and reveal repeated positions", () => {
  const round = applyGuess(newRound(), "letter", "T", "letter");
  assert.deepEqual(round.usedLetters, ["t"]);
  assert.equal(round.attempts, 1);
  assert.equal(round.wrongGuesses, 0);
  assert.equal(applyGuess(round, "letter", "t", "letter"), round);
});

test("blank, numeric, punctuation and multi-character letter guesses are ignored", () => {
  const round = newRound();
  for (const input of ["", " ", "!", "1", "ab"]) {
    assert.equal(applyGuess(round, "apple", input, "letter"), round);
  }
  assert.equal(applyGuess(round, "apple", "12", "word"), round);
  assert.equal(applyGuess(round, "apple", "a", "word"), round);
});

test("revealing all distinct letters wins and locks the round", () => {
  const round = ["a", "p", "l", "e"].reduce(
    (state, letter) => applyGuess(state, "apple", letter, "letter"), newRound()
  );
  assert.equal(round.result, "win");
  assert.equal(round.attempts, 4);
  assert.equal(applyGuess(round, "apple", "x", "letter"), round);
});

test("whole word guesses count and correct guess wins", () => {
  const first = applyGuess(newRound(), "apple", "grape", "word");
  assert.equal(first.wrongGuesses, 1);
  const round = applyGuess(first, "apple", "APPLE", "word");
  assert.equal(round.result, "win");
  assert.equal(round.attempts, 2);
  assert.equal(calculateScore(round), 91);
});

test("six incorrect attempts lose and further guesses cannot change scores", () => {
  const round = ["b", "c", "d", "f", "g", "house"].reduce(
    (state, guess) => applyGuess(state, "apple", guess, guess.length === 1 ? "letter" : "word"),
    newRound()
  );
  assert.equal(round.wrongGuesses, 6);
  assert.equal(round.attempts, 6);
  assert.equal(round.result, "lose");
  assert.equal(applyGuess(round, "apple", "apple", "word"), round);
  assert.equal(calculateScore(round), 0);
  assert.equal(newRound().attempts, 0);
});
