// controllers/analyzeController.js
// Handles HTTP concerns for POST /api/analyze: validate input, call the
// service, format the response. No yt-dlp logic lives here directly.

import { getVideoInfo } from '../services/ytdlpService.js';
import { isValidYoutubeUrl } from '../utils/validateUrl.js';
import { formatDuration, formatUploadDate, formatBytes } from '../utils/formatters.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const analyzeVideo = asyncHandler(async (req, res) => {
  const { url } = req.body;

  if (!isValidYoutubeUrl(url)) {
    throw new AppError('Please provide a valid YouTube URL.', 400);
  }

  const info = await getVideoInfo(url);

  res.json({
    success: true,
    data: {
      id: info.id,
      title: info.title,
      uploader: info.uploader,
      thumbnail: info.thumbnail,
      duration: info.duration,
      durationFormatted: formatDuration(info.duration),
      uploadDate: formatUploadDate(info.uploadDate),
      availableResolutions: info.availableResolutions,
      hasAudio: info.hasAudio,
      estimatedSize: formatBytes(info.estimatedSizeBytes),
      originalUrl: info.originalUrl || url,
    },
  });
});
