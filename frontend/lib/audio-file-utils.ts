/** Decodes a real audio File (mp3/wav, any size the browser can handle) using
 *  the Web Audio API and extracts genuine waveform peaks + duration — the same
 *  technique real DAWs use, just reading actual samples instead of guessing. */
export async function analyzeAudioFile(file: File, barCount = 48): Promise<{ durationSeconds: number; bars: number[] }> {
  const arrayBuffer = await file.arrayBuffer();
  const AC = window.AudioContext || (window as any).webkitAudioContext;
  const ctx = new AC();

  try {
    const audioBuffer: AudioBuffer = await new Promise((resolve, reject) => {
      // decodeAudioData has a legacy callback form some browsers still prefer; try promise first
      const maybePromise = ctx.decodeAudioData(arrayBuffer.slice(0), resolve, reject);
      if (maybePromise && typeof (maybePromise as any).then === 'function') {
        (maybePromise as Promise<AudioBuffer>).then(resolve).catch(reject);
      }
    });

    const raw = audioBuffer.getChannelData(0); // first channel is enough for a preview waveform
    const blockSize = Math.floor(raw.length / barCount) || 1;
    const bars: number[] = [];
    for (let i = 0; i < barCount; i++) {
      let sum = 0;
      const start = i * blockSize;
      for (let j = 0; j < blockSize; j++) sum += Math.abs(raw[start + j] || 0);
      bars.push(Math.min(1, (sum / blockSize) * 4)); // scale up — raw averages are quiet
    }

    return { durationSeconds: audioBuffer.duration, bars };
  } finally {
    ctx.close();
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
