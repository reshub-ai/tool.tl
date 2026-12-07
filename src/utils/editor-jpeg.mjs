import piexif from 'piexifjs';
import { jpegParts, jpegImageBytes, standardExifLayout } from './selective-jpeg.mjs';
import { jpegInventory, containerType } from './jpeg-containers.mjs';
import { updateGps } from './gps-edit.mjs';
import { readViewerImage } from './read-viewer-image.mjs';
import { metadataGroup } from './compare-metadata.mjs';

export const EDITOR_MAX_BYTES = 30 * 1024 * 1024;
export const EDITOR_MAX_TEXT = 4096;
export const EDITOR_FIELDS = { DateTimeOriginal: ['Exif', 0x9003], Make: ['0th', 0x010f], Model: ['0th', 0x0110],
  ImageDescription: ['0th', 0x010e], Artist: ['0th', 0x013b], Copyright: ['0th', 0x8298] };
const pointerTags = { '0th': [34665, 34853], Exif: [40965], '1st': [513, 514] };
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sameBytes = (a, b) => a.length === b.length && a.every((value, index) => value === b[index]);
const binary = (bytes) => {
  const chunks = [];
  for (let index = 0; index < bytes.length; index += 16384) chunks.push(String.fromCharCode(...bytes.subarray(index, index + 16384)));
  return chunks.join('');
};

function normalizedTags(tags) {
  return Object.fromEntries(['0th', 'Exif', 'GPS', '1st', 'Interop'].map((group) => [group,
    Object.fromEntries(Object.entries(tags[group] ?? {}).filter(([tag]) => !(pointerTags[group] ?? []).includes(Number(tag))).sort(([a], [b]) => Number(a) - Number(b)))
  ]).concat([['thumbnail', tags.thumbnail ?? null]]));
}

export function prepareEditorJpeg(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (!bytes.length || bytes.length > EDITOR_MAX_BYTES) throw new Error('size');
  if (bytes[0] !== 255 || bytes[1] !== 216) throw new Error('format');
  try {
    const layout = standardExifLayout(bytes);
    if (jpegInventory(bytes).some((row) => row.type === 'mpf')) throw new Error('complex');
    const kinds = new Set();
    for (const directory of layout) {
      if (kinds.has(directory.kind)) throw new Error('complex');
      kinds.add(directory.kind);
      const group = { IFD0: '0th', IFD1: '1st', Exif: 'Exif', GPS: 'GPS', Interop: 'Interop' }[directory.kind];
      const dictionary = piexif.TAGS[group === '0th' || group === '1st' ? 'Image' : group];
      for (const item of directory.entries) {
        if (!dictionary?.[item.tag] || [0x927c, 0xc634, 0xea1d, 0x0207, 0x0208, 0x0209].includes(item.tag)
          || (directory.kind !== 'IFD1' && [513, 514].includes(item.tag))) throw new Error('complex');
      }
    }
    const tags = piexif.load(binary(bytes));
    // Prove the writer can round-trip all supported tags before exposing editable fields.
    const roundTrip = piexif.load(piexif.dump(tags));
    if (!equal(normalizedTags(tags), normalizedTags(roundTrip))) throw new Error('complex');
    return { bytes, tags, values: editorValues(tags) };
  } catch (error) {
    if (error instanceof Error && error.message === 'complex') throw error;
    throw new Error('read');
  }
}

function gpsValue(gps, key) {
  const latitude = key === 'GPSLatitude';
  const parts = gps[latitude ? 2 : 4];
  if (parts === undefined) return '';
  const ref = gps[latitude ? 1 : 3];
  if (!Array.isArray(parts) || parts.length !== 3 || !(latitude ? ['N', 'S'] : ['E', 'W']).includes(ref)
    || parts.some((part) => !Array.isArray(part) || part.length !== 2 || !Number.isFinite(part[0]) || !Number.isFinite(part[1]) || part[0] < 0 || part[1] <= 0)) throw new Error('read');
  const value = (parts[0][0] / parts[0][1] + parts[1][0] / parts[1][1] / 60 + parts[2][0] / parts[2][1] / 3600) * (['S', 'W'].includes(ref) ? -1 : 1);
  if (!Number.isFinite(value) || Math.abs(value) > (latitude ? 90 : 180)) throw new Error('read');
  return String(value);
}

