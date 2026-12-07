// Standard EXIF tag IDs: https://exiftool.org/TagNames/EXIF.html
const TAGS = {
  identifiers: new Set([0xa420, 0xa430, 0xa431, 0xa435]),
  dates: new Set([0x0132, 0x9003, 0x9004, 0x9010, 0x9011, 0x9012, 0x9290, 0x9291, 0x9292]),
  text: new Set([0x010e, 0x013b, 0x8298, 0x9286, 0x9c9b, 0x9c9c, 0x9c9d, 0x9c9e, 0x9c9f]),
};
const SIZES = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8, 13: 4 };
const fail = () => { throw new Error('unsupported'); };
const signature = (bytes, start, text) => [...text].every((char, i) => bytes[start + i] === char.charCodeAt(0));

/** Split metadata from JPEG coding/scan bytes, including progressive scans. */
export function jpegParts(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) fail();
  const parts = [{ marker: 0xd8, start: 0, end: 2 }];
  let pos = 2;
  let scans = 0;
  while (pos < bytes.length) {
    const start = pos;
    if (bytes[pos++] !== 0xff) fail();
    while (bytes[pos] === 0xff) pos++;
    const marker = bytes[pos++];
    if (marker === 0xd9) {
      if (pos !== bytes.length || !scans) fail();
      parts.push({ marker, start, end: pos });
      return { bytes, parts };
    }
    if (marker === undefined || marker === 0 || marker === 0xd8 || marker === 1 || (marker >= 0xd0 && marker <= 0xd7)) fail();
    const length = bytes[pos] * 256 + bytes[pos + 1];
    if (!Number.isFinite(length) || length < 2 || pos + length > bytes.length) fail();
    const payload = pos + 2;
    pos += length;
    if (marker === 0xda) {
      scans++;
      while (pos < bytes.length) {
        if (bytes[pos] !== 0xff) { pos++; continue; }
        let next = pos + 1;
        while (bytes[next] === 0xff) next++;
        if (bytes[next] === 0 || (bytes[next] >= 0xd0 && bytes[next] <= 0xd7)) { pos = next + 1; continue; }
        break;
      }
    }
    parts.push({ marker, start, end: pos, payload });
  }
  fail();
}

export function jpegImageBytes(input) {
  const { bytes, parts } = jpegParts(input);
  const imageParts = parts.filter(({ marker }) => !(marker >= 0xe0 && marker <= 0xef) && marker !== 0xfe);
  const result = new Uint8Array(imageParts.reduce((sum, part) => sum + part.end - part.start, 0));
  let offset = 0;
  for (const part of imageParts) { result.set(bytes.subarray(part.start, part.end), offset); offset += part.end - part.start; }
  return result;
}

function readExif(bytes, part) {
  const base = part.payload + 6;
  const end = part.end;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const little = signature(bytes, base, 'II');
  if (!little && !signature(bytes, base, 'MM')) fail();
  const check = (start, size) => { if (!Number.isSafeInteger(start) || !Number.isSafeInteger(size) || start < base || size < 0 || start + size > end) fail(); };
  const u16 = (start) => { check(start, 2); return view.getUint16(start, little); };
  const u32 = (start) => { check(start, 4); return view.getUint32(start, little); };
  if (u16(base + 2) !== 42) fail();
  const directories = [];
  const regions = [{ start: base, end: base + 8 }];
  const seen = new Set();
  function visit(relative, kind) {
    if (!relative) return;
    const start = base + relative;
    if (seen.has(start) || seen.size > 32) fail();
    seen.add(start);
    const count = u16(start);
    // EXIF/GPS/Interop are sub-IFDs; widely used writers omit a next-IFD slot.
    const hasNext = kind === 'IFD0' || kind === 'IFD1';
    check(start, 2 + count * 12 + (hasNext ? 4 : 0));
    const dir = { start, end: start + 2 + count * 12 + (hasNext ? 4 : 0), kind, entries: [], hasNext, next: hasNext ? u32(start + 2 + count * 12) : 0 };
    regions.push({ start, end: dir.end });
    directories.push(dir);
    const tags = new Set();
    for (let i = 0; i < count; i++) {
      const entry = start + 2 + i * 12;
      const tag = u16(entry);
      const type = u16(entry + 2);
      const size = SIZES[type] * u32(entry + 4);
      if (tags.has(tag) || !Number.isSafeInteger(size) || tag === 0x014a) fail();
      tags.add(tag);
      const value = size > 4 ? base + u32(entry + 8) : entry + 8;
      check(value, size);
      if (size > 4) regions.push({ start: value, end: value + size });
      const item = { entry, tag, type, size, value };
      dir.entries.push(item);
      if ([0x8769, 0x8825, 0xa005].includes(tag)) {
        if (type !== 4 || u32(entry + 4) !== 1 || !u32(entry + 8)) fail();
        visit(u32(entry + 8), tag === 0x8825 ? 'GPS' : tag === 0x8769 ? 'Exif' : 'Interop');
      }
    }
    const thumbnailOffset = dir.entries.find((item) => item.tag === 0x0201);
    const thumbnailLength = dir.entries.find((item) => item.tag === 0x0202);
    if (thumbnailOffset || thumbnailLength) {
      if (!thumbnailOffset || !thumbnailLength || thumbnailOffset.type !== 4 || thumbnailLength.type !== 4 || thumbnailOffset.size !== 4 || thumbnailLength.size !== 4) fail();
      const thumb = base + u32(thumbnailOffset.value);
      const size = u32(thumbnailLength.value);
      check(thumb, size);
      regions.push({ start: thumb, end: thumb + size });
    }
    // Stripped TIFF previews require a separate offset graph; do not edit them.
    if (dir.entries.some((item) => [0x0111, 0x0144].includes(item.tag))) fail();
    visit(dir.next, 'IFD1');
  }
  visit(u32(base + 4), 'IFD0');
  regions.sort((a, b) => a.start - b.start);
  for (let i = 1; i < regions.length; i++) if (regions[i].start < regions[i - 1].end) fail();
  return { directories, view, little };
}

