import { Request, Response } from 'express';
import Stripe from 'stripe';
import { prisma } from '../lib/prisma';
import { AuthedRequest } from '../middleware/auth';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-04-10' });

const PLATFORM_FEE_PERCENT = 0.15; // SoundBoard keeps 15%, creator gets 85%

/** POST /api/checkout/session — creates a Stripe Checkout session for a sound or pack. */
export async function createCheckoutSession(req: AuthedRequest, res: Response) {
  const { soundId, samplePackId } = req.body;

  const item = soundId
    ? await prisma.sound.findUnique({ where: { id: soundId }, include: { creator: true } })
    : await prisma.samplePack.findUnique({ where: { id: samplePackId }, include: { creator: true } });

  if (!item) return res.status(404).json({ error: 'Item not found' });
  if (Number(item.price) <= 0) return res.status(400).json({ error: 'This item is free — no checkout needed' });

  const amountCents = Math.round(Number(item.price) * 100);
  const platformFeeCents = Math.round(amountCents * PLATFORM_FEE_PERCENT);

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [{
      price_data: {
        currency: 'usd',
        product_data: { name: item.title },
        unit_amount: amountCents
      },
      quantity: 1
    }],
    // Routes the creator's share directly to their connected Stripe account
    payment_intent_data: item.creator.stripeAccountId ? {
      application_fee_amount: platformFeeCents,
      transfer_data: { destination: item.creator.stripeAccountId }
    } : undefined,
    metadata: {
      userId: req.user!.id,
      soundId: soundId ?? '',
      samplePackId: samplePackId ?? '',
      amount: String(Number(item.price)),
      platformFee: String(platformFeeCents / 100)
    },
    success_url: `${process.env.CLIENT_URL}/sounds/${'slug' in item ? item.slug : ''}?purchased=1`,
    cancel_url: `${process.env.CLIENT_URL}/sounds/${'slug' in item ? item.slug : ''}`
  });

  res.json({ checkoutUrl: session.url });
}

/** POST /api/checkout/webhook — Stripe calls this on payment completion.
 *  Must be mounted with express.raw({type: 'application/json'}), not express.json(). */
export async function handleStripeWebhook(req: Request, res: Response) {
  const sig = req.headers['stripe-signature'] as string;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    return res.status(400).send(`Webhook signature verification failed: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const { userId, soundId, samplePackId, amount, platformFee } = session.metadata!;

    await prisma.purchase.create({
      data: {
        userId,
        soundId: soundId || null,
        samplePackId: samplePackId || null,
        amount: Number(amount),
        platformFee: Number(platformFee),
        stripePaymentId: session.payment_intent as string
      }
    });

    await prisma.notification.create({
      data: {
        userId,
        type: 'sale',
        message: 'Your purchase is ready to download.'
      }
    });
  }

  res.json({ received: true });
}
