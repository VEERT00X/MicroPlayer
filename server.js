import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SP_CLIENT_ID = process.env.SP_CLIENT_ID;
const SP_CLIENT_SECRET = process.env.SP_CLIENT_SECRET;
const SP_REDIRECT_URI = process.env.SP_REDIRECT_URI;
const ROOT_URL = process.env.ROOT_URL;
const SECURE = process.env.NODE_ENV === "production";

app.use(
  cors({
    origin: ROOT_URL,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.get("/api/login", (req, res) => {
  const scopes =
    "streaming user-read-email user-read-private user-library-read user-library-modify user-read-playback-state user-modify-playback-state";

  const authURL =
    "https://accounts.spotify.com/authorize" +
    `?client_id=${SP_CLIENT_ID}` +
    `&response_type=code` +
    `&redirect_uri=${encodeURIComponent(SP_REDIRECT_URI)}` +
    `&scope=${encodeURIComponent(scopes)}`;

  res.redirect(authURL);
});

app.get("/api/callback", async (req, res) => {
  const code = req.query.code;

  if (!code) return res.status(400).send("Missing authorization code");

  try {
    const response = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization:
          "Basic " +
          Buffer.from(
            SP_CLIENT_ID + ":" + SP_CLIENT_SECRET
          ).toString("base64"),
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code: code,
        redirect_uri: SP_REDIRECT_URI,
      }),
    });

    const data = await response.json();
    const maxAge = data.expires_in * 1000;

    if (!data.access_token) return res.status(500).json(data);

    res.cookie("spotify_access_token", data.access_token, {
      httpOnly: true,
      secure: SECURE,
      sameSite: SECURE ? "none" : "lax",
      maxAge,
      path: "/",
    });

    res.cookie("spotify_refresh_token", data.refresh_token, {
      httpOnly: true,
      secure: SECURE,
      sameSite: SECURE ? "none" : "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    res.cookie("spotify_token_expiry", Date.now() + maxAge, {
      httpOnly: true,
      secure: SECURE,
      sameSite: SECURE ? "none" : "lax",
      maxAge,
      path: "/",
    });

    return res.redirect(ROOT_URL);
  } catch {
    return res.status(500).send("Auth failed");
  }
});

app.get("/api/auth/me", (req, res) => {
  const token = req.cookies.spotify_access_token;
  const expiry = req.cookies.spotify_token_expiry;

  if (!token) return res.status(401).json({ authenticated: false });

  return res.json({
    authenticated: true,
    access_token: token,
    expires_in: expiry
      ? Math.max(0, Math.floor((Number(expiry) - Date.now()) / 1000))
      : 3600,
  });
});

app.get("/api/auth/refresh", async (req, res) => {
  const refreshToken = req.cookies.spotify_refresh_token;

  if (!refreshToken) return res.status(401).json({ error: "No refresh token" });

  try {
    const response = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization:
          "Basic " +
          Buffer.from(
            SP_CLIENT_ID + ":" + SP_CLIENT_SECRET
          ).toString("base64"),
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
    });

    const data = await response.json();
    const maxAge = data.expires_in * 1000;
    const expiry = Date.now() + maxAge;

    if (!data.access_token) return res.status(500).json(data);

    res.cookie("spotify_access_token", data.access_token, {
      httpOnly: true,
      secure: SECURE,
      sameSite: SECURE ? "none" : "lax",
      path: "/",
    });

    res.cookie("spotify_token_expiry", expiry, {
      httpOnly: true,
      secure: SECURE,
      sameSite: SECURE ? "none" : "lax",
      maxAge,
      path: "/",
    });

    return res.json({
      access_token: data.access_token,
      expires_in: data.expires_in || 3600,
    });
  } catch {
    return res.status(500).json({ error: "Failed to refresh token" });
  }
});

app.get("/api/logout", (req, res) => {
  const options = {
    httpOnly: true,
    secure: SECURE,
    sameSite: SECURE ? "none" : "lax",
    path: "/",
  };

  res.clearCookie("spotify_access_token", options);
  res.clearCookie("spotify_refresh_token", options);
  res.clearCookie("spotify_token_expiry", options);

  return res.json({ success: true });
});

const hideEmail = (email) => {
  const [localPart, domain] = email.split("@");
  return localPart[0] + "****" + localPart.slice(-1) + "@" + domain;
};

app.get("/api/account", async (req, res) => {
  const token = req.cookies.spotify_access_token;

  if (!token) return res.status(401).json({ error: "Not authenticated" });

  try {
    const response = await fetch("https://api.spotify.com/v1/me", {
      headers: {
        Authorization: "Bearer " + token,
      },
    });

    const data = await response.json();

    if (response.status === 401)
      return res.status(401).json({ error: "Token expired" });

    if (response.status !== 200)
      return res.status(response.status).json(data);

    return res.json({
      display_name: data.display_name || "Unknown",
      profilePicture: data.images?.[0]?.url || null,
      email: data.email ? hideEmail(data.email) : "Not provided",
    });
  } catch {
    return res.status(500).json({ error: "Failed to fetch account" });
  }
});

app.post("/api/spotify/setVolume", (req, res) => {
  const token = req.cookies.spotify_access_token;
  const { volume } = req.body;

  if (!token) return res.status(401).json({ error: "Not authenticated" });

  if (typeof volume !== "number" || volume < 0 || volume > 100)
    return res.status(400).json({ error: "Invalid volume value" });

  fetch(
    "https://api.spotify.com/v1/me/player/volume?volume_percent=" + volume,
    {
      method: "PUT",
      headers: {
        Authorization: "Bearer " + token,
      },
    }
  )
    .then((response) => {
      if (response.status === 204)
        return res.json({ success: true });

      return response.json().then((data) => {
        res.status(response.status).json(data);
      });
    })
    .catch(() => {
      res.status(500).json({ error: "Failed to set volume" });
    });
});

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "client", "dist")));

  app.get(/.*/, (req, res) => {
    res.sendFile(path.join(__dirname, "client", "dist", "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`Server READY on port ${PORT}`);
});