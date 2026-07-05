// routes/downloadRoutes.js
import { Router } from 'express';
import {
  startVideoDownload,
  getDownloadProgress,
  cancelVideoDownload,
  streamDownloadedFile,
} from '../controllers/downloadController.js';

const router = Router();
router.post('/', startVideoDownload);
router.get('/:id/progress', getDownloadProgress);
router.get('/:id/file', streamDownloadedFile);
router.post('/:id/cancel', cancelVideoDownload);

export default router;
