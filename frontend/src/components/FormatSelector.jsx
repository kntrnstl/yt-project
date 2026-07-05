// components/FormatSelector.jsx
//
// Lets the user pick MP3 vs MP4, then shows quality options relevant to
// that choice. `availableResolutions` (from the analyzed video) is used to
// disable resolutions that don't actually exist for this particular video.

const MP3_QUALITIES = [
  { value: '128', label: '128 kbps' },
  { value: '192', label: '192 kbps' },
  { value: '320', label: '320 kbps' },
];

const MP4_QUALITIES = [
  { value: 'best', label: 'Best' },
  { value: '360p', label: '360p', height: 360 },
  { value: '480p', label: '480p', height: 480 },
  { value: '720p', label: '720p', height: 720 },
  { value: '1080p', label: '1080p', height: 1080 },
];

export default function FormatSelector({
  format,
  quality,
  onFormatChange,
  onQualityChange,
  availableResolutions = [],
}) {
  const qualityOptions = format === 'mp3' ? MP3_QUALITIES : MP4_QUALITIES;

  return (
    <div className="space-y-4">
      {/* Format toggle */}
      <div className="flex gap-2">
        {['mp4', 'mp3'].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => onFormatChange(f)}
            className={`flex-1 py-2.5 rounded-xl font-medium text-sm transition-colors ${
              format === f
                ? 'bg-accent text-ink'
                : 'bg-paper dark:bg-ink text-gray-700 dark:text-gray-300 hover:bg-accent-soft dark:hover:bg-accent/10'
            }`}
          >
            {f.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Quality options */}
      <div className="grid grid-cols-3 gap-2">
        {qualityOptions.map((opt) => {
          // For MP4 resolutions (not 'best'), disable options the video
          // doesn't actually offer, based on what analyze returned.
          const disabled =
            format === 'mp4' &&
            opt.height &&
            availableResolutions.length > 0 &&
            !availableResolutions.includes(opt.height);

          return (
            <button
              key={opt.value}
              type="button"
              disabled={disabled}
              onClick={() => onQualityChange(opt.value)}
              className={`py-2 rounded-lg text-sm font-medium border transition-colors ${
                disabled
                  ? 'opacity-40 cursor-not-allowed border-paper-border dark:border-ink-border text-gray-400'
                  : quality === opt.value
                  ? 'border-accent bg-accent-soft text-ink dark:bg-accent/10 dark:text-accent'
                  : 'border-paper-border dark:border-ink-border text-gray-600 dark:text-gray-300 hover:border-accent'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
