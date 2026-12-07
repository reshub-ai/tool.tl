import { jpegParts, jpegImageBytes } from './selective-jpeg.mjs';

const starts = (bytes, part, text) => part.payload !== undefined && part.payload + text.length <= part.end
  && [...text].every((char, index) => bytes[part.payload + index] === char.charCodeAt(0));

export function containerType(bytes, part) {
  if (part.marker === 0xe1 && starts(bytes, part, 'Exif\0\0')) return 'exif';
  if (part.marker === 0xe1 && starts(bytes, part, 'http://ns.adobe.com/xap/1.0/\0')) return 'xmp';
  if (part.marker === 0xe1 && starts(bytes, part, 'http://ns.adobe.com/xmp/extension/\0')) return 'extended-xmp';
  if (part.marker === 0xed && starts(bytes, part, 'Photoshop 3.0\0')) return 'photoshop';
  if (part.marker === 0xfe) return 'comment';
  if (part.marker === 0xe2 && starts(bytes, part, 'ICC_PROFILE\0')) return 'icc';
  if (part.marker === 0xe2 && starts(bytes, part, 'MPF\0')) return 'mpf';
  return part.marker >= 0xe0 && part.marker <= 0xef ? `APP${part.marker - 0xe0}` : null;
}

export function jpegInventory(input) {
  const { bytes, parts } = jpegParts(input);
  return parts.flatMap((part, index) => {
    const type = containerType(bytes, part);
    return type ? [{ id: index, type, bytes: part.end - part.start, part }] : [];
  });
}

/** Remove only explicitly selected whole segments; retain EXIF orientation and color/decoder data. */
export function cleanJpegContainers(input, choices) {
  if (!['xmp', 'photoshop', 'comment'].some((key) => choices[key])) throw new Error('no-selection');
  const { bytes, parts } = jpegParts(input);
  const inventory = jpegInventory(bytes);
  if (inventory.some((item) => item.type === 'mpf')) throw new Error('unsupported');
  const matches = (type) => (choices.xmp && ['xmp', 'extended-xmp'].includes(type))
    || (choices.photoshop && type === 'photoshop') || (choices.comment && type === 'comment');
  const selected = inventory.filter((item) => matches(item.type));
  if (!selected.length) throw new Error('no-match');
  const remove = new Set(selected.map((item) => item.id));
  const keep = parts.filter((_, index) => !remove.has(index));
  const output = new Uint8Array(keep.reduce((sum, part) => sum + part.end - part.start, 0));
  let offset = 0;
  for (const part of keep) { output.set(bytes.subarray(part.start, part.end), offset); offset += part.end - part.start; }
  const beforeImage = jpegImageBytes(bytes);
  const afterImage = jpegImageBytes(output);
  if (beforeImage.length !== afterImage.length || !beforeImage.every((value, index) => value === afterImage[index])) throw new Error('verification');
  const remaining = jpegInventory(output).map(({ id, type, bytes }) => ({ id, type, bytes }));
  if (remaining.some((item) => matches(item.type))) throw new Error('verification');
  return { bytes: output, beforeImage, afterImage,
    removed: selected.map(({ id, type, bytes }) => ({ id, type, bytes })), remaining };
}

export async function containerCleanupReport(result) {
  const digest = async (bytes) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map((v) => v.toString(16).padStart(2, '0')).join('');
  const imageDataBefore = await digest(result.beforeImage);
  const imageDataAfter = await digest(result.afterImage);
  if (imageDataBefore !== imageDataAfter) throw new Error('verification');
  return { kind: 'jpeg-container-cleanup', imageDataUnchanged: true, hashAlgorithm: 'SHA-256', imageDataBefore, imageDataAfter,
    removed: result.removed, remaining: result.remaining,
    scope: 'Selected XMP (including Extended XMP), Photoshop APP13 or COM segments removed. EXIF, ICC, JFIF, Adobe and unselected/unknown segments retained. Coding/scan bytes equal; not a pixel, authenticity, anonymity or complete metadata-removal certification.' };
}
