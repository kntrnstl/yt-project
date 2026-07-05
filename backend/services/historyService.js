// services/historyService.js
//
// Reads/writes backend/data/history.json. This is intentionally simple:
// read the whole array, mutate it in memory, write the whole array back.
// Fine for a personal tool with dozens/hundreds of entries; would need to
// switch to a real database if this ever needed to scale to many users or
// thousands of records.

import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import config from '../config/index.js';

function readHistory() {
  try {
    const raw = fs.readFileSync(config.files.history, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return []; // file missing or corrupt -> start fresh rather than crash
  }
}

function writeHistory(entries) {
  fs.writeFileSync(config.files.history, JSON.stringify(entries, null, 2));
}

export function getAllHistory() {
  // Newest first, since that's what's most useful to see.
  return readHistory().sort((a, b) => new Date(b.downloadedAt) - new Date(a.downloadedAt));
}

export function addHistoryEntry({ title, url, format, quality, sizeBytes }) {
  const entries = readHistory();
  const entry = {
    id: uuidv4(),
    title,
    url,
    format,
    quality,
    sizeBytes,
    downloadedAt: new Date().toISOString(),
  };
  entries.push(entry);
  writeHistory(entries);
  return entry;
}

export function deleteHistoryEntry(id) {
  const entries = readHistory();
  const filtered = entries.filter((e) => e.id !== id);
  writeHistory(filtered);
  return filtered.length !== entries.length; // true if something was actually deleted
}

export function clearHistory() {
  writeHistory([]);
}
