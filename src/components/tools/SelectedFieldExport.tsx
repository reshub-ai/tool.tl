import { useId, useState } from 'react';
import Button from '../ui/Button';
import DataTable from '../ui/DataTable';
import { getExifTagName } from '../../utils/exifTagNames';
import { selectedMetadataFields, selectedFieldsName } from '../../utils/selected-fields.mjs';
import { metadataCsv } from '../../utils/metadata-csv.mjs';
import { selectedFieldsCopy } from '../../i18n/selected-fields';
import { fieldSearchCopy } from '../../i18n/field-search';

export default function SelectedFieldExport({ fields, fileName, locale }: { fields: { key: string; value: string }[]; fileName: string; locale: string }) {
  const copy = selectedFieldsCopy[locale as keyof typeof selectedFieldsCopy] ?? selectedFieldsCopy.en;
  const emptyLabel = (fieldSearchCopy[locale as keyof typeof fieldSearchCopy] ?? fieldSearchCopy.en).emptyValue;
  const id = useId();
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState('');
  const selectedRows = fields.filter((row) => selected.includes(row.key));
  function download(format: 'json' | 'csv') {
    if (!selected.length) return;
    try {
      const data = selectedMetadataFields(fields, selected);
      const blob = new Blob([format === 'json' ? JSON.stringify(data, null, 2) : metadataCsv(data)], { type: format === 'json' ? 'application/json' : 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a'); link.href = url; link.download = selectedFieldsName(fileName, format); link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000); setError('');
    } catch { setError(copy.failed); }
  }
  return <details className="rounded-xl border border-blue-200 bg-blue-50/30 p-3">
    <summary className="cursor-pointer text-sm font-semibold text-blue-950">{copy.title}</summary>
    <div className="mt-3 space-y-3 text-sm text-gray-700">
      <p className="break-all font-semibold">{fileName}</p><p className="text-xs leading-relaxed">{copy.intro}</p>
      <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => { setSelected(fields.map((row) => row.key)); setError(''); }}>{copy.all} ({fields.length})</Button><Button variant="ghost" size="sm" disabled={!selected.length} onClick={() => { setSelected([]); setError(''); }}>{copy.clear}</Button></div>
      <fieldset className="max-h-48 space-y-2 overflow-auto rounded-lg border border-gray-200 bg-white p-3">
        <legend className="sr-only">{copy.title}</legend>
        {fields.map((row) => <label key={row.key} className="flex min-w-0 items-start gap-2 text-xs"><input type="checkbox" checked={selected.includes(row.key)} aria-label={`${copy.choose}: ${getExifTagName(row.key, locale)} (${row.key})`}
          onChange={(event) => { const checked = event.target.checked; setSelected((previous) => checked ? previous.includes(row.key) ? previous : [...previous, row.key] : previous.filter((key) => key !== row.key)); setError(''); }} className="mt-1 shrink-0 accent-blue-600" />
          <span className="min-w-0 break-words">{getExifTagName(row.key, locale)}<code className="block break-all text-gray-500">{row.key}</code></span>
        </label>)}
      </fieldset>
      <p role="status" className="font-semibold">{copy.count}: {selected.length} / {fields.length}</p>
      <p id={`${id}-warning`} className="text-xs leading-relaxed text-amber-950">{copy.warning}</p>
      {selectedRows.length > 0 && <details><summary className="cursor-pointer text-xs font-semibold">{copy.preview}</summary><div className="mt-2"><DataTable data={selectedRows} locale={locale} emptyLabel={emptyLabel} /></div></details>}
      <div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={!selected.length} aria-describedby={`${id}-warning ${id}-format`} onClick={() => download('json')}>{copy.json}</Button><Button size="sm" variant="outline" disabled={!selected.length} aria-describedby={`${id}-warning ${id}-format`} onClick={() => download('csv')}>{copy.csv}</Button></div>
      <p id={`${id}-format`} className="text-xs leading-relaxed">{copy.format}</p><p className="text-xs leading-relaxed">{copy.full}</p>
      {error && <p role="alert" className="text-xs text-amber-950">{error}</p>}
    </div>
  </details>;
}
