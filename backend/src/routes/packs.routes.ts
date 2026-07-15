import { Router } from 'express';
import { listPacks } from '../controllers/packs.controller';

const router = Router();

router.get('/', listPacks);

export default router;
