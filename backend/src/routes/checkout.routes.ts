import { Router } from 'express';
import express from 'express';
import { requireAuth } from '../middleware/auth';
import * as checkout from '../controllers/checkout.controller';

const router = Router();

router.post('/session', requireAuth, checkout.createCheckoutSession);

// Note: this route needs express.raw() applied BEFORE express.json() in server.ts,
// since Stripe signature verification requires the untouched raw request body.
router.post('/webhook', express.raw({ type: 'application/json' }), checkout.handleStripeWebhook);

export default router;
