import { createContext, useContext, useState } from "react";

const PlayerContext = createContext(null);
const USER_KEY = "hangman.username";

export function PlayerProvider({ children }) {
  const [username, setUsername] = useState(
    () => localStorage.getItem(USER_KEY) || ""
  );

  function login(name) {
    const cleanName = name.trim();
    if (!cleanName) return;
    localStorage.setItem(USER_KEY, cleanName);
    setUsername(cleanName);
  }

  function logout() {
    localStorage.removeItem(USER_KEY);
    setUsername("");
  }

  return (
    <PlayerContext.Provider value={{ username, isLoggedIn: Boolean(username), login, logout }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  return useContext(PlayerContext);
}
