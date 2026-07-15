import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import crypto from 'crypto';

export const s3 = new S3Client({
  region: 'auto',
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!
  }
});

const ALLOWED_AUDIO_TYPES = ['audio/mpeg', 'audio/wav', 'audio/x-wav'];
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_AUDIO_SIZE_MB = 2048; // 2GB — admin uploads can be large master files
const MAX_IMAGE_SIZE_MB = 10;

/** Generates a short-lived presigned PUT URL so the client uploads directly to
 *  object storage without the file ever passing through our API server.
 *  kind: 'audio' for sound files, 'image' for poster/thumbnail uploads. */
export async function createPresignedUpload(userId: string, contentType: string, sizeBytes: number, kind: 'audio' | 'image' = 'audio') {
  const allowedTypes = kind === 'audio' ? ALLOWED_AUDIO_TYPES : ALLOWED_IMAGE_TYPES;
  const maxSizeMb = kind === 'audio' ? MAX_AUDIO_SIZE_MB : MAX_IMAGE_SIZE_MB;

  if (!allowedTypes.includes(contentType)) {
    throw new Error(kind === 'audio' ? 'Unsupported file type — only MP3 and WAV are allowed' : 'Unsupported image type — only PNG, JPEG and WebP are allowed');
  }
  if (sizeBytes > maxSizeMb * 1024 * 1024) {
    throw new Error(`File exceeds ${maxSizeMb}MB limit`);
  }

  const extMap: Record<string, string> = { 'audio/mpeg': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };
  const ext = extMap[contentType] ?? 'bin';
  const prefix = kind === 'audio' ? 'sounds' : 'posters';
  const key = `${prefix}/${userId}/${crypto.randomUUID()}.${ext}`;

  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET,
    Key: key,
    ContentType: contentType
  });

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 600 }); // 10 min — large files need more time
  const publicUrl = `${process.env.S3_PUBLIC_URL}/${key}`;

  return { uploadUrl, key, publicUrl };
}
