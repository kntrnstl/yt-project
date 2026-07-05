// pages/Home.jsx
// The main flow: paste URL -> Analyze -> shows video info + format picker
// -> Download -> shows live progress -> triggers file save on completion.

import { useState } from 'react';
import { Search, Loader2, Download } from 'lucide-react';
import { useAnalyze } from '../hooks/useAnalyze';
import { useDownload } from '../hooks/useDownload';
import { useToast } from '../context/ToastContext';
import VideoInfoCard from '../components/VideoInfoCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import FormatSelector from '../components/FormatSelector';
import DownloadProgress from '../components/DownloadProgress';

export default function Home() {
  const [url, setUrl] = useState('');
  const [format, setFormat] = useState('mp4');
  const [quality, setQuality] = useState('best');

  const { videoInfo, isAnalyzing, error, analyze, reset: resetAnalyze } = useAnalyze();
  const { job, startDownload, cancelDownload, downloadFile, reset: resetDownload } = useDownload();
  const { showToast } = useToast();

  async function handleAnalyze(e) {
    e.preventDefault();
    if (!url.trim()) return;
    resetDownload();
    await analyze(url.trim());
  }

  async function handleDownload() {
    try {
      await startDownload({ url: url.trim(), format, quality, title: videoInfo.title });
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not start the download.', 'error');
    }
  }

  function handleCancel() {
    cancelDownload();
    showToast('Download cancelled.', 'error');
  }

  // Once the job completes, trigger the actual browser download once and
  // notify the user — this effect-like check runs on every render but only
  // *acts* the first time status flips to 'completed'.
  const [hasTriggeredSave, setHasTriggeredSave] = useState(false);
  if (job?.status === 'completed' && !hasTriggeredSave) {
    setHasTriggeredSave(true);
    downloadFile();
    showToast('Download complete! Check your browser downloads.', 'success');
  }
  if (job?.status !== 'completed' && hasTriggeredSave) {
    setHasTriggeredSave(false); // reset for the next download
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* URL input */}
      <div className="bg-paper-surface dark:bg-ink-surface rounded-2xl shadow-sm border border-paper-border dark:border-ink-border p-8">
        <h2 className="font-display text-xl font-semibold tracking-tight text-ink dark:text-paper mb-1">
          Paste a YouTube URL
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          We'll fetch the title, thumbnail, and available formats.
        </p>

        <form onSubmit={handleAnalyze} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="flex-1 min-w-0 px-4 py-3 rounded-xl border border-paper-border dark:border-ink-border bg-paper dark:bg-ink text-ink dark:text-paper placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-accent transition-shadow"
          />
          <button
            type="submit"
            disabled={isAnalyzing}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-50 text-ink font-semibold transition-colors active:scale-[0.98]"
          >
            {isAnalyzing ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
            Analyze
          </button>
        </form>

        {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
      </div>

      {isAnalyzing && <LoadingSkeleton />}

      {videoInfo && !isAnalyzing && (
        <>
          <VideoInfoCard video={videoInfo} />

          <div className="bg-paper-surface dark:bg-ink-surface rounded-2xl shadow-sm border border-paper-border dark:border-ink-border p-6 space-y-5">
            <FormatSelector
              format={format}
              quality={quality}
              onFormatChange={(f) => {
                setFormat(f);
                setQuality(f === 'mp3' ? '192' : 'best');
              }}
              onQualityChange={setQuality}
              availableResolutions={videoInfo.availableResolutions}
            />

            <button
              onClick={handleDownload}
              disabled={job && ['queued', 'downloading', 'converting'].includes(job.status)}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-ink hover:bg-ink/90 disabled:opacity-40 dark:bg-paper dark:text-ink dark:hover:bg-paper/90 text-paper font-semibold transition-colors active:scale-[0.98]"
            >
              <Download size={18} />
              Download {format.toUpperCase()}
            </button>
          </div>
        </>
      )}

      {job && <DownloadProgress job={job} onCancel={handleCancel} />}
    </div>
  );
}
