// hooks/useAnalyze.js
// Encapsulates the "analyze a URL" flow: loading state, error state, and
// the resulting video info, so Home.jsx just calls `analyze(url)`.

import { useState } from 'react';
import api from '../services/api';

export function useAnalyze() {
  const [videoInfo, setVideoInfo] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');

  async function analyze(url) {
    setError('');
    setVideoInfo(null);
    setIsAnalyzing(true);
    try {
      const res = await api.post('/analyze', { url });
      setVideoInfo(res.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong while analyzing the video.');
    } finally {
      setIsAnalyzing(false);
    }
  }

  function reset() {
    setVideoInfo(null);
    setError('');
  }

  return { videoInfo, isAnalyzing, error, analyze, reset };
}
