import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';

/** GET /api/packs — public listing, optionally filtered to featured packs. */
export async function listPacks(req: Request, res: Response) {
  const { featured, limit = '24' } = req.query as Record<string, string>;

  const where: any = { status: 'PUBLISHED' };
  if (featured === 'true') where.isFeatured = true;

  const packs = await prisma.samplePack.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: Math.min(Number(limit) || 24, 100),
    include: { creator: true, category: true }
  });

  res.json({ items: packs });
}
