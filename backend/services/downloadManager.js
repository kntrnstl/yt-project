// services/downloadManager.js
//
// Manages the full lifecycle of a download: spawning yt-dlp, parsing its
// progress output line-by-line, tracking state in memory so the frontend can
// poll it, and supporting cancellation by killing the child process.
//
// We keep job state in a plain Map (in-memory only — cleared on server
// restart). That's fine for a personal single-user tool; a persistent queue
// would be overkill here.

import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import config from '../config/index.js';
import { AppError } from '../middleware/errorHandler.js';

// jobId -> { status, percent, speed, eta, error, filePath, title, format, quality, process }
const jobs = new Map();

const STATUS = {
  QUEUED: 'queued',
  DOWNLOADING: 'downloading',
  CONVERTING: 'converting',
  COMPLETED: 'completed',
  ERROR: 'error',
  CANCELLED: 'cancelled',
};

/**
 * Builds the yt-dlp CLI arguments for a given format/quality choice.
 * Kept separate from the spawn logic so it's easy to unit-test or tweak.
 */
function buildArgs(url, format, quality, outputTemplate) {
  const baseArgs = ['--no-warnings', '--no-playlist', '--newline',
    '--ffmpeg-location', config.binaries.ffmpeg,
    '-o', outputTemplate];

  if (format === 'mp3') {
    // -x extracts audio only; yt-dlp calls ffmpeg internally to do the
    // actual conversion, using the audio-quality value as target bitrate.
    const bitrate = quality || '192'; // '128' | '192' | '320'
    return [
      ...baseArgs,
      '-x',
      '--audio-format', 'mp3',
      '--audio-quality', `${bitrate}K`,
      url,
    ];
  }

  // MP4: pick a format string based on requested resolution.
  // 'best' = highest quality available, no height cap.
  //
  // We explicitly prefer an mp4 video stream + m4a (AAC) audio stream,
  // since YouTube's separate audio streams are usually Opus — which some
  // players (like Windows' built-in video app) can't play back inside an
  // MP4 container, even though the merged file itself isn't broken. This
  // falls back to the best available combo if no mp4/m4a pairing exists
  // for a given video.
  const heightCap = quality && quality !== 'best' ? quality.replace('p', '') : null;
  const formatString = heightCap
    ? `bestvideo[ext=mp4][height<=${heightCap}]+bestaudio[ext=m4a]/best[ext=mp4][height<=${heightCap}]/best[height<=${heightCap}]`
    : `bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best`;

  return [
    ...baseArgs,
    '-f', formatString,
    '--merge-output-format', 'mp4',
    url,
  ];
}

/**
 * Parses a single line of yt-dlp's stdout progress output, e.g.:
 *   [download]  45.2% of   10.00MiB at    1.02MiB/s ETA 00:05
 * Returns null if the line isn't a progress line we recognize.
 */
function parseProgressLine(line) {
  const match = line.match(
    /\[download\]\s+([\d.]+)% of\s+~?\s*([\d.]+\w+)(?:\s+at\s+([\d.]+\w+\/s|Unknown speed))?(?:\s+ETA\s+([\d:]+|Unknown))?/
  );
  if (!match) return null;

  const [, percent, totalSize, speed, eta] = match;
  return {
    percent: parseFloat(percent),
    totalSize,
    speed: speed && speed !== 'Unknown speed' ? speed : null,
    eta: eta && eta !== 'Unknown' ? eta : null,
  };
}

