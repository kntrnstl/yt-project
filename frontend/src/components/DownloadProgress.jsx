// components/DownloadProgress.jsx
// Renders the live state of a download job: progress bar, percentage,
// speed, ETA, and a cancel button while active. Purely driven by the
// `job` object from useDownload.
//
// The active-state fill uses the `.tape-stripes` texture (defined in
// index.css) — an animated diagonal stripe, a nod to recording tape/VU
// meters, so the "in progress" moment feels tied to what the app actually
// does (converting media) rather than a generic flat bar.

import { X, Loader2, CheckCircle2, XCircle } from 'lucide-react';

const STATUS_LABELS = {
  queued: 'Starting…',
  downloading: 'Downloading',
  converting: 'Converting',
  completed: 'Completed',
  error: 'Failed',
  cancelled: 'Cancelled',
};

export default function DownloadProgress({ job, onCancel }) {
  if (!job) return null;

  const isActive = job.status === 'downloading' || job.status === 'converting' || job.status === 'queued';
  const isDone = job.status === 'completed';
  const isFailed = job.status === 'error' || job.status === 'cancelled';

  return (
    <div className="bg-paper-surface dark:bg-ink-surface rounded-2xl shadow-sm border border-paper-border dark:border-ink-border p-5">
      <div className="flex items-center justify-between mb-2">
        <span className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
          {isActive && <Loader2 size={16} className="animate-spin text-accent" />}
          {isDone && <CheckCircle2 size={16} className="text-green-600" />}
          {isFailed && <XCircle size={16} className="text-red-600" />}
          {STATUS_LABELS[job.status] || job.status}
        </span>
        {isActive && (
          <button
            onClick={onCancel}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-600 transition-colors"
          >
            <X size={14} /> Cancel
          </button>
        )}
      </div>

      <div className="w-full h-2.5 rounded-full bg-paper dark:bg-ink overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isActive ? 'bg-accent tape-stripes' : isDone ? 'bg-accent' : 'bg-gray-300 dark:bg-gray-600'
          }`}
          style={{ width: `${job.percent || 0}%` }}
        />
      </div>

      <div className="mt-2 flex justify-between text-xs font-mono text-gray-500 dark:text-gray-400">
        <span>{(job.percent || 0).toFixed(1)}%</span>
        <span>
          {job.speed && <>{job.speed} · </>}
          {job.eta && <>ETA {job.eta}</>}
        </span>
      </div>

      {isFailed && job.error && (
        <p className="mt-3 text-sm text-red-600 dark:text-red-400">{job.error}</p>
      )}
    </div>
  );
}
