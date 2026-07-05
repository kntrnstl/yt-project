// routes/analyzeRoutes.js
import { Router } from 'express';
import { analyzeVideo } from '../controllers/analyzeController.js';

const router = Router();
router.post('/', analyzeVideo);

export default router;
