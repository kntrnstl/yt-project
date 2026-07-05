// config/index.js
// Centralized configuration so we never scatter magic numbers/paths across the codebase.
// Anything environment-specific (ports, folder paths, limits) lives here.

import path from 'path';
import { fileURLToPath } from 'url';

// __dirname isn't available in ES modules by default, so we reconstruct it.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const config = {
  port: process.env.PORT || 5000,

  // Absolute paths to our working folders. Using absolute paths (not relative)
  // avoids bugs where the app behaves differently depending on which directory
  // you happened to launch `node` from.
  paths: {
    temp: path.join(__dirname, '..', 'temp'),
    downloads: path.join(__dirname, '..', 'downloads'),
    data: path.join(__dirname, '..', 'data'),
  },

  files: {
    history: path.join(__dirname, '..', 'data', 'history.json'),
    settings: path.join(__dirname, '..', 'data', 'settings.json'),
  },

  // Path to the yt-dlp and ffmpeg binaries. On most systems these are just
  // on the PATH, but making them configurable means you can point to a
  // specific binary if you ever need to (e.g. a pinned version).
  binaries: {
    ytDlp: process.env.YTDLP_PATH || 'yt-dlp',
    ffmpeg: process.env.FFMPEG_PATH || 'ffmpeg',
  },

  // Guardrails we'll rely on in later steps (validation, concurrency limits).
  limits: {
    maxConcurrentDownloads: 1, // personal use → keep it simple, one at a time for now
  },

  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
};

export default config;
