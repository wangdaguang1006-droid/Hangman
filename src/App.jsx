import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { usePlayer } from "./PlayerContext";
import Hangman from "./Hangman";

function Login() {
  const [name, setName] = useState("");
  const { login } = usePlayer();

  function handleSubmit(event) {
    event.preventDefault();
    login(name);
  }

  return (
    <main className="login-page">
      <form className="login-form" onSubmit={handleSubmit}>
        <div className="login-row">
          <label htmlFor="username">Username</label>
          <input id="username" value={name} onChange={(e) => setName(e.target.value)}
            required autoFocus maxLength={40} autoComplete="username" />
        </div>
        <button type="submit" disabled={!name.trim()}>Login</button>
      </form>
    </main>
  );
}

export default function App() {
  const { isLoggedIn } = usePlayer();
  const destination = isLoggedIn ? "/game" : "/login";

  return (
    <Routes>
      <Route path="/" element={<Navigate to={destination} replace />} />
      <Route path="/login" element={isLoggedIn ? <Navigate to="/game" replace /> : <Login />} />
      <Route path="/game" element={isLoggedIn ? <Hangman /> : <Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to={destination} replace />} />
    </Routes>
  );
}
