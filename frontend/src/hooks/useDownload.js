// hooks/useDownload.js
//
// Manages the full download lifecycle from the frontend's perspective:
// start a job, poll its progress every second, and trigger a browser file
// download once it's complete. Polling (not WebSockets) keeps this simple
// and easy to follow — a natural upgrade path later would be Server-Sent
// Events or a WebSocket if polling ever feels too chatty.

import { useEffect, useRef, useState } from 'react';
import api from '../services/api';

const POLL_INTERVAL_MS = 1000;

export function useDownload() {
  const [job, setJob] = useState(null); // { id, status, percent, speed, eta, error, ... }
  const pollRef = useRef(null);

  function stopPolling() {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }

  // Always clean up the interval if the component unmounts mid-download.
  useEffect(() => stopPolling, []);

  async function startDownload({ url, format, quality, title }) {
    stopPolling();
    setJob(null);

    const res = await api.post('/download', { url, format, quality, title });
    const jobId = res.data.data.jobId;
    setJob({ id: jobId, status: 'queued', percent: 0 });

    pollRef.current = setInterval(async () => {
      try {
        const progressRes = await api.get(`/download/${jobId}/progress`);
        const latest = progressRes.data.data;
        setJob(latest);

        if (['completed', 'error', 'cancelled'].includes(latest.status)) {
          stopPolling();
        }
      } catch {
        stopPolling();
      }
    }, POLL_INTERVAL_MS);

    return jobId;
  }

  async function cancelDownload() {
    if (!job?.id) return;
    stopPolling();
    const res = await api.post(`/download/${job.id}/cancel`);
    setJob(res.data.data);
  }

  // Triggers the browser's native file save — we can't use Axios here in a
  // way that streams straight to disk, so we just point the browser at the
  // URL directly, the same way clicking a normal download link would.
  //
  // Uses the same base URL as the shared `api` instance (VITE_API_URL in
  // production, '/api' + Vite's dev proxy locally) rather than hardcoding
  // '/api' — a hardcoded relative path would break once the frontend
  // (Vercel) and backend (Render) live on different domains.
  function downloadFile() {
    if (!job?.id) return;
    const apiBase = import.meta.env.VITE_API_URL || '/api';
    window.location.href = `${apiBase}/download/${job.id}/file`;
  }

  function reset() {
    stopPolling();
    setJob(null);
  }

  return { job, startDownload, cancelDownload, downloadFile, reset };
}
