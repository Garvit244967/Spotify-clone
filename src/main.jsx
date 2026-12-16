import React from "react";
import { createRoot } from "react-dom/client";
import { createPortal } from "react-dom";
import { PlayerProvider } from "./PlayerContext.jsx";
import Home from "./Home.jsx";
import SearchPage from "./SearchPage.jsx";
import MusicPlayer from "./MusicPlayer.jsx";
import LoginPage from "./LoginPage.jsx";
import LikedSongsPage from "./LikedSongsPage.jsx";

function App() {
  const homeEl = document.getElementById("home-content");
  const searchEl = document.getElementById("search");
  const playerEl = document.getElementById("player-root");
  const loginEl = document.getElementById("login");
  const likedEl = document.getElementById("liked");

  return (
    <PlayerProvider>
      {homeEl && createPortal(<Home />, homeEl)}
      {searchEl && createPortal(<SearchPage />, searchEl)}
      {playerEl && createPortal(<MusicPlayer />, playerEl)}
      {loginEl && createPortal(<LoginPage />, loginEl)}
      {likedEl && createPortal(<LikedSongsPage />, likedEl)}
    </PlayerProvider>
  );
}

const mountNode = document.createElement("div");
mountNode.id = "react-portal-root";
document.body.appendChild(mountNode);

createRoot(mountNode).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
