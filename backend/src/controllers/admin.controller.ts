import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthedRequest } from '../middleware/auth';

/** POST /api/admin/sounds — admin publishes a real uploaded audio file directly
 *  (no draft step). Admin chooses free or paid and whether it appears in the
 *  homepage "Popular" section via isFeatured. */
export async function adminCreateSound(req: AuthedRequest, res: Response) {
  const {
    title, categoryId, tags, price, durationSeconds,
    fileFormat, fileSizeKb, audioUrl, posterUrl, waveformJson, isFeatured
  } = req.body;

  if (!title || !categoryId || !audioUrl) {
    return res.status(400).json({ error: 'title, categoryId and audioUrl are required' });
  }

  const slug = title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now().toString(36);

  const sound = await prisma.sound.create({
    data: {
      title,
      slug,
      categoryId,
      tags: tags ?? [],
      price: price ?? 0, // admin's choice — defaults to free
      durationSeconds: durationSeconds ?? 0,
      fileFormat: fileFormat ?? 'MP3',
      fileSizeKb: fileSizeKb ?? 0,
      audioUrl,
      posterUrl: posterUrl ?? null,
      waveformJson: waveformJson ?? [],
      creatorId: req.user!.id,
      status: 'PUBLISHED', // admin uploads go live immediately, no review queue
      isFeatured: Boolean(isFeatured)
    }
  });

  res.status(201).json(sound);
}

/** GET /api/admin/sounds — list everything the admin has uploaded, for the admin dashboard. */
export async function listAdminSounds(req: AuthedRequest, res: Response) {
  const sounds = await prisma.sound.findMany({
    where: { creatorId: req.user!.id },
    orderBy: { createdAt: 'desc' },
    include: { category: true }
  });
  res.json({ items: sounds });
}
