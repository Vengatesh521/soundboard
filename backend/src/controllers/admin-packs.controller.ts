import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthedRequest } from '../middleware/auth';

interface BundleFileInput {
  title: string;
  audioUrl: string;
  durationSeconds: number;
  fileFormat: 'MP3' | 'WAV';
  fileSizeKb: number;
  waveformJson: number[];
}

/** POST /api/admin/packs — admin publishes a sample pack (bundle) in one step:
 *  creates a PUBLISHED Sound row for every file in the bundle, then a SamplePack
 *  that references them, with its own poster image and free/paid price. */
export async function adminCreatePack(req: AuthedRequest, res: Response) {
  const { title, categoryId, price, posterUrl, isFeatured, files } = req.body as {
    title: string; categoryId: string; price: number; posterUrl?: string;
    isFeatured?: boolean; files: BundleFileInput[];
  };

  if (!title || !categoryId || !files?.length) {
    return res.status(400).json({ error: 'title, categoryId and at least one file are required' });
  }

  const baseSlug = title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const uniqueSuffix = Date.now().toString(36);

  // Each bundled file becomes its own real Sound row (so it's individually playable/downloadable too)
  const createdSounds = await Promise.all(
    files.map((f, i) =>
      prisma.sound.create({
        data: {
          title: f.title || `${title} — Track ${i + 1}`,
          slug: `${baseSlug}-${uniqueSuffix}-${i + 1}`,
          categoryId,
          tags: ['bundle', baseSlug],
          price: 0, // individual bundled tracks are free; the pack itself carries the price
          durationSeconds: f.durationSeconds,
          fileFormat: f.fileFormat,
          fileSizeKb: f.fileSizeKb,
          audioUrl: f.audioUrl,
          waveformJson: f.waveformJson,
          creatorId: req.user!.id,
          status: 'PUBLISHED'
        }
      })
    )
  );

  const pack = await prisma.samplePack.create({
    data: {
      title,
      slug: `${baseSlug}-pack-${uniqueSuffix}`,
      categoryId,
      price: price ?? 0,
      coverUrl: posterUrl ?? null,
      soundIds: createdSounds.map((s) => s.id),
      status: 'PUBLISHED',
      isFeatured: Boolean(isFeatured),
      creatorId: req.user!.id
    }
  });

  res.status(201).json({ pack, sounds: createdSounds });
}
