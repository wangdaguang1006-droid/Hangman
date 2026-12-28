import { useState } from "react";
import { useEffect } from "react";
import { useRef } from "react";
import { generate } from "random-words";
import { usePlayer } from "./PlayerContext";
import { applyGuess, calculateScore, newRound, readScores, SCORE_KEY } from "./game";

// Based on the instructor's Hangman.jsx starter: random word generation,
// dictionary lookup, canvas gallows, and the six original drawing steps.
export default function Hangman() {
  const canvasRef = useRef();
  const [isInit, setIsInit] = useState(true);
  const [isError, setIsError] = useState(false);
  const targetWord = useRef("");
  const definition = useRef("");
  const [round, setRound] = useState(newRound);
  const [roundNumber, setRoundNumber] = useState(0);
  const [character, setCharacter] = useState("");
  const [word, setWord] = useState("");
  const [scores, setScores] = useState(readScores);
  const savedRound = useRef(null);
  const { username, logout } = usePlayer();
  const { wrongGuesses, usedLetters, attempts, result } = round;

  useEffect(() => {
    const controller = new AbortController();
    generateTargetWord(controller.signal);
    return () => controller.abort();
  }, [roundNumber]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // Reset canvas before each redraw (starter code).
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#2c3e50";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";

    const drawLine = (startX, startY, endX, endY) => {
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    };

    // 0. Gallows (always visible)
    drawLine(20, 230, 120, 230);
    drawLine(50, 230, 50, 20);
    drawLine(50, 20, 150, 20);
    drawLine(150, 20, 150, 50);

    // 1. Head
    if (wrongGuesses >= 1) {
      ctx.beginPath();
      ctx.arc(150, 70, 20, 0, Math.PI * 2);
      ctx.stroke();
    }
    // 2. Body
    if (wrongGuesses >= 2) drawLine(150, 90, 150, 150);
    // 3. Left Arm
    if (wrongGuesses >= 3) drawLine(150, 110, 120, 135);
    // 4. Right Arm
    if (wrongGuesses >= 4) drawLine(150, 110, 180, 135);
    // 5. Left Leg
    if (wrongGuesses >= 5) drawLine(150, 150, 125, 190);
    // 6. Right Leg
    if (wrongGuesses >= 6) drawLine(150, 150, 175, 190);
  }, [wrongGuesses, isInit, roundNumber]);

  // Save exactly once when a round ends, including in React StrictMode.
  useEffect(() => {
    if (!result || savedRound.current === roundNumber) return;
    savedRound.current = roundNumber;
    const record = {
      username,
      word: targetWord.current,
      score: calculateScore(round),
      attempts,
      wrongGuesses,
    };
    const nextScores = [...readScores(), record];
    localStorage.setItem(SCORE_KEY, JSON.stringify(nextScores));
    setScores(nextScores);
  }, [result, roundNumber, username, attempts, wrongGuesses, round]);

  async function generateTargetWord(signal) {
    const previous = targetWord.current;
    let nextWord;
    do {
      nextWord = generate({ minLength: 5, maxLength: 8 }).toLowerCase();
    } while (!/^[a-z]{5,8}$/.test(nextWord) || nextWord === previous);
    targetWord.current = nextWord;
    await getHint(nextWord, signal);
  }

  async function getHint(word, signal) {
    // A timeout ensures the player can continue even when the API hangs.
    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), 8000);
    const abort = () => timeout.abort();
    signal.addEventListener("abort", abort, { once: true });
    try {
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`,
        { signal: timeout.signal }
      );
      if (!response.ok) throw new Error("Dictionary lookup failed");
      const data = await response.json();
      const hint = data[0]?.meanings?.[0]?.definitions?.[0]?.definition;
      if (!hint) throw new Error("No definition found");
      if (!signal.aborted) {
        definition.current = hint;
        setIsError(false);
      }
    } catch {
      if (!signal.aborted) setIsError(true);
    } finally {
      clearTimeout(timer);
      signal.removeEventListener("abort", abort);
      if (!signal.aborted) setIsInit(false);
    }
  }

  function startAgain() {
    setRound(newRound());
    setCharacter("");
    setWord("");
    definition.current = "";
    setIsError(false);
    setIsInit(true);
    setRoundNumber((number) => number + 1);
  }

  function handleGuess(event, type) {
    event.preventDefault();
    if (isInit || isError || result) return;
    const input = type === "letter" ? character : word;
    setRound((current) => applyGuess(current, targetWord.current, input, type));
    if (type === "letter") setCharacter("");
    else setWord("");
  }

  return (
    <main className="game-page">
      <div className="player">User: {username}</div>
      <div className="drawing-area">
        <canvas width={200} height={250} ref={canvasRef} aria-label={`Hangman: ${wrongGuesses} of 6 wrong guesses`} />
        <div className="hint" aria-live="polite">
          {isInit ? <h3>Loading...</h3> : isError ? (
            <>
              <p>Sorry, Cannot get dictionary data...!!!</p>
              <div className="hint-buttons">
                <button onClick={startAgain}>Try Another Word</button>
                <button onClick={() => setIsError(false)}>Play Without a Hint</button>
              </div>
            </>
          ) : <span>Hint: {definition.current || "No hint available."}</span>}
        </div>
      </div>
      <hr />
      <div className="game-controls">
        <div className="control-row">
          <span>Word</span>
          <div className="word-boxes" aria-label="Target word">
            {!isInit && [...targetWord.current].map((letter, index) => (
              <span className="letter-box" key={index}>
                {result === "win" || usedLetters.includes(letter) ? letter : ""}
              </span>
            ))}
          </div>
        </div>
        <form className="control-row" onSubmit={(event) => handleGuess(event, "letter")}>
          <label htmlFor="guess-character">Guess Character</label>
          <input id="guess-character" className="character-input" maxLength={1}
            value={character} onChange={(e) => setCharacter(e.target.value)}
            disabled={isInit || isError || Boolean(result)} autoComplete="off" />
          <button type="submit" disabled={isInit || isError || Boolean(result)}>Guess</button>
        </form>
        <form className="control-row" onSubmit={(event) => handleGuess(event, "word")}>
          <label htmlFor="guess-word">Guess Word</label>
          <input id="guess-word" className="word-input"
            value={word} onChange={(e) => setWord(e.target.value)}
            disabled={isInit || isError || Boolean(result)} autoComplete="off" />
          <button type="submit" disabled={isInit || isError || Boolean(result)}>Guess</button>
        </form>
        <div className="control-row">
          <span>Used</span>
          <span>{usedLetters.join(", ") || "—"}</span>
        </div>
        <div className="control-row">
          <span>Attempts</span>
          <span>{attempts} (Wrong: {wrongGuesses}/6)</span>
        </div>
      </div>
      <div className="logout-row"><button onClick={logout}>Logout</button></div>
      <hr />
      {result && (
        <section className="result" role="status">
          <h2>{result === "win" ? "You Win" : "You Lose"}</h2>
          {result === "lose" && <p>The word was: <strong>{targetWord.current}</strong></p>}
          <button onClick={startAgain}>Play Again</button>
        </section>
      )}
      {scores.length > 0 && (
        <section className="score-section">
          <h2>Score</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th>User</th><th>Word</th><th>Score</th><th>Attempt</th><th>Wrong Guessed</th></tr></thead>
              <tbody>
                {scores.map((score, index) => (
                  <tr key={index}>
                    <td>{score.username}</td><td>{score.word}</td><td>{score.score}</td>
                    <td>{score.attempts}</td><td>{score.wrongGuesses}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
