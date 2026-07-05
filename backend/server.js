// server.js
// Entry point: wires together middleware, routes, and starts the HTTP server.
// This file should stay "thin" — no business logic here, just app setup.

import 'dotenv/config'; // loads variables from a .env file into process.env
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import config from './config/index.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// --- Global middleware ---
app.use(cors({ origin: config.corsOrigin })); // allow the Vite frontend to call us
app.use(express.json()); // parse JSON request bodies into req.body

// Simple request logger so you can see traffic while developing.
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
  next();
});

// --- Health check route ---
// Useful for confirming the server is alive before any real features exist.
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'YouTube Downloader API is running' });
});

// --- Feature routes ---
import analyzeRoutes from './routes/analyzeRoutes.js';
import downloadRoutes from './routes/downloadRoutes.js';
import historyRoutes from './routes/historyRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';

app.use('/api/analyze', analyzeRoutes);
app.use('/api/download', downloadRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/settings', settingsRoutes);

// --- 404 handler for unmatched routes ---
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// --- Global error handler (must be registered last) ---
app.use(errorHandler);

// Ensure our working directories exist before we start accepting requests.
for (const dir of Object.values(config.paths)) {
  fs.mkdirSync(dir, { recursive: true });
}

app.listen(config.port, () => {
  console.log(`✅ Server running at http://localhost:${config.port}`);
});
