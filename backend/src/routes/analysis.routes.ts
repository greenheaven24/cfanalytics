import { Router } from 'express';
import {
  getRatingDistribution,
  getTopics,
  getActivity,
  getContests,
  getWeaknesses,
} from '../controllers/analysis.controller';
import { validateHandle } from '../middleware/validation.middleware';

const router = Router();

router.get('/:handle/rating', validateHandle, getRatingDistribution);
router.get('/:handle/topics', validateHandle, getTopics);
router.get('/:handle/activity', validateHandle, getActivity);
router.get('/:handle/contests', validateHandle, getContests);
router.get('/:handle/weaknesses', validateHandle, getWeaknesses);

export default router;
