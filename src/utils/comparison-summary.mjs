import { compareMetadata } from './compare-metadata.mjs';

/** Build an allow-listed report, never spread reader data or the value-bearing comparison rows. */
export function comparisonSummary(before, after) {
  if ([before, after].some(data => !data || typeof data !== 'object' || Array.isArray(data))) {
    throw new Error('comparison-unavailable');
  }
  const comparison = compareMetadata(before, after);
  return {
    kind: 'readable-metadata-comparison-summary',
    version: 1,
    scope: 'reader-returned-merged-fields',
    includes: { metadataValues: false, fileNames: false },
    counts: { ...comparison.counts },
    fields: comparison.rows.map(row => ({ key: row.key, group: row.group, status: row.status })),
    reviewFieldsInCopy: comparison.presentInCopy.map(row => ({ key: row.key, group: row.group })),
    limits: [
      'removed-means-not-returned-by-this-reader',
      'not-all-metadata-containers',
      'not-image-or-byte-comparison',
      'field-names-and-change-patterns-may-be-sensitive',
      'not-anonymization-or-safe-to-share-certification',
    ],
  };
}
