import { selectivelyCleanJpeg } from './selective-jpeg.mjs';
import { SESSION_LIMITS } from './batch-audit.mjs';

export const cleanupChoiceKey = (choices) => ['location', 'identifiers', 'dates', 'text'].map((key) => choices[key] ? '1' : '0').join('');
export const cleanupPlanMatches = (plan, file, key) => plan?.file === file && plan?.key === key;
const checkAbort = (signal) => { if (signal?.aborted) throw new Error('cancelled'); };
const reasons = new Set(['unsupported', 'no-selection', 'no-exif', 'no-match', 'verification']);

/** Dry-run the actual writer; expose record addresses only, never input values or candidate bytes. */
export async function planSelectiveFile(file, choices, { signal } = {}) {
  checkAbort(signal);
  const selection = Object.fromEntries(['location', 'identifiers', 'dates', 'text'].map((key) => [key, Boolean(choices[key])]));
  if (cleanupChoiceKey(selection) === '0000') return { status: 'blocked', reason: 'no-selection' };
  if (!Number.isSafeInteger(file.size) || file.size > SESSION_LIMITS.perFile || file.size < 0) return { status: 'blocked', reason: 'too-large' };
  let input;
  try { input = await file.arrayBuffer(); }
  catch { checkAbort(signal); return { status: 'blocked', reason: 'read-failed' }; }
  checkAbort(signal);
  if (input.byteLength !== file.size) return { status: 'blocked', reason: 'read-failed' };
  try {
    const result = selectivelyCleanJpeg(input, selection);
    checkAbort(signal);
    return { status: 'ready', removed: result.removed, inputBytes: input.byteLength, outputBytes: result.bytes.byteLength };
  } catch (error) {
    checkAbort(signal);
    return { status: 'blocked', reason: reasons.has(error.message) ? error.message : 'unsupported' };
  }
}
