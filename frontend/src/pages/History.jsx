// pages/History.jsx
// Lists all past downloads from GET /api/history, with search, individual
// delete, and clear-all. Fetches on mount.

import { useEffect, useMemo, useState } from 'react';
import { Search, Trash2, X, Inbox } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return 'Unknown size';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  return `${value.toFixed(1)} ${units[i]}`;
}

export default function History() {
  const [entries, setEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    setIsLoading(true);
    try {
      const res = await api.get('/history');
      setEntries(res.data.data);
    } catch {
      showToast('Could not load download history.', 'error');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete(id) {
    try {
      await api.delete(`/history/${id}`);
      setEntries((prev) => prev.filter((e) => e.id !== id));
      showToast('Entry deleted.', 'success');
    } catch {
      showToast('Could not delete this entry.', 'error');
    }
  }

  async function handleClearAll() {
    if (!confirm('Clear all download history? This cannot be undone.')) return;
    try {
      await api.delete('/history');
      setEntries([]);
      showToast('History cleared.', 'success');
    } catch {
      showToast('Could not clear history.', 'error');
    }
  }

  const filtered = useMemo(() => {
    if (!search.trim()) return entries;
    const q = search.toLowerCase();
    return entries.filter(
      (e) => e.title.toLowerCase().includes(q) || e.url.toLowerCase().includes(q)
    );
  }, [entries, search]);

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or URL..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-paper-border dark:border-ink-border bg-paper-surface dark:bg-ink-surface text-ink dark:text-paper placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        {entries.length > 0 && (
          <button
            onClick={handleClearAll}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 border border-red-200 dark:border-red-900 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
          >
            <Trash2 size={15} /> Clear all
          </button>
        )}
      </div>

      {isLoading && (
        <p className="text-sm text-gray-400 text-center py-8">Loading history...</p>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400 dark:text-gray-600">
          <div className="w-14 h-14 rounded-full bg-accent-soft dark:bg-accent/10 flex items-center justify-center mb-3">
            <Inbox size={26} className="text-accent" />
          </div>
          <p className="text-sm">
            {entries.length === 0 ? 'No downloads yet.' : 'No entries match your search.'}
          </p>
        </div>
      )}

      <div className="space-y-2">
        {filtered.map((entry) => (
          <div
            key={entry.id}
            className="flex items-center justify-between gap-4 bg-paper-surface dark:bg-ink-surface border border-paper-border dark:border-ink-border rounded-xl p-4"
          >
            <div className="min-w-0 flex-1">
              <p className="font-medium text-ink dark:text-paper truncate">{entry.title}</p>
              <p className="text-xs font-mono text-gray-500 dark:text-gray-400 mt-0.5">
                {entry.format.toUpperCase()} · {entry.quality} · {formatBytes(entry.sizeBytes)} ·{' '}
                {new Date(entry.downloadedAt).toLocaleString()}
              </p>
            </div>
            <button
              onClick={() => handleDelete(entry.id)}
              className="shrink-0 p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
              aria-label="Delete entry"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
