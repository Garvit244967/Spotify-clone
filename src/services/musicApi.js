// JioSaavn Unofficial API Service with Multi-Endpoint & Local Fallback
const API_ENDPOINTS = [
  import.meta.env.VITE_JIOSAAVN_API_URL,
  "https://saavn.dev/api",
  "https://jiosaavn-api-privatecvc2.vercel.app"
].filter(Boolean);

export const LOCAL_FALLBACK_SONGS = [
  {
    id: "local-52-bars",
    title: "52 Bars",
    artist: "Karan Aujla",
    album: "Four You",
    image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=500&q=80",
    audioUrl: "/music/52%20Bars.mp3",
    duration: 214,
    isLocal: true
  },
  {
    id: "local-born-to-shine",
    title: "Born To Shine",
    artist: "Diljit Dosanjh",
    album: "G.O.A.T.",
    image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=500&q=80",
    audioUrl: "/music/Born_To_Shine_1.mp3",
    duration: 213,
    isLocal: true
  },
  {
    id: "local-excuses",
    title: "Excuses",
    artist: "AP Dhillon, Gurinder Gill",
    album: "Excuses",
    image: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=500&q=80",
    audioUrl: "/music/Excuses_1.mp3",
    duration: 176,
    isLocal: true
  },
  {
    id: "local-mexico",
    title: "Mexico",
    artist: "Karan Aujla",
    album: "Mexico",
    image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=500&q=80",
    audioUrl: "/music/Mexico%20Full%20Song.mp3",
    duration: 221,
    isLocal: true
  },
  {
    id: "local-tum-hi-ho",
    title: "Tum Hi Ho",
    artist: "Arijit Singh",
    album: "Aashiqui 2",
    image: "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=500&q=80",
    audioUrl: "/music/Tum%20Hi%20Ho%20Aashiqui%202%20128%20Kbps.mp3",
    duration: 262,
    isLocal: true
  }
];

function decodeHtml(text) {
  if (!text) return "";
  const el = document.createElement("textarea");
  el.innerHTML = text;
  return el.value;
}

function normalizeTrack(item) {
  const images = Array.isArray(item.image) ? item.image : [];
  const bestImage =
    images[images.length - 1]?.url ||
    images[images.length - 1]?.link ||
    "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=500&q=80";

  const downloads = Array.isArray(item.downloadUrl) ? item.downloadUrl : [];
  const bestAudio =
    downloads[downloads.length - 1]?.url ||
    downloads[downloads.length - 1]?.link ||
    "";

  const artistName =
    item.artists?.primary?.map((a) => a.name).join(", ") ||
    item.primaryArtists ||
    "Unknown Artist";

  return {
    id: item.id || Math.random().toString(36).slice(2),
    title: decodeHtml(item.name || item.title || "Untitled Track"),
    artist: decodeHtml(artistName),
    album: decodeHtml(item.album?.name || item.album || "Single"),
    image: bestImage,
    audioUrl: bestAudio,
    duration: Number(item.duration) || 0,
    isLocal: false
  };
}

export async function searchSongs(query = "Punjabi Hits", limit = 12) {
  const cleanQuery = query.trim() || "Punjabi Hits";

  for (const baseUrl of API_ENDPOINTS) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const url = `${baseUrl.replace(/\/$/, "")}/search/songs?query=${encodeURIComponent(
        cleanQuery
      )}&limit=${limit}`;

      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!res.ok) continue;
      const json = await res.json();

      const rawList = json?.data?.results || json?.results || [];
      const tracks = rawList.map(normalizeTrack).filter((t) => Boolean(t.audioUrl));

      if (tracks.length > 0) {
        return { tracks, source: "api" };
      }
    } catch {
      // Try next endpoint
    }
  }

  // Fallback to local MP3 tracks filtered by query (or full local list)
  const q = cleanQuery.toLowerCase();
  const matched = LOCAL_FALLBACK_SONGS.filter(
    (s) =>
      s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q)
  );

  return {
    tracks: matched.length > 0 ? matched : LOCAL_FALLBACK_SONGS,
    source: "local"
  };
}
