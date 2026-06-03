import { Router } from 'express';
import { getProfile, refreshProfile } from '../controllers/profile.controller';
import { validateHandle } from '../middleware/validation.middleware';

const router = Router();

router.get('/:handle', validateHandle, getProfile);
router.get('/:handle/refresh', validateHandle, refreshProfile);

export default router;
