// services/cleanupService.js
//
// yt-dlp/ffmpeg can leave behind partial files (.part, .ytdl) if a download
// is cancelled or fails partway through, plus leftover thumbnail/metadata
// files depending on flags used. This sweeps the temp/ folder clean.

import fs from 'fs';
import path from 'path';
import config from '../config/index.js';

export function cleanupTempFolder() {
  const files = fs.readdirSync(config.paths.temp);
  let removed = 0;
  for (const file of files) {
    fs.unlinkSync(path.join(config.paths.temp, file));
    removed++;
  }
  return removed;
}

// Deletes a single completed download file from downloads/ once it's been
// streamed to the client and the user's settings say to auto-clean up.
export function deleteDownloadedFile(filePath) {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}
