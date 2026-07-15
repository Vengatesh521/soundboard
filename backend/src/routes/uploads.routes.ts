import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireRole, AuthedRequest } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { createPresignedUpload } from '../lib/storage';

const router = Router();

const presignSchema = z.object({
  contentType: z.enum(['audio/mpeg', 'audio/wav', 'audio/x-wav', 'image/png', 'image/jpeg', 'image/webp']),
  sizeBytes: z.number().positive(),
  kind: z.enum(['audio', 'image']).default('audio')
});

/** POST /api/uploads/presign — creator/admin requests a direct-to-storage upload URL.
 *  Flow: client calls this -> PUTs the file to uploadUrl -> then POSTs sound metadata
 *  (including publicUrl) to POST /api/sounds or /api/admin/sounds. */
router.post('/presign', requireAuth, requireRole('CREATOR', 'ADMIN'), validateBody(presignSchema), async (req: AuthedRequest, res) => {
  try {
    const { contentType, sizeBytes, kind } = req.body;
    const result = await createPresignedUpload(req.user!.id, contentType, sizeBytes, kind);
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
