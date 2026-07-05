// utils/validateUrl.js
// Basic sanity-check that a string looks like a YouTube URL before we ever
// hand it to yt-dlp. This isn't exhaustive (yt-dlp itself will do the real
// validation), but it catches obvious junk early with a clear error message.

const YOUTUBE_HOST_PATTERN = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be|m\.youtube\.com)\/.+/i;

export function isValidYoutubeUrl(url) {
  if (typeof url !== 'string' || url.trim().length === 0) return false;
  return YOUTUBE_HOST_PATTERN.test(url.trim());
}
