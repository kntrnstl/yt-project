// controllers/settingsController.js
import { getSettings, updateSettings } from '../services/settingsService.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const fetchSettings = asyncHandler(async (req, res) => {
  res.json({ success: true, data: getSettings() });
});

export const saveSettings = asyncHandler(async (req, res) => {
  const updated = updateSettings(req.body);
  res.json({ success: true, data: updated });
});
