'use client';

import { useState } from 'react';
import DashboardShell from '@/components/DashboardShell';
import { API_BASE_URL, hasApi } from '@/lib/api-config';
import { analyzeAudioFile, formatFileSize } from '@/lib/audio-file-utils';
import styles from '@/components/DashboardShell.module.css';
import formStyles from './upload.module.css';

interface CategoryOption { id: string; name: string; }

export default function AdminUploadPage() {
  const [mode, setMode] = useState<'single' | 'bundle'>('single');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [bundleFiles, setBundleFiles] = useState<File[]>([]);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [pricing, setPricing] = useState<'free' | 'paid'>('free');
  const [price, setPrice] = useState('1.99');
  const [featured, setFeatured] = useState(true);
  const [status, setStatus] = useState<'idle' | 'analyzing' | 'uploading' | 'done' | 'error'>('idle');
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');

  const nav = [
    { label: 'Overview', href: '/admin' },
    { label: 'Upload sound', href: '/admin/upload', active: true },
    { label: 'Users', href: '/admin/users' },
    { label: 'Sounds', href: '/admin/sounds' },
    { label: 'Categories', href: '/admin/categories' }
  ];

  async function loadCategories() {
    if (!hasApi() || categories.length) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/categories`);
      const data = await res.json();
      setCategories(data.items ?? []);
    } catch {
      // silently ignore — form still works if the admin types things manually via backend later
    }
  }

  async function presign(file: File, kind: 'audio' | 'image') {
    const res = await fetch(`${API_BASE_URL}/api/uploads/presign`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contentType: file.type, sizeBytes: file.size, kind })
    });
    if (!res.ok) throw new Error((await res.json()).error || 'Could not get upload URL');
    return res.json() as Promise<{ uploadUrl: string; publicUrl: string }>;
  }

  async function putFile(uploadUrl: string, file: File) {
    const res = await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
    if (!res.ok) throw new Error('Upload to storage failed');
  }

  async function handleSingleSubmit() {
    if (!audioFile || !title || !categoryId) {
      setError('Audio file, title, and category are all required.');
      return;
    }

    setStatus('analyzing');
    setProgress('Reading audio file and extracting real waveform + duration…');
    const { durationSeconds, bars } = await analyzeAudioFile(audioFile);

    setStatus('uploading');
    setProgress(`Uploading audio file (${formatFileSize(audioFile.size)}) directly to storage…`);
    const audioPresign = await presign(audioFile, 'audio');
    await putFile(audioPresign.uploadUrl, audioFile);

    let posterUrl: string | undefined;
    if (posterFile) {
      setProgress('Uploading poster image…');
      const posterPresign = await presign(posterFile, 'image');
      await putFile(posterPresign.uploadUrl, posterFile);
      posterUrl = posterPresign.publicUrl;
    }

    setProgress('Publishing to SoundBoard…');
    const fileFormat = audioFile.type === 'audio/wav' || audioFile.type === 'audio/x-wav' ? 'WAV' : 'MP3';

    const createRes = await fetch(`${API_BASE_URL}/api/admin/sounds`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title, categoryId, tags: [],
        price: pricing === 'free' ? 0 : Number(price),
        durationSeconds, fileFormat,
        fileSizeKb: Math.round(audioFile.size / 1024),
        audioUrl: audioPresign.publicUrl, posterUrl,
        waveformJson: bars, isFeatured: featured
      })
    });

    if (!createRes.ok) throw new Error((await createRes.json()).error || 'Failed to publish sound');

    setStatus('done');
    setProgress('Published — it will now appear on the site (Popular section if featured).');
    setTitle(''); setAudioFile(null); setPosterFile(null);
  }

  async function handleBundleSubmit() {
    if (!bundleFiles.length || !title || !categoryId) {
      setError('At least one audio file, a title, and a category are all required for a bundle.');
      return;
    }
    if (!posterFile) {
      setError('A poster image is required for bundles — it\'s what displays on the pack card.');
      return;
    }

    setStatus('analyzing');
    setProgress('Uploading pack poster…');
    const posterPresign = await presign(posterFile, 'image');
    await putFile(posterPresign.uploadUrl, posterFile);

    const uploadedFiles: any[] = [];
    for (let i = 0; i < bundleFiles.length; i++) {
      const file = bundleFiles[i];
      setStatus('analyzing');
      setProgress(`Analyzing track ${i + 1} of ${bundleFiles.length} (${file.name})…`);
      const { durationSeconds, bars } = await analyzeAudioFile(file);

      setStatus('uploading');
      setProgress(`Uploading track ${i + 1} of ${bundleFiles.length} (${formatFileSize(file.size)})…`);
      const presigned = await presign(file, 'audio');
      await putFile(presigned.uploadUrl, file);

      uploadedFiles.push({
        title: file.name.replace(/\.[^.]+$/, ''),
        audioUrl: presigned.publicUrl,
        durationSeconds,
        fileFormat: file.type === 'audio/wav' || file.type === 'audio/x-wav' ? 'WAV' : 'MP3',
        fileSizeKb: Math.round(file.size / 1024),
        waveformJson: bars
      });
    }

    setProgress('Publishing bundle to SoundBoard…');
    const createRes = await fetch(`${API_BASE_URL}/api/admin/packs`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title, categoryId,
        price: pricing === 'free' ? 0 : Number(price),
        posterUrl: posterPresign.publicUrl,
        isFeatured: featured,
        files: uploadedFiles
      })
    });

    if (!createRes.ok) throw new Error((await createRes.json()).error || 'Failed to publish bundle');

    setStatus('done');
    setProgress(`Published — ${uploadedFiles.length} tracks bundled into "${title}".`);
    setTitle(''); setBundleFiles([]); setPosterFile(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!hasApi()) {
      setError('No backend connected yet. Set NEXT_PUBLIC_API_URL and configure R2/S3 credentials in the backend .env to enable real uploads (see README).');
      return;
    }

    try {
      if (mode === 'single') await handleSingleSubmit();
      else await handleBundleSubmit();
    } catch (err: any) {
      setStatus('error');
      setError(err.message || 'Something went wrong');
    }
  }

  return (
    <DashboardShell title="Admin" nav={nav}>
      <h2 style={{ fontSize: 20, marginBottom: 6 }}>Upload real sound files</h2>
      <p style={{ color: 'var(--text-dim)', fontSize: 13, marginBottom: 24 }}>
        Upload a single sound or a whole sample pack (bundle) — any size up to 2GB per
        file, large master files are fine, they go straight to object storage. Choose
        free or paid, add a poster image, and optionally feature it on the homepage.
      </p>

      {!hasApi() && (
        <div className={formStyles.notice}>
          <strong>Backend not connected.</strong> This form is fully wired but needs
          <code> NEXT_PUBLIC_API_URL</code> set and the backend running with real R2/S3
          + database credentials to actually store files. See the project README.
        </div>
      )}

      <form className={formStyles.form} onSubmit={handleSubmit}>
        <div className={formStyles.field}>
          Upload type
          <div className={formStyles.radioRow}>
            <label><input type="radio" checked={mode === 'single'} onChange={() => setMode('single')} /> Single sound</label>
            <label><input type="radio" checked={mode === 'bundle'} onChange={() => setMode('bundle')} /> Sample pack (bundle)</label>
          </div>
        </div>

        <label className={formStyles.field}>
          {mode === 'single' ? 'Title' : 'Pack title'}
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={mode === 'single' ? 'e.g. Studio Rain Loop — Full Length' : 'e.g. Lo-fi Loop Bundle Vol. 1'} required />
        </label>

        <label className={formStyles.field}>
          Category
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} onFocus={loadCategories} required>
            <option value="">Select a category…</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>

        {mode === 'single' ? (
          <label className={formStyles.field}>
            Audio file (MP3 or WAV, up to 2GB)
            <input
              type="file"
              accept="audio/mpeg,audio/wav,audio/x-wav"
              onChange={(e) => setAudioFile(e.target.files?.[0] ?? null)}
              required
            />
            {audioFile && <span className={formStyles.fileInfo}>{audioFile.name} · {formatFileSize(audioFile.size)}</span>}
          </label>
        ) : (
          <label className={formStyles.field}>
            Audio files (select multiple — MP3 or WAV, up to 2GB each)
            <input
              type="file"
              accept="audio/mpeg,audio/wav,audio/x-wav"
              multiple
              onChange={(e) => setBundleFiles(Array.from(e.target.files ?? []))}
              required
            />
            {bundleFiles.length > 0 && (
              <span className={formStyles.fileInfo}>
                {bundleFiles.length} file{bundleFiles.length > 1 ? 's' : ''} selected · {formatFileSize(bundleFiles.reduce((sum, f) => sum + f.size, 0))} total
              </span>
            )}
          </label>
        )}

        <label className={formStyles.field}>
          Poster image {mode === 'single'
            ? <span className={formStyles.optional}>(optional — helps users spot it quickly)</span>
            : <span className={formStyles.optional}>(required — this is the cover shown on the pack card)</span>}
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setPosterFile(e.target.files?.[0] ?? null)} required={mode === 'bundle'} />
          {posterFile && <span className={formStyles.fileInfo}>{posterFile.name} · {formatFileSize(posterFile.size)}</span>}
        </label>

        <div className={formStyles.field}>
          Pricing
          <div className={formStyles.radioRow}>
            <label><input type="radio" checked={pricing === 'free'} onChange={() => setPricing('free')} /> Free</label>
            <label><input type="radio" checked={pricing === 'paid'} onChange={() => setPricing('paid')} /> Paid</label>
            {pricing === 'paid' && (
              <input
                className={formStyles.priceInput}
                type="number" min="0.5" step="0.5"
                value={price} onChange={(e) => setPrice(e.target.value)}
                aria-label="Price in dollars"
              />
            )}
          </div>
        </div>

        <label className={formStyles.checkboxRow}>
          <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
          {mode === 'single' ? 'Feature in homepage "Popular" section' : 'Feature in homepage "Sample Packs" section'}
        </label>

        <button type="submit" className={formStyles.submit} disabled={status === 'analyzing' || status === 'uploading'}>
          {status === 'analyzing' || status === 'uploading' ? 'Publishing…' : mode === 'single' ? 'Publish sound' : 'Publish bundle'}
        </button>

        {progress && status !== 'error' && <p className={formStyles.progress}>{progress}</p>}
        {error && <p className={formStyles.error}>{error}</p>}
        {status === 'done' && <p className={formStyles.success}>✓ Published successfully.</p>}
      </form>
    </DashboardShell>
  );
}
