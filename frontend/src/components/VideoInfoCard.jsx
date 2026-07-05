// components/VideoInfoCard.jsx
// Displays the analyzed video's thumbnail, title, uploader, duration, and
// upload date. Pure presentational component — all data comes from props.

import { Clock, User, Calendar, HardDrive } from 'lucide-react';

export default function VideoInfoCard({ video }) {
  return (
    <div className="bg-paper-surface dark:bg-ink-surface rounded-2xl shadow-sm border border-paper-border dark:border-ink-border overflow-hidden">
      <div className="flex flex-col sm:flex-row gap-4 p-5">
        <img
          src={video.thumbnail}
          alt={video.title}
          className="w-full sm:w-56 h-32 object-cover rounded-xl bg-paper dark:bg-ink shrink-0 ring-1 ring-paper-border dark:ring-ink-border"
        />
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-semibold tracking-tight text-ink dark:text-paper line-clamp-2">
            {video.title}
          </h3>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1.5">
              <User size={14} /> {video.uploader}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock size={14} /> {video.durationFormatted}
            </span>
            {video.uploadDate && (
              <span className="flex items-center gap-1.5">
                <Calendar size={14} /> {video.uploadDate}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <HardDrive size={14} /> {video.estimatedSize}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
