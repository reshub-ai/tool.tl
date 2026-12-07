import samples from '../data/public-camera-samples.json' with { type: 'json' };
import { readViewerImage } from './read-viewer-image.mjs';

export const PUBLIC_CAMERA_SAMPLES = samples;
export const publicCameraSample = (id) => samples.find((sample) => sample.id === id) ?? null;
const cancelled = (signal) => { if (signal?.aborted) throw new Error('cancelled'); };

/** Fixed same-origin, byte-bounded, hash-pinned public derivatives only. No arbitrary URL input. */
export async function loadPublicCamera(id, { signal, fetcher = fetch } = {}) {
  const sample = publicCameraSample(id);
  if (!sample) throw new Error('sample-id');
  cancelled(signal);
  const response = await fetcher(sample.url, { signal, redirect: 'error' });
  if (!response.ok) throw new Error('sample-http');
  if (Number(response.headers.get('content-length')) > sample.bytes) {
    await response.body?.cancel();
    throw new Error('sample-integrity');
  }
  const reader = response.body?.getReader();
  if (!reader) throw new Error('sample-http');
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      cancelled(signal);
      const part = await reader.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > sample.bytes) throw new Error('sample-integrity');
      chunks.push(part.value);
    }
    cancelled(signal);
  } catch (error) {
    try { await reader.cancel(); } catch { /* Preserve the original read/cancellation failure. */ }
    throw error;
  } finally { reader.releaseLock(); }
  if (size !== sample.bytes) throw new Error('sample-integrity');
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  if (!globalThis.crypto?.subtle) throw new Error('sample-crypto');
  const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map((value) => value.toString(16).padStart(2, '0')).join('');
  cancelled(signal);
  if (hash !== sample.sha256) throw new Error('sample-integrity');
  const reading = await readViewerImage(Object.assign(bytes, { name: `${sample.id}.jpg`, type: 'image/jpeg' }));
  cancelled(signal);
  if (reading.parseFailed || reading.hasGps || JSON.stringify(Object.keys(reading.exifData.all).sort()) !== JSON.stringify(sample.fieldNames)
    || Object.entries(sample.fields).some(([key, value]) => reading.exifData.all[key] !== value)) throw new Error('sample-reading');
  return { sample, file: new File([bytes], `${sample.id}.jpg`, { type: 'image/jpeg' }), reading };
}
