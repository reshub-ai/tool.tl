/** Export only explicitly selected keys from the current display's allow-list. Never fall back to all fields. */
export function selectedMetadataFields(fields, selectedKeys) {
  if (!Array.isArray(selectedKeys) || !selectedKeys.length) throw new Error('no-selection');
  if (!Array.isArray(fields) || selectedKeys.some((key) => typeof key !== 'string') || new Set(selectedKeys).size !== selectedKeys.length) throw new Error('invalid-selection');
  const available = new Map();
  for (const row of fields) {
    if (!row || typeof row.key !== 'string' || typeof row.value !== 'string' || available.has(row.key)) throw new Error('invalid-selection');
    available.set(row.key, row.value);
  }
  if (selectedKeys.some((key) => !available.has(key))) throw new Error('stale-selection');
  const chosen = new Set(selectedKeys);
  return Object.fromEntries(fields.filter((row) => chosen.has(row.key)).map((row) => [row.key, row.value]));
}

export function selectedFieldsName(name, format) {
  if (!['json', 'csv'].includes(format)) throw new Error('invalid-format');
  return `${String(name).replace(/\.[^.]+$/, '')}_selected-fields${format === 'csv' ? '_text' : ''}.${format}`;
}
