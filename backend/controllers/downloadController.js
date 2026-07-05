// controllers/downloadController.js
// Handles POST /api/download (start), GET /api/download/:id/progress (poll),
// GET /api/download/:id/file (stream result), POST /api/download/:id/cancel.

import fs from 'fs';
import { startDownload, getJob, cancelDownload, STATUS } from '../services/downloadManager.js';
import { getVideoInfo } from '../services/ytdlpService.js';
import { addHistoryEntry } from '../services/historyService.js';
import { getSettings } from '../services/settingsService.js';
import { deleteDownloadedFile } from '../services/cleanupService.js';
import { isValidYoutubeUrl } from '../utils/validateUrl.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

const VALID_FORMATS = ['mp3', 'mp4'];
const VALID_MP3_QUALITIES = ['128', '192', '320'];
const VALID_MP4_QUALITIES = ['best', '360p', '480p', '720p', '1080p'];

export const startVideoDownload = asyncHandler(async (req, res) => {
  const { url, format, quality, title } = req.body;

  if (!isValidYoutubeUrl(url)) {
    throw new AppError('Please provide a valid YouTube URL.', 400);
  }
  if (!VALID_FORMATS.includes(format)) {
    throw new AppError(`Format must be one of: ${VALID_FORMATS.join(', ')}`, 400);
  }
  const validQualities = format === 'mp3' ? VALID_MP3_QUALITIES : VALID_MP4_QUALITIES;
  if (!validQualities.includes(quality)) {
    throw new AppError(`Quality for ${format} must be one of: ${validQualities.join(', ')}`, 400);
  }

  const jobId = startDownload({ url, format, quality, title });
  res.json({ success: true, data: { jobId } });
});

export const getDownloadProgress = asyncHandler(async (req, res) => {
  const job = getJob(req.params.id);
  res.json({ success: true, data: job });
});

export const cancelVideoDownload = asyncHandler(async (req, res) => {
  const job = cancelDownload(req.params.id);
  res.json({ success: true, data: job });
});

// Streams the completed file to the browser, records it in history, and
// (depending on settings) deletes the server-side copy afterward.
export const streamDownloadedFile = asyncHandler(async (req, res) => {
  const job = getJob(req.params.id);

  if (job.status !== STATUS.COMPLETED) {
    throw new AppError(`Download is not ready yet (status: ${job.status}).`, 400);
  }
  if (!job.filePath || !fs.existsSync(job.filePath)) {
    throw new AppError('The downloaded file could not be found on the server.', 404);
  }

  const stat = fs.statSync(job.filePath);
  const extension = job.format === 'mp3' ? 'mp3' : 'mp4';
  const safeTitle = (job.title || 'download').replace(/[\\/:*?"<>|]/g, '_'); // strip characters illegal in filenames
  const filename = `${safeTitle}.${extension}`;

  res.setHeader('Content-Length', stat.size);
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`
  );
  res.setHeader('Content-Type', job.format === 'mp3' ? 'audio/mpeg' : 'video/mp4');

  const stream = fs.createReadStream(job.filePath);
  stream.pipe(res);

  stream.on('end', async () => {
    // Try to fetch the title again for history if we didn't capture one
    // from yt-dlp's stdout during download.
    let title = job.title;
    if (!title) {
      try {
        const info = await getVideoInfo(job.url);
        title = info.title;
      } catch {
        title = 'Untitled video';
      }
    }

    addHistoryEntry({
      title,
      url: job.url,
      format: job.format,
      quality: job.quality,
      sizeBytes: stat.size,
    });

    const settings = getSettings();
    if (settings.autoCleanup) {
      deleteDownloadedFile(job.filePath);
    }
  });
});
