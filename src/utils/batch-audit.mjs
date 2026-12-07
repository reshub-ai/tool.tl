import { metadataGroup } from './compare-metadata.mjs';

export const SESSION_LIMITS = { files: 20, bytes: 150 * 1024 * 1024, perFile: 30 * 1024 * 1024, pixels: 40_000_000 };

export function fitsSession(existing, incoming) {
  return existing.length + incoming.length <= SESSION_LIMITS.files
    && incoming.every((file) => file.size <= SESSION_LIMITS.perFile)
    && [...existing, ...incoming].reduce((sum, file) => sum + file.size, 0) <= SESSION_LIMITS.bytes;
}

export function auditImage(image) {
  if (image.parseFailed) return { status: 'failed', groups: {}, fields: 0 };
  const groups = {};
  for (const [key, value] of Object.entries(image.exifData.all ?? {})) {
    if (value === undefined || value === null) continue;
    const group = metadataGroup(key);
    if (group !== 'other') (groups[group] ??= []).push(key);
  }
  const fields = Object.values(groups).reduce((sum, keys) => sum + keys.length, 0);
  return { status: fields ? 'review' : 'none', groups, fields };
}
