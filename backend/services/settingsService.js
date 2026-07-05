// services/settingsService.js
// Same simple read/write pattern as historyService, but for a single object
// instead of an array.

import fs from 'fs';
import config from '../config/index.js';

const DEFAULT_SETTINGS = {
  defaultFormat: 'mp4',
  defaultAudioQuality: '192',
  defaultVideoQuality: 'best',
  autoCleanup: true,
  theme: 'light',
};

export function getSettings() {
  try {
    const raw = fs.readFileSync(config.files.settings, 'utf-8');
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function updateSettings(partial) {
  const current = getSettings();
  const updated = { ...current, ...partial };
  fs.writeFileSync(config.files.settings, JSON.stringify(updated, null, 2));
  return updated;
}
