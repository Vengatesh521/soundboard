import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth';
import * as sounds from '../controllers/sounds.controller';

const router = Router();

router.get('/', sounds.listSounds);
router.get('/:slug', sounds.getSound);
router.post('/:slug/download', sounds.downloadSound); // requireAuth enforced conditionally inside (free vs paid)
router.post('/', requireAuth, requireRole('CREATOR', 'ADMIN'), sounds.createSound);

export default router;