/** Read-only allocation inventory for writers that must reject unknown or unsafe structures. */
export function standardExifLayout(input) {
  const { bytes, parts } = jpegParts(input);
  const exif = parts.filter((part) => part.marker === 0xe1 && signature(bytes, part.payload, 'Exif\0\0'));
  if (exif.length > 1) fail();
  if (!exif.length) return [];
  return readExif(bytes, exif[0]).directories.map((dir) => ({ kind: dir.kind,
    entries: dir.entries.map(({ tag, type }) => ({ tag, type })) }));
}

/** Patch only existing EXIF allocations; preserve offsets, MakerNotes and all other JPEG segments. */
export function selectivelyCleanJpeg(input, choices) {
  const { bytes, parts } = jpegParts(input);
  if (!['location', 'identifiers', 'dates', 'text'].some((key) => choices[key])) throw new Error('no-selection');
  if (parts.some((part) => part.marker === 0xe2 && signature(bytes, part.payload, 'MPF\0'))) fail();
  const exif = parts.filter((part) => part.marker === 0xe1 && signature(bytes, part.payload, 'Exif\0\0'));
  if (exif.length !== 1) throw new Error(exif.length ? 'unsupported' : 'no-exif');
  const part = exif[0];
  const parsed = readExif(bytes, part);
  const output = Uint8Array.from(bytes);
  const outView = new DataView(output.buffer);
  const removed = [];
  for (const dir of parsed.directories) {
    const remove = (item) => (choices.location && (dir.kind === 'GPS' || item.tag === 0x8825))
      || (dir.kind !== 'GPS' && Object.entries(TAGS).some(([group, tags]) => choices[group] && tags.has(item.tag)));
    const selected = dir.entries.filter(remove);
    if (!selected.length && !(choices.location && dir.kind === 'GPS')) continue;
    for (const item of selected) {
      if (item.size > 4) output.fill(0, item.value, item.value + item.size);
      removed.push({ directory: dir.kind, tag: `0x${item.tag.toString(16).padStart(4, '0')}` });
    }
    const keep = dir.entries.filter((item) => !remove(item));
    output.fill(0, dir.start, dir.end);
    if (choices.location && dir.kind === 'GPS') continue;
    outView.setUint16(dir.start, keep.length, parsed.little);
    keep.forEach((item, index) => output.set(bytes.subarray(item.entry, item.entry + 12), dir.start + 2 + index * 12));
    if (dir.hasNext) outView.setUint32(dir.start + 2 + keep.length * 12, dir.next, parsed.little);
  }
  if (!removed.length) throw new Error('no-match');
  // Check byte identity, not just a hash, before offering a download.
  const beforeImage = jpegImageBytes(bytes);
  const afterImage = jpegImageBytes(output);
  if (beforeImage.length !== afterImage.length || !beforeImage.every((value, i) => value === afterImage[i])) throw new Error('verification');
  readExif(output, part);
  return { bytes: output, removed, beforeImage, afterImage };
}

export async function selectiveJpegReport(result) {
  const hexDigest = async (bytes) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map((value) => value.toString(16).padStart(2, '0')).join('');
  const before = await hexDigest(result.beforeImage);
  const after = await hexDigest(result.afterImage);
  if (before !== after) throw new Error('verification');
  return { kind: 'jpeg-selective-exif-cleanup', imageDataUnchanged: true, hashAlgorithm: 'SHA-256',
    imageDataBefore: before, imageDataAfter: after, removed: result.removed,
    scope: 'Byte equality verified for JPEG coding markers and all scans, excluding APP/COM metadata. Existing EXIF fields only; XMP, IPTC, MakerNotes and embedded thumbnails remain. Not proof of anonymity or file-wide metadata removal.' };
}
