import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth';
import * as admin from '../controllers/admin.controller';
import { adminCreatePack } from '../controllers/admin-packs.controller';

const router = Router();

router.use(requireAuth, requireRole('ADMIN'));
router.get('/sounds', admin.listAdminSounds);
router.post('/sounds', admin.adminCreateSound);
router.post('/packs', adminCreatePack);

export default router;
