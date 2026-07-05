// routes/historyRoutes.js
import { Router } from 'express';
import { listHistory, removeHistoryEntry, clearAllHistory } from '../controllers/historyController.js';

const router = Router();
router.get('/', listHistory);
router.delete('/:id', removeHistoryEntry);
router.delete('/', clearAllHistory);

export default router;
