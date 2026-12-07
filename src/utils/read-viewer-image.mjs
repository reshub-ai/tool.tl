import { inspectReadInput } from './read-diagnostics.mjs';

const CATEGORIES = {
  camera: ['Make', 'Model', 'LensModel', 'LensMake', 'BodySerialNumber', 'LensSerialNumber', 'SerialNumber', 'OwnerName', 'Software'],
  gps: ['latitude', 'longitude', 'GPSLatitude', 'GPSLongitude', 'GPSLatitudeRef', 'GPSLongitudeRef', 'GPSAltitude', 'GPSSpeed', 'GPSImgDirection', 'GPSDateStamp', 'GPSTimeStamp'],
  shooting: ['ExposureTime', 'FNumber', 'ISO', 'FocalLength', 'FocalLengthIn35mmFormat', 'ExposureProgram', 'MeteringMode', 'WhiteBalance', 'Flash', 'ExposureCompensation', 'MaxApertureValue', 'ShutterSpeedValue', 'ApertureValue', 'BrightnessValue', 'CompositeImageCount'],
  datetime: ['DateTimeOriginal', 'DateTimeDigitized', 'DateTime', 'CreateDate', 'ModifyDate', 'OffsetTime', 'OffsetTimeOriginal', 'OffsetTimeDigitized'],
  software: ['Software', 'ProcessingSoftware', 'HostComputer', 'ExifVersion', 'FlashpixVersion', 'ColorSpace', 'ComponentsConfiguration'],
};

export async function readViewerImage(file) {
  const diagnostic = await inspectReadInput(file);
  let sourceAudit = null;
  if (diagnostic.format === 'jpeg' && diagnostic.code === 'pending') {
    try { sourceAudit = await (await import('./metadata-sources.mjs')).inspectMetadataSources(file); }
    catch { sourceAudit = { status: 'unavailable', containers: [], comparisons: [] }; }
  }
  const failed = (code) => ({ exifData: { all: {} }, hasGps: false, totalTags: 0, parseFailed: true, sourceAudit, diagnostic: { ...diagnostic, code } });
  if (diagnostic.code !== 'pending') return failed(diagnostic.code);
  try {
    const module = await import('exifr');
    const exifr = module.default ?? module;
    const data = await exifr.parse(file, {
      tiff: true, exif: true, gps: true, iptc: true, xmp: true,
      icc: true, jfif: true, ihdr: true, makerNote: true,
      userComment: true, translateKeys: true, translateValues: true, reviveValues: false, silentErrors: false,
    }) ?? {};
    const all = {};
    for (const [key, value] of Object.entries(data)) {
      if (value === undefined || value === null) continue;
      if (value instanceof Date) all[key] = value.toISOString();
      else if (typeof value === 'object') {
        const keys = Object.keys(value);
        all[key] = Array.isArray(value) || (keys.length > 0 && keys.every((k, index) => k === String(index)))
          ? Object.values(value).join(', ') : JSON.stringify(value);
      } else all[key] = String(value);
    }
    const exifData = { all };
    for (const [category, keys] of Object.entries(CATEGORIES)) {
      exifData[category] = Object.fromEntries(keys.filter((key) => Object.hasOwn(all, key)).map((key) => [key, all[key]]));
    }
    const totalTags = Object.keys(all).length;
    const hasGps = ['latitude', 'longitude', 'GPSLatitude', 'GPSLongitude'].some((key) => data[key] !== undefined && data[key] !== null);
    return { exifData, hasGps, totalTags, parseFailed: false, sourceAudit,
      diagnostic: { ...diagnostic, code: totalTags ? 'read-fields' : 'read-empty' } };
  } catch {
    return failed('parse-failed');
  }
}
