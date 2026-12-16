import React, { useState, useEffect } from "react";

const VALID_USERS = [
  { username: "admin", password: "123", displayName: "Admin" },
  { username: "mohak", password: "123", displayName: "Mohak" },
  { username: "user@spotify.com", password: "123", displayName: "Spotify User" }
];

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("spotify_logged_user") || "null");
    } catch {
      return null;
    }
  });

  // Sync top-right Login button with logged-in user state
  useEffect(() => {
    const loginBtn = document.querySelector(".login-top");
    if (!loginBtn) return;

    const labelSpan = loginBtn.querySelector("span");
    if (currentUser) {
      if (labelSpan) labelSpan.textContent = `${currentUser.displayName} (Logout)`;
      loginBtn.href = "#home";
      loginBtn.onclick = (e) => {
        e.preventDefault();
        localStorage.removeItem("spotify_logged_user");
        setCurrentUser(null);
      };
    } else {
      if (labelSpan) labelSpan.textContent = "Login";
      loginBtn.href = "#login";
      loginBtn.onclick = null;
    }
  }, [currentUser]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!cleanUser || !cleanPass) {
      setError("Please enter both username and password.");
      return;
    }

    const matched = VALID_USERS.find(
      (u) => u.username.toLowerCase() === cleanUser && u.password === cleanPass
    );

    if (!matched) {
      setError("Incorrect username or password! Use admin / 123");
      return;
    }

    setError("");
    localStorage.setItem("spotify_logged_user", JSON.stringify(matched));
    setCurrentUser(matched);
    setUsername("");
    setPassword("");
    window.location.hash = "#home";
  };

  return (
    <div className="login-container">
      <div className="login-logo">
        <i className="fa-brands fa-spotify"></i>
        <span>Spotify</span>
      </div>

      <h1>Log in to Spotify</h1>

      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email or username</label>
        <input
          type="text"
          id="email"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            if (error) setError("");
          }}
          placeholder="admin or mohak"
        />

        <label htmlFor="password">Password</label>
        <input
          type="password"
          id="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (error) setError("");
          }}
          placeholder="123"
        />

        {error && (
          <p
            style={{
              color: "#ff5c5c",
              background: "rgba(255, 92, 92, 0.12)",
              border: "1px solid rgba(255, 92, 92, 0.35)",
              padding: "10px 12px",
              borderRadius: "6px",
              fontSize: "13px",
              marginBottom: "14px",
              textAlign: "center"
            }}
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          className="login-button"
          style={{ border: "none", cursor: "pointer" }}
        >
          Log In
        </button>
      </form>

      <div
        style={{
          marginTop: "18px",
          padding: "10px 12px",
          borderRadius: "8px",
          background: "#1c1c1c",
          border: "1px solid #2e2e2e",
          fontSize: "12px",
          color: "#b3b3b3",
          textAlign: "center"
        }}
      >
        <strong style={{ color: "#1ed760" }}>Demo Login:</strong> Username:{" "}
        <code style={{ color: "#fff" }}>admin</code> | Password:{" "}
        <code style={{ color: "#fff" }}>123</code>
      </div>

      <p className="signup" style={{ marginTop: "20px" }}>
        <a href="#home">← Back to Home</a>
      </p>
    </div>
  );
}
