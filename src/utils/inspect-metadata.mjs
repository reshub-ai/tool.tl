import exifr from 'exifr';

export const verificationOptions = {
  tiff: true, exif: true, gps: true, iptc: true, xmp: true,
  reviveValues: false, silentErrors: false,
};

/** Null means unreadable, distinct from a successful read returning no fields. */
export async function inspectMetadata(input) {
  try { return await exifr.parse(input, verificationOptions) ?? {}; }
  catch { return null; }
}
