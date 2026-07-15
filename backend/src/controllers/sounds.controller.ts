import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthedRequest } from '../middleware/auth';

/** GET /api/sounds — search + filter + sort, paginated */
export async function listSounds(req: Request, res: Response) {
  const {
    q, category, format, sort = 'latest', featured,
    page = '1', limit = '24'
  } = req.query as Record<string, string>;

  const take = Math.min(Number(limit) || 24, 100);
  const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

  const where: any = { status: 'PUBLISHED' };
  if (q) where.OR = [{ title: { contains: q, mode: 'insensitive' } }, { tags: { has: q.toLowerCase() } }];
  if (category) where.category = { slug: category };
  if (format) where.fileFormat = format.toUpperCase();
  if (featured === 'true') where.isFeatured = true;

  const orderBy: any =
    sort === 'popular' ? { downloads: 'desc' } :
    sort === 'rating' ? { ratings: { _count: 'desc' } } :
    { createdAt: 'desc' }; // latest / default

  const [items, total] = await Promise.all([
    prisma.sound.findMany({ where, orderBy, take, skip, include: { creator: true, category: true } }),
    prisma.sound.count({ where })
  ]);

  res.json({ items, total, page: Number(page), pages: Math.ceil(total / take) });
}

/** GET /api/sounds/:slug */
export async function getSound(req: Request, res: Response) {
  const sound = await prisma.sound.findUnique({
    where: { slug: req.params.slug },
    include: { creator: true, category: true, ratings: true, comments: { include: { user: true }, take: 20, orderBy: { createdAt: 'desc' } } }
  });
  if (!sound || sound.status !== 'PUBLISHED') return res.status(404).json({ error: 'Sound not found' });

  await prisma.sound.update({ where: { id: sound.id }, data: { views: { increment: 1 } } });
  res.json(sound);
}

/** POST /api/sounds/:slug/download — records a download and returns the file URL.
 *  Free sounds (the default in this project): download immediately.
 *  Paid sounds (admin/creator can opt into this at upload time): requires a Purchase record. */
export async function downloadSound(req: AuthedRequest, res: Response) {
  const sound = await prisma.sound.findUnique({ where: { slug: req.params.slug } });
  if (!sound) return res.status(404).json({ error: 'Sound not found' });

  if (Number(sound.price) > 0) {
    if (!req.user) return res.status(401).json({ error: 'Log in to download this sound' });
    const owned = await prisma.purchase.findFirst({ where: { userId: req.user.id, soundId: sound.id } });
    if (!owned) return res.status(402).json({ error: 'Purchase required' });
  }

  if (req.user) {
    await prisma.download.create({ data: { userId: req.user.id, soundId: sound.id } });
  }
  await prisma.sound.update({ where: { id: sound.id }, data: { downloads: { increment: 1 } } });

  // In production: generate a short-lived signed URL via @aws-sdk/s3-request-presigner
  res.json({ downloadUrl: sound.audioUrl });
}

/** POST /api/sounds — creator upload (metadata; actual file goes through /api/uploads first) */
export async function createSound(req: AuthedRequest, res: Response) {
  const { title, categoryId, tags, price, durationSeconds, fileFormat, fileSizeKb, audioUrl, waveformJson } = req.body;

  const slug = title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  // Uploader chooses free or paid; if omitted, defaults to free (0).
  const sound = await prisma.sound.create({
    data: {
      title, slug, categoryId, tags, price: price ?? 0, durationSeconds, fileFormat, fileSizeKb,
      audioUrl, waveformJson, creatorId: req.user!.id, status: 'DRAFT'
    }
  });

  res.status(201).json(sound);
}
