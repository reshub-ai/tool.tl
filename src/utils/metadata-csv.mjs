/** Quoting alone does not force spreadsheet text. Use a visible prefix; raw reader values stay in JSON. */
export function metadataCsv(data) {
  const cell = (value) => `"text: ${String(value).replace(/"/g, '""')}"`;
  const rows = Object.entries(data).map(([key, value]) => `${cell(key)},${cell(value)}`);
  return `\uFEFF"Key","Value"\r\n${rows.join('\r\n')}${rows.length ? '\r\n' : ''}`;
}