export function editorValues(tags) {
  return { ...Object.fromEntries(Object.entries(EDITOR_FIELDS).map(([key, [group, tag]]) => [key, tags[group]?.[tag] === undefined ? '' : String(tags[group][tag])])),
    GPSLatitude: gpsValue(tags.GPS ?? {}, 'GPSLatitude'), GPSLongitude: gpsValue(tags.GPS ?? {}, 'GPSLongitude') };
}

export function captureDate(input) {
  const match = input.trim().match(/^(\d{4})([-:])(\d{2})\2(\d{2})[ T](\d{2}):(\d{2}):(\d{2})$/);
  if (!match) throw new Error('date');
  const [year, month, day, hour, minute, second] = [1, 3, 4, 5, 6, 7].map((index) => Number(match[index]));
  // Calendar validation only: the stored wall-clock value is not converted to UTC.
  if (year < 1000 || month < 1 || month > 12 || day < 1 || day > new Date(Date.UTC(year, month, 0)).getUTCDate() || hour > 23 || minute > 59 || second > 59) throw new Error('date');
  return `${match[1]}:${match[3]}:${match[4]} ${match[5]}:${match[6]}:${match[7]}`;
}

export async function editVerifiedJpeg(input, changes, { stripGps = false } = {}) {
  const source = prepareEditorJpeg(input);
  const tags = structuredClone(source.tags);
  if (!stripGps && !Object.keys(changes).length) throw new Error('no-changes');
  if (stripGps) tags.GPS = {};
  for (const [key, value] of Object.entries(changes)) {
    if (typeof value !== 'string') throw new Error('text');
    if (['GPSLatitude', 'GPSLongitude'].includes(key)) {
      try { tags.GPS = updateGps(tags.GPS, key, value); } catch { throw new Error('gps'); }
    } else {
      if (!Object.hasOwn(EDITOR_FIELDS, key)) throw new Error('unsupported-field');
      const [group, tag] = EDITOR_FIELDS[key];
      if (!value) delete tags[group][tag];
      else if (key === 'DateTimeOriginal') tags[group][tag] = captureDate(value);
      else {
        if (value.length > EDITOR_MAX_TEXT || !/^[\x20-\x7e]*$/.test(value)) throw new Error('text');
        tags[group][tag] = value;
      }
    }
  }
  let output;
  try {
    const encoded = piexif.dump(tags);
    if (encoded.length + 2 > 65535) throw new Error('exif-size');
    output = Uint8Array.from(piexif.insert(encoded, binary(source.bytes)), (char) => char.charCodeAt(0));
    const reparsed = prepareEditorJpeg(output);
    if (!equal(normalizedTags(tags), normalizedTags(reparsed.tags))) throw new Error('verification');
    const beforeImage = jpegImageBytes(source.bytes);
    const afterImage = jpegImageBytes(output);
    if (!sameBytes(beforeImage, afterImage)) throw new Error('verification');
    const nonExif = (input) => {
      const { bytes, parts } = jpegParts(input);
      return parts.filter((part) => containerType(bytes, part) !== 'exif').map((part) => bytes.subarray(part.start, part.end));
    };
    const beforeSegments = nonExif(source.bytes), afterSegments = nonExif(output);
    if (beforeSegments.length !== afterSegments.length || !beforeSegments.every((part, index) => sameBytes(part, afterSegments[index]))) throw new Error('verification');
    const reading = await readViewerImage(output);
    if (reading.parseFailed) throw new Error('verification');
    const digest = async (bytes) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map((v) => v.toString(16).padStart(2, '0')).join('');
    const imageDataBefore = await digest(beforeImage), imageDataAfter = await digest(afterImage);
    return { bytes: output, reading, proof: { kind: 'verified-jpeg-exif-edit', schema: 1, imageDataBefore, imageDataAfter,
      hashAlgorithm: 'SHA-256', codingBytesUnchanged: true, nonExifSegmentsUnchanged: true, supportedTagsRoundTrip: true,
      changedFields: Object.keys(changes), gpsGroupReset: stripGps, diagnostic: reading.diagnostic,
      remainingLocationFields: Object.keys(reading.exifData.all).filter((key) => metadataGroup(key) === 'location'),
      sourceStatus: reading.sourceAudit?.status ?? 'unavailable',
      scope: 'Supported standard EXIF tags round-trip checked; coding/scan and non-EXIF segment bytes equal. MakerNotes, unknown tags, MPF and unverifiable layouts refused. XMP/IPTC remain. No appearance, authenticity, complete metadata-removal or anonymity certification.' } };
  } catch (error) {
    if (error instanceof Error && error.message === 'exif-size') throw error;
    throw new Error('verification');
  }
}
