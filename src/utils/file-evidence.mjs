import { jpegParts, jpegImageBytes } from './selective-jpeg.mjs';

export const EVIDENCE_LIMIT = 30 * 1024 * 1024;
const equal = (a, b) => a.length === b.length && a.every((value, index) => value === b[index]);
const digest = async (bytes) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))]
  .map((value) => value.toString(16).padStart(2, '0')).join('');
const checkCancelled = (signal) => { if (signal?.aborted) throw new Error('cancelled'); };

function codingBytes(bytes) {
  if (bytes[0] !== 255 || bytes[1] !== 216) return { status: 'not-jpeg' };
  try {
    const { parts } = jpegParts(bytes);
    // MPF may describe additional images; never label its first stream as the whole image.
    if (parts.some(({ marker, payload }) => marker === 0xe2
      && bytes[payload] === 77 && bytes[payload + 1] === 80 && bytes[payload + 2] === 70 && bytes[payload + 3] === 0)) {
      return { status: 'multi-image' };
    }
    return { status: 'checked', bytes: jpegImageBytes(bytes) };
  } catch { return { status: 'unsupported' }; }
}

/** Explicit, bounded local read. Equality is checked on bytes, not inferred from filenames or hashes. */
export async function compareFileEvidence(original, shared, { signal } = {}) {
  checkCancelled(signal);
  if (![original, shared].every((file) => file instanceof Blob && file.size <= EVIDENCE_LIMIT)) throw new Error('limit');
  if (!globalThis.crypto?.subtle) throw new Error('crypto');
  const before = new Uint8Array(await original.arrayBuffer());
  checkCancelled(signal);
  const after = new Uint8Array(await shared.arrayBuffer());
  checkCancelled(signal);
  const beforeHash = await digest(before);
  checkCancelled(signal);
  const afterHash = await digest(after);
  checkCancelled(signal);
  const left = codingBytes(before);
  const right = codingBytes(after);
  let jpeg = { status: 'unavailable', original: { status: left.status }, sharingCopy: { status: right.status } };
  if (left.status === 'checked' && right.status === 'checked') {
    const originalHash = await digest(left.bytes);
    checkCancelled(signal);
    const sharedHash = await digest(right.bytes);
    checkCancelled(signal);
    jpeg = { status: equal(left.bytes, right.bytes) ? 'same' : 'different',
      original: { status: 'checked', bytes: left.bytes.length, sha256: originalHash },
      sharingCopy: { status: 'checked', bytes: right.bytes.length, sha256: sharedHash } };
  }
  const info = (file, bytes, sha256) => ({ name: typeof file.name === 'string' ? file.name : '', bytes: bytes.length, sha256 });
  return { kind: 'local-file-byte-comparison', version: 1, hashAlgorithm: 'SHA-256',
    original: info(original, before, beforeHash), sharingCopy: info(shared, after, afterHash),
    fileBytesEqual: equal(before, after), jpeg,
    scope: 'Direct full-file byte equality and SHA-256. JPEG comparison excludes all APP/COM segments and includes coding markers and all scans accepted by the scanner; MPF and unsupported structures are not compared. No pixel, color, orientation, authenticity, ownership, platform-behavior or privacy certification. Filenames and hashes can identify files; no metadata values are included.' };
}
