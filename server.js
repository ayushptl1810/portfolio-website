import express from "express";
import cors from "cors";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import contactHandler from "./src/server/contactHandler.js";
import spotifyHandler from "./src/server/spotifyHandler.js";
import dotenv from "dotenv";
import { Resend } from "resend";

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const DEPLOYED_URL = process.env.DEPLOYED_URL || "https://ayush.info";

// Behind a reverse proxy / CDN in production (Render, Vercel, Cloudflare, …)
// req.ip is the proxy's address unless we trust the X-Forwarded-For hop —
// without this, every rate limiter below buckets ALL users together.
// TRUST_PROXY: number of proxy hops (default 1), or "false" to disable locally.
const trustProxy = process.env.TRUST_PROXY ?? "1";
app.set("trust proxy", trustProxy === "false" ? false : Number(trustProxy));

// Security Headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://unpkg.com", "https://api.fontshare.com"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://api.fontshare.com"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        connectSrc: [
          "'self'", 
          "https://prod.spline.design", 
          "https://api.github.com", 
          "https://raw.githubusercontent.com",
          "https://events.spline.design",
          "https://*.google-analytics.com",
          "https://*.analytics.google.com"
        ],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "https://api.fontshare.com"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'self'", "https://www.youtube.com", "https://player.vimeo.com"],
        workerSrc: ["'self'", "blob:"],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);

// Middleware
// Lock CORS to our own origins — without this any site can call /api/* from
// a visitor's browser and burn our email quota.
const allowedOrigins = [
  DEPLOYED_URL,
  "http://localhost:5173",
  "http://localhost:3001",
  ...(process.env.EXTRA_CORS_ORIGINS
    ? process.env.EXTRA_CORS_ORIGINS.split(",").map((s) => s.trim())
    : []),
];
app.use(
  cors({
    origin(origin, cb) {
      // allow same-origin / curl / server-to-server (no Origin header)
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error("Not allowed by CORS"));
    },
  }),
);
app.use(express.json({ limit: "16kb" }));
app.use(express.static(join(__dirname, "dist")));

// --- Rate Limiters ---
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { error: "Message limit reached. Please try again in an hour." },
});

// API Routes
app.post("/api/contact", contactLimiter, (req, res) => contactHandler(req, res));

app.post("/api/spotify", apiLimiter, (req, res) => spotifyHandler(req, res));

// Spotify OAuth callback route
app.get("/callback", async (req, res) => {
  const { code, state, error } = req.query;

  if (error) {
    return res.redirect(
      `${DEPLOYED_URL}/web/about?spotify_error=${encodeURIComponent(error)}`
    );
  }

  if (!code) {
    return res.redirect(`${DEPLOYED_URL}/web/about?spotify_error=no_code`);
  }

  try {
    // Exchange code for tokens (state is verified server-side in the handler)
    const tokenResponse = await fetch(`${DEPLOYED_URL}/api/spotify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "callback", code, state }),
    });

    if (tokenResponse.ok) {
      res.redirect(`${DEPLOYED_URL}/web/about?spotify_success=true`);
    } else {
      res.redirect(
        `${DEPLOYED_URL}/web/about?spotify_error=token_exchange_failed`
      );
    }
  } catch (error) {
    console.error("Callback error:", error);
    res.redirect(`${DEPLOYED_URL}/web/about?spotify_error=callback_error`);
  }
});

// Simple ping for connectivity diagnostics
app.get("/api/ping", apiLimiter, (req, res) => {
  console.log("PING hit");
  res.json({ ok: true, ts: Date.now() });
});

// The SPA's not-found page: real 404 status so crawlers don't index it.
app.get("/404", (req, res) => {
  res.status(404).sendFile(join(__dirname, "dist", "index.html"));
});

// Serve React app for all other routes
app.get("*", (req, res) => {
  try {
    res.sendFile(join(__dirname, "dist", "index.html"));
  } catch (error) {
    res.status(404).send("Page not found");
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});
