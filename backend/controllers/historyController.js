// controllers/historyController.js
import { getAllHistory, deleteHistoryEntry, clearHistory } from '../services/historyService.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

export const listHistory = asyncHandler(async (req, res) => {
  res.json({ success: true, data: getAllHistory() });
});

export const removeHistoryEntry = asyncHandler(async (req, res) => {
  const deleted = deleteHistoryEntry(req.params.id);
  if (!deleted) throw new AppError('History entry not found.', 404);
  res.json({ success: true });
});

export const clearAllHistory = asyncHandler(async (req, res) => {
  clearHistory();
  res.json({ success: true });
});
