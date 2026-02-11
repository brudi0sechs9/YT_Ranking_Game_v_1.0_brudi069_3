const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// Twitch Avatar API (ohne OAuth)
app.get("/twitch-avatar/:username", async (req, res) => {
  const username = req.params.username.toLowerCase();
  console.log("Avatar-Request für:", username);

  try {
    const api = await fetch(`https://api.ivr.fi/v2/twitch/user?login=${username}`);
    const data = await api.json();

    if (Array.isArray(data) && data.length > 0 && data[0].logo) {
      return res.json({ avatarUrl: data[0].logo });
    }
  } catch (e) {
    console.error("Twitch API Fehler:", e);
  }

  // Fallback, falls User nicht existiert
  return res.json({
    avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=9146ff&color=fff`
  });
});

// API: Liste aller verfügbaren Channels (CSV-Dateien)
app.get("/api/channels", (req, res) => {
  const fs = require("fs");
  const dir = path.join(__dirname, "public/channels");

  try {
    const files = fs.readdirSync(dir)
      .filter(f => f.endsWith(".csv"))
      .map(f => f.replace(".csv", "")); // "aggro.csv" → "aggro"

    res.json(files);
  } catch (err) {
    console.error("Fehler beim Lesen des Channel-Ordners:", err);
    res.status(500).json({ error: "Konnte Channels nicht laden" });
  }
});


app.listen(PORT, () => {
  console.log(`Server läuft auf http://localhost:${PORT}`);
});
