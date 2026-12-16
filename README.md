# Spotify Clone (React + JioSaavn API + Local Fallback)

## Features Added
- **Live JioSaavn Music API (`src/services/musicApi.js`):** Fetches real-time songs, album covers, and 320kbps audio streams.
- **Automatic Local Fallback (`public/music/`):** If the network or public API is slow during presentation, it automatically switches to your bundled local MP3 tracks (`52 Bars`, `Born To Shine`, `Excuses`, `Mexico`, `Tum Hi Ho`).
- **Live Search (`src/SearchPage.jsx`):** Search any artist or song in real time inside the Search tab.
- **Connected Bottom Player (`src/MusicPlayer.jsx` & `src/PlayerContext.jsx`):** Clicking any card on Home, Search, or Artist pages plays audio directly in the bottom Spotify player bar.

## Run Locally
```bash
npm install
npm run dev
```

## Deploy on Vercel (2 Minutes)
1. Push this folder to a GitHub repository (`node_modules` is excluded so upload is fast).
2. Go to [vercel.com](https://vercel.com) -> **Add New Project** -> Import your repository.
3. Framework preset will automatically detect **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
4. Click **Deploy** and your live presentation URL is ready!
