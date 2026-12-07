export const normalizedFieldQuery = (value) => String(value).normalize('NFKC').toLowerCase().trim();

/** Literal matching only. This is a view of returned merged fields, never an export or cleanup filter. */
export function filterMetadataFields(data, query = '', labelForKey = (key) => key) {
  const needle = normalizedFieldQuery(query);
  return Object.entries(data ?? {}).flatMap(([key, value]) => {
    if (value === null || value === undefined) return [];
    const text = String(value);
    if (!needle || [key, labelForKey(key), text].some((part) => normalizedFieldQuery(part).includes(needle))) return [{ key, value: text }];
    return [];
  });
}
