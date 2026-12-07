import { cleanJpegContainers } from './jpeg-containers.mjs';
import { SESSION_LIMITS } from './batch-audit.mjs';

export const containerChoiceKey = (choices) => ['xmp', 'photoshop', 'comment'].map((key) => choices[key] ? '1' : '0').join('');
export const containerPlanMatches = (plan, file, key) => plan?.file === file && plan?.key === key;
const abort = (signal) => { if (signal?.aborted) throw new Error('cancelled'); };
const reasons = new Set(['unsupported', 'no-selection', 'no-match', 'verification']);

/** Use the real writer, returning byte inventory only, never segment contents or candidate JPEGs. */
export async function planContainerFile(file, choices, { signal } = {}) {
  abort(signal);
  const selection = Object.fromEntries(['xmp', 'photoshop', 'comment'].map((key) => [key, Boolean(choices[key])]));
  if (containerChoiceKey(selection) === '000') return { status: 'blocked', reason: 'no-selection' };
  if (!Number.isSafeInteger(file.size) || file.size < 0 || file.size > SESSION_LIMITS.perFile) return { status: 'blocked', reason: 'too-large' };
  let input;
  try { input = await file.arrayBuffer(); }
  catch { abort(signal); return { status: 'blocked', reason: 'read-failed' }; }
  abort(signal);
  if (input.byteLength !== file.size) return { status: 'blocked', reason: 'read-failed' };
  try {
    const result = cleanJpegContainers(input, selection);
    abort(signal);
    const removedBytes = result.removed.reduce((sum, segment) => sum + segment.bytes, 0);
    if (input.byteLength - result.bytes.byteLength !== removedBytes) return { status: 'blocked', reason: 'verification' };
    return { status: 'ready', removed: result.removed, remaining: result.remaining,
      inputBytes: input.byteLength, outputBytes: result.bytes.byteLength, removedBytes };
  } catch (error) {
    abort(signal);
    return { status: 'blocked', reason: reasons.has(error.message) ? error.message : 'unsupported' };
  }
}
