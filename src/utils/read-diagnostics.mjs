export const READER = 'exifr 7.1.3';
const matches = (bytes, offset, text) => [...text].every((char, i) => bytes[offset + i] === char.charCodeAt(0));

/** A bounded signature hint, not full container validation or camera identification. */
export function detectImageFormat(bytes) {
  if (bytes[0] === 255 && bytes[1] === 216) return 'jpeg';
  if (matches(bytes, 0, '\x89PNG\r\n\x1a\n')) return 'png';
  if (matches(bytes, 0, 'II*\0') || matches(bytes, 0, 'MM\0*')) return 'tiff';
  if (matches(bytes, 0, 'RIFF') && matches(bytes, 8, 'WEBP')) return 'webp';
  if (matches(bytes, 0, 'GIF87a') || matches(bytes, 0, 'GIF89a')) return 'gif';
  if (matches(bytes, 0, 'BM')) return 'bmp';
  if (matches(bytes, 4, 'ftyp') && bytes.length >= 16) {
    const boxLength = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0);
    if (boxLength < 16 || boxLength > bytes.length || boxLength % 4 !== 0) return 'unknown';
    const brands = [8, ...Array.from({ length: (boxLength - 16) / 4 }, (_, i) => 16 + i * 4)];
    if (brands.some((offset) => matches(bytes, offset, 'avif') || matches(bytes, offset, 'avis'))) return 'avif';
    if (brands.some((offset) => ['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'hevm', 'hevs', 'mif1', 'msf1'].some((brand) => matches(bytes, offset, brand)))) return 'heif';
  }
  return 'unknown';
}

const mimeFormats = { 'image/jpeg': 'jpeg', 'image/jpg': 'jpeg', 'image/png': 'png', 'image/tiff': 'tiff', 'image/x-tiff': 'tiff', 'image/webp': 'webp', 'image/gif': 'gif', 'image/bmp': 'bmp', 'image/heic': 'heif', 'image/heif': 'heif', 'image/avif': 'avif' };
const extensions = { jpg: 'jpeg', jpeg: 'jpeg', png: 'png', tif: 'tiff', tiff: 'tiff', webp: 'webp', gif: 'gif', bmp: 'bmp', heic: 'heif', heif: 'heif', avif: 'avif' };

export async function inspectReadInput(input) {
  let bytes;
  let size;
  try {
    if (input instanceof ArrayBuffer) { size = input.byteLength; bytes = new Uint8Array(input, 0, Math.min(size, 512)); }
    else if (ArrayBuffer.isView(input)) { size = input.byteLength; bytes = new Uint8Array(input.buffer, input.byteOffset, Math.min(size, 512)); }
    else if (typeof Blob !== 'undefined' && input instanceof Blob) { size = input.size; bytes = new Uint8Array(await input.slice(0, 512).arrayBuffer()); }
    else throw new Error('Unsupported input');
  } catch { return { code: 'file-read-failed', format: 'unknown', reader: READER }; }
  const format = detectImageFormat(bytes);
  const mime = input.type?.toLowerCase();
  const extension = input.name?.match(/\.([^.]+)$/)?.[1].toLowerCase();
  const mimeFormat = Object.hasOwn(mimeFormats, mime) ? mimeFormats[mime] : undefined;
  const extensionFormat = Object.hasOwn(extensions, extension) ? extensions[extension] : undefined;
  return { format, reader: READER,
    mimeMismatch: format !== 'unknown' && !!mimeFormat && mimeFormat !== format,
    nameMismatch: format !== 'unknown' && !!extensionFormat && extensionFormat !== format,
    code: size === 0 ? 'empty-file' : ['webp', 'gif', 'bmp'].includes(format) ? 'unsupported-format' : format === 'unknown' ? 'unrecognized-format' : 'pending',
  };
}
