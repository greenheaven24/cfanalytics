import { Router } from 'express';
import { generateReport, getLatestReport } from '../controllers/coach.controller';
import { validateHandle } from '../middleware/validation.middleware';

const router = Router();

router.post('/:handle/generate', validateHandle, generateReport);
router.get('/:handle/report', validateHandle, getLatestReport);

export default router;
