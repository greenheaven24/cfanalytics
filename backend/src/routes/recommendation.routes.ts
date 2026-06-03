import { Router } from 'express';
import {
  generateRecommendations,
  getRecommendations,
} from '../controllers/recommendation.controller';
import { validateHandle } from '../middleware/validation.middleware';

const router = Router();

router.post('/:handle/generate', validateHandle, generateRecommendations);
router.get('/:handle', validateHandle, getRecommendations);

export default router;
