import { jpegInventory } from './jpeg-containers.mjs';

export const SOURCE_LIMITS = { segments: 64, bytes: 4 * 1024 * 1024 };
const groups = {
  author: ['Artist', 'creator', 'Byline', 'By-line', 'Author'],
  copyright: ['Copyright', 'rights', 'CopyrightNotice'],
  description: ['ImageDescription', 'description', 'Caption', 'CaptionAbstract'],
  latitude: ['GPSLatitude'], longitude: ['GPSLongitude'],
};
const format = (value) => typeof value === 'object' ? JSON.stringify(value) : String(value);

/** Compare selected raw representations only, not semantic equivalence or photo authenticity. */
export function compareSources(containers) {
  return Object.entries(groups).flatMap(([concept, keys]) => {
    const entries = containers.flatMap((container) => container.fields.filter((field) => keys.includes(field.key))
      .map((field) => ({ source: container.id, type: container.type, ...field })));
    if (new Set(entries.map((entry) => entry.source)).size < 2) return [];
    return [{ concept, different: new Set(entries.map((entry) => entry.value.trim())).size > 1, entries }];
  });
}

export async function inspectMetadataSources(input) {
  try {
    const bytes = input instanceof Uint8Array ? input : input instanceof ArrayBuffer ? new Uint8Array(input)
      : ArrayBuffer.isView(input) ? new Uint8Array(input.buffer, input.byteOffset, input.byteLength)
      : new Uint8Array(await input.arrayBuffer());
    const inventory = jpegInventory(bytes);
    if (inventory.length > SOURCE_LIMITS.segments || inventory.reduce((sum, row) => sum + row.bytes, 0) > SOURCE_LIMITS.bytes) {
      return { status: 'limited', containers: [], comparisons: [] };
    }
    const module = await import('exifr');
    const exifr = module.default ?? module;
    const containers = [];
    for (const item of inventory) {
      const { id, type, part } = item;
      const row = { id, type, bytes: item.bytes, status: 'inventory-only', fields: [] };
      if (['exif', 'xmp', 'photoshop'].includes(type)) {
        // Isolate each physical segment: a combined parse can overwrite duplicate source values.
        const isolated = new Uint8Array(item.bytes + 4);
        isolated.set([255, 216]); isolated.set(bytes.subarray(part.start, part.end), 2); isolated.set([255, 217], isolated.length - 2);
        try {
          const data = await exifr.parse(isolated, { tiff: type === 'exif', exif: true, gps: true,
            xmp: type === 'xmp', iptc: type === 'photoshop', icc: false, jfif: false, ihdr: false,
            translateKeys: true, translateValues: false, reviveValues: false, silentErrors: false }) ?? {};
          row.fields = Object.entries(data).filter(([, value]) => value !== null && value !== undefined)
            .map(([key, value]) => ({ key, value: format(value) }));
          row.status = row.fields.length ? 'read-fields' : 'read-empty';
        } catch { row.status = 'unreadable'; }
      }
      containers.push(row);
    }
    return { status: 'checked', containers, comparisons: compareSources(containers) };
  } catch { return { status: 'unavailable', containers: [], comparisons: [] }; }
}