export function startDownload({ url, format, quality, title }) {
  // Personal-use guardrail from config: keep it simple, block concurrent
  // downloads rather than building a full queue system.
  const activeJob = [...jobs.values()].find(
    (j) => j.status === STATUS.DOWNLOADING || j.status === STATUS.CONVERTING
  );
  if (activeJob && config.limits.maxConcurrentDownloads <= 1) {
    throw new AppError('A download is already in progress. Please wait for it to finish or cancel it.', 409);
  }

  const jobId = uuidv4();
  const outputTemplate = path.join(config.paths.temp, `${jobId}.%(ext)s`);
  const args = buildArgs(url, format, quality, outputTemplate);

  const job = {
    id: jobId,
    status: STATUS.QUEUED,
    percent: 0,
    speed: null,
    eta: null,
    error: null,
    filePath: null,
    title: title || null,
    format,
    quality,
    url,
    process: null,
  };
  jobs.set(jobId, job);

  const child = spawn(config.binaries.ytDlp, args);
  job.process = child;
  job.status = STATUS.DOWNLOADING;

  let stderrBuffer = '';

  child.stdout.on('data', (chunk) => {
    const lines = chunk.toString().split('\n');
    for (const line of lines) {
      const progress = parseProgressLine(line);
      if (progress) {
        job.percent = progress.percent;
        job.speed = progress.speed;
        job.eta = progress.eta;
      }
      // yt-dlp prints "[ExtractAudio]" / "[Merger]" once download finishes
      // and ffmpeg conversion/muxing kicks in.
      if (line.includes('[ExtractAudio]') || line.includes('[Merger]') || line.includes('[VideoConvertor]')) {
        job.status = STATUS.CONVERTING;
      }
    }
  });

  child.stderr.on('data', (chunk) => {
    stderrBuffer += chunk.toString();
  });

  child.on('close', (code) => {
    if (job.status === STATUS.CANCELLED) return; // already handled by cancelDownload

    if (code !== 0) {
      job.status = STATUS.ERROR;
      job.error = summarizeError(stderrBuffer) || `yt-dlp exited with code ${code}`;
      return;
    }

    // Find whatever file yt-dlp actually produced. We pass `format` in so
    // we can look for the exact expected final filename first, rather than
    // grabbing the first alphabetically-sorted file in the folder (which
    // could be a leftover video-only or audio-only fragment from the merge).
    const producedFile = findProducedFile(jobId, format);
    if (!producedFile) {
      job.status = STATUS.ERROR;
      job.error = 'Download finished but the output file could not be located.';
      return;
    }

    // Move the finished file from temp/ into downloads/ so it's ready to
    // stream, and temp/ can be cleared independently.
    const finalPath = path.join(config.paths.downloads, path.basename(producedFile));
    fs.renameSync(producedFile, finalPath);

    job.status = STATUS.COMPLETED;
    job.percent = 100;
    job.filePath = finalPath;
  });

  child.on('error', (err) => {
    job.status = STATUS.ERROR;
    job.error = `Failed to start yt-dlp: ${err.message}`;
  });

  return jobId;
}

/**
 * Locates the file yt-dlp produced for a given job.
 *
 * For MP4, yt-dlp downloads video and audio as separate temp files, then
 * merges them into one final `${jobId}.mp4`. If we just grab the first
 * alphabetically-sorted file matching the jobId prefix, we can accidentally
 * pick up a leftover video-only fragment (e.g. `${jobId}.f137.mp4`) instead
 * of the real merged file.
 *
 * Fix: look for the exact expected final filename first. Only fall back to
 * scanning the folder if that's missing, and when we do fall back, pick the
 * *largest* file (the merged video), not just the first one found.
 */
function findProducedFile(jobId, format) {
  const expectedExt = format === 'mp3' ? 'mp3' : 'mp4';
  const expectedPath = path.join(config.paths.temp, `${jobId}.${expectedExt}`);
  if (fs.existsSync(expectedPath)) return expectedPath;

  const files = fs.readdirSync(config.paths.temp).filter((f) => f.startsWith(jobId));
  if (files.length === 0) return null;

  const withSizes = files.map((f) => {
    const fullPath = path.join(config.paths.temp, f);
    return { fullPath, size: fs.statSync(fullPath).size };
  });
  withSizes.sort((a, b) => b.size - a.size);
  return withSizes[0].fullPath;
}

function summarizeError(stderr) {
  if (!stderr) return null;
  if (stderr.includes('Video unavailable')) return 'This video is unavailable or private.';
  if (stderr.includes('ffmpeg not found') || stderr.includes('ffprobe')) {
    return 'FFmpeg could not be found. Make sure it is installed and on your PATH.';
  }
  const lines = stderr.trim().split('\n').filter(Boolean);
  return lines[lines.length - 1]?.replace(/^ERROR:\s*/, '') || null;
}

export function getJob(jobId) {
  const job = jobs.get(jobId);
  if (!job) throw new AppError('Download not found.', 404);
  const { process: _process, ...safeJob } = job;
  return safeJob;
}

export function cancelDownload(jobId) {
  const job = jobs.get(jobId);
  if (!job) throw new AppError('Download not found.', 404);

  if (job.status === STATUS.COMPLETED || job.status === STATUS.ERROR) {
    throw new AppError('This download has already finished; nothing to cancel.', 400);
  }

  job.process?.kill('SIGTERM');
  job.status = STATUS.CANCELLED;

  const partial = findProducedFile(jobId, job.format);
  if (partial) fs.unlinkSync(partial);

  return getJob(jobId);
}

export { STATUS };
