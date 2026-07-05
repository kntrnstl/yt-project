// services/ytdlpService.js
//
// Everything that talks to the yt-dlp binary lives here. We use Node's
// `execFile` (not `exec`) because execFile doesn't spawn a shell — it passes
// arguments as an array directly to the process, which avoids shell-injection
// risk from a malicious URL string (e.g. "url; rm -rf /").

import { execFile } from 'child_process';
import { promisify } from 'util';
import config from '../config/index.js';
import { AppError } from '../middleware/errorHandler.js';

const execFileAsync = promisify(execFile);

/**
 * Fetches metadata for a video without downloading it.
 * yt-dlp's `-j` flag dumps a single JSON object with everything we need:
 * title, uploader, duration, thumbnail, formats, etc.
 */
export async function getVideoInfo(url) {
  try {
    const { stdout } = await execFileAsync(
      config.binaries.ytDlp,
      [
        '-j', // dump JSON info, don't download
        '--no-warnings',
        '--no-playlist', // in case the URL is part of a playlist, just get this one video
        url,
      ],
      { maxBuffer: 1024 * 1024 * 20 } // 20MB buffer; format lists can be long
    );

    const info = JSON.parse(stdout);
    return normalizeVideoInfo(info);
  } catch (err) {
    // yt-dlp prints its actual error to stderr; surface a cleaner message.
    const stderr = err.stderr || '';
    if (stderr.includes('Video unavailable')) {
      throw new AppError('This video is unavailable or private.', 404);
    }
    if (stderr.includes('Unsupported URL') || stderr.includes('is not a valid URL')) {
      throw new AppError('That URL doesn\'t look like a valid YouTube video.', 400);
    }
    console.error('[ytdlpService] getVideoInfo failed:', stderr || err.message);
    throw new AppError('Could not retrieve video information. It may be unavailable, or yt-dlp/network access failed.', 502);
  }
}

/**
 * Takes yt-dlp's raw (very large, very messy) info JSON and trims it down
 * to exactly what our frontend needs, in a predictable shape.
 */
function normalizeVideoInfo(info) {
  // yt-dlp lists many formats (video-only, audio-only, combined). We surface
  // a curated set of common resolutions that actually exist for this video,
  // rather than every single format variant (which can be 100+ entries).
  const availableHeights = new Set(
    (info.formats || [])
      .filter((f) => f.vcodec && f.vcodec !== 'none' && f.height)
      .map((f) => f.height)
  );

  const targetResolutions = [360, 480, 720, 1080];
  const availableResolutions = targetResolutions.filter((h) => availableHeights.has(h));

  return {
    id: info.id,
    title: info.title,
    uploader: info.uploader || info.channel || 'Unknown',
    duration: info.duration || 0,
    thumbnail: info.thumbnail,
    uploadDate: info.upload_date || null, // 'YYYYMMDD' or null; formatted on the frontend/controller
    availableResolutions, // e.g. [360, 480, 720]
    hasAudio: (info.formats || []).some((f) => f.acodec && f.acodec !== 'none'),
    // Rough size estimate for the best available combined format, if yt-dlp provides one.
    estimatedSizeBytes: info.filesize || info.filesize_approx || null,
    originalUrl: info.webpage_url || null,
  };
}
