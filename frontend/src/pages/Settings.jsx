// pages/Settings.jsx
// Reads/writes GET & PUT /api/settings. Note: theme here is synced with the
// same ThemeContext used by the topbar toggle, so changing it in either
// place stays consistent.

import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';

export default function Settings() {
  const [settings, setSettings] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const { showToast } = useToast();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    api.get('/settings').then((res) => setSettings(res.data.data));
  }, []);

  function update(field, value) {
    setSettings((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    setIsSaving(true);
    try {
      await api.put('/settings', settings);
      showToast('Settings saved.', 'success');
    } catch {
      showToast('Could not save settings.', 'error');
    } finally {
      setIsSaving(false);
    }
  }

  if (!settings) return <p className="text-gray-400">Loading settings...</p>;

  return (
    <div className="max-w-xl mx-auto bg-paper-surface dark:bg-ink-surface rounded-2xl shadow-sm border border-paper-border dark:border-ink-border p-6 space-y-6">
      {/* Theme */}
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium text-ink dark:text-paper">Theme</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Light or dark mode</p>
        </div>
        <button
          onClick={toggleTheme}
          className="px-4 py-2 rounded-lg text-sm font-medium bg-paper dark:bg-ink text-gray-700 dark:text-gray-300 hover:bg-accent-soft dark:hover:bg-accent/10 transition-colors"
        >
          {theme === 'dark' ? 'Dark' : 'Light'}
        </button>
      </div>

      {/* Default format */}
      <div>
        <p className="font-medium text-ink dark:text-paper mb-2">Default format</p>
        <div className="flex gap-2">
          {['mp4', 'mp3'].map((f) => (
            <button
              key={f}
              onClick={() => update('defaultFormat', f)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                settings.defaultFormat === f
                  ? 'bg-accent text-ink'
                  : 'bg-paper dark:bg-ink text-gray-700 dark:text-gray-300'
              }`}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Default audio quality */}
      <div>
        <p className="font-medium text-ink dark:text-paper mb-2">Default audio quality</p>
        <div className="flex gap-2">
          {['128', '192', '320'].map((q) => (
            <button
              key={q}
              onClick={() => update('defaultAudioQuality', q)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                settings.defaultAudioQuality === q
                  ? 'bg-accent text-ink'
                  : 'bg-paper dark:bg-ink text-gray-700 dark:text-gray-300'
              }`}
            >
              {q} kbps
            </button>
          ))}
        </div>
      </div>

      {/* Default video quality */}
      <div>
        <p className="font-medium text-ink dark:text-paper mb-2">Default video quality</p>
        <div className="grid grid-cols-3 gap-2">
          {['best', '360p', '480p', '720p', '1080p'].map((q) => (
            <button
              key={q}
              onClick={() => update('defaultVideoQuality', q)}
              className={`py-2 rounded-lg text-sm font-medium transition-colors ${
                settings.defaultVideoQuality === q
                  ? 'bg-accent text-ink'
                  : 'bg-paper dark:bg-ink text-gray-700 dark:text-gray-300'
              }`}
            >
              {q === 'best' ? 'Best' : q}
            </button>
          ))}
        </div>
      </div>

      {/* Auto cleanup */}
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium text-ink dark:text-paper">Automatic cleanup</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Delete server-side files after each download completes
          </p>
        </div>
        <button
          onClick={() => update('autoCleanup', !settings.autoCleanup)}
          className={`w-11 h-6 rounded-full relative transition-colors ${
            settings.autoCleanup ? 'bg-accent' : 'bg-gray-300 dark:bg-gray-600'
          }`}
        >
          <span
            className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
              settings.autoCleanup ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      <button
        onClick={handleSave}
        disabled={isSaving}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-ink hover:bg-ink/90 disabled:opacity-40 dark:bg-paper dark:text-ink dark:hover:bg-paper/90 text-paper font-semibold transition-colors active:scale-[0.98]"
      >
        <Save size={16} />
        {isSaving ? 'Saving...' : 'Save Settings'}
      </button>
    </div>
  );
}
