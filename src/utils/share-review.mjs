import { metadataGroup } from './compare-metadata.mjs';

/** Names and origins only. Never turn a missing/failed read into a safety verdict. */
export function buildShareReview(image) {
  const groups = { location: [], identifiers: [], time: [], text: [] };
  const seen = new Set();
  function add(key, origin, source) {
    const group = metadataGroup(key);
    if (group === 'other') return;
    const identity = JSON.stringify([key, origin, source]);
    if (seen.has(identity)) return;
    seen.add(identity);
    groups[group].push({ key, origin, ...(source === undefined ? {} : { source }) });
  }
  if (!image.parseFailed) {
    for (const [key, value] of Object.entries(image.exifData?.all ?? {})) {
      if (value !== null && value !== undefined) add(key, 'merged');
    }
  }
  const audit = image.sourceAudit;
  const containers = audit?.status === 'checked' ? audit.containers ?? [] : [];
  for (const container of containers) {
    if (container.status !== 'read-fields') continue;
    for (const field of container.fields) {
      if (field.value !== null && field.value !== undefined) add(field.key, container.type, container.id);
    }
  }
  const reading = image.parseFailed ? 'unavailable'
    : image.diagnostic?.code === 'read-empty' ? 'not-returned' : 'returned';
  const sourceStatus = image.diagnostic?.format !== 'jpeg' ? 'not-supported' : audit?.status ?? 'unavailable';
  const unchecked = containers.filter((row) => !['read-fields', 'read-empty'].includes(row.status))
    .map(({ id, type, status }) => ({ id, type, status }));
  const differences = (audit?.status === 'checked' ? audit.comparisons ?? [] : [])
    .filter((row) => row.different).map((row) => row.concept);
  const reviewFieldsReturned = Object.values(groups).some((rows) => rows.length > 0);
  const steps = [];
  if (reading === 'unavailable') steps.push('diagnostics');
  if (image.diagnostic?.format === 'jpeg') {
    if (containers.some((row) => row.type === 'exif' && row.fields.some((field) => metadataGroup(field.key) !== 'other'))) steps.push('selective');
    if (containers.some((row) => ['xmp', 'extended-xmp', 'photoshop', 'comment'].includes(row.type))) steps.push('containers');
    steps.push('sources');
  }
  if (reviewFieldsReturned && ['jpeg', 'png', 'webp'].includes(image.diagnostic?.format)) steps.push('reencode');
  const diagnostic = image.diagnostic ? { code: image.diagnostic.code, format: image.diagnostic.format, reader: image.diagnostic.reader } : null;
  return { schema: 1, reading, diagnostic, sourceStatus, reviewFieldsReturned, groups, unchecked, differences, steps,
    scope: 'Selected readable fields and recognized JPEG source segments only. Field names/origins, not metadata values. No safety score, anonymity verdict, semantic conflict verdict or complete file coverage. Visible image content, embedded/auxiliary images and recipient copies require separate review.' };
}
