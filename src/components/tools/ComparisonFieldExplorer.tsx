import { useDeferredValue, useId, useRef, useState } from 'react';
import Button from '../ui/Button';
import { comparisonCopy } from '../../i18n/comparison';
import { comparisonFieldsCopy } from '../../i18n/comparison-fields';
import { getExifTagName } from '../../utils/exifTagNames';
import { COMPARISON_FILTERS, filterComparisonFields } from '../../utils/comparison-fields.mjs';
import { normalizedFieldQuery } from '../../utils/field-search.mjs';

interface Row { key: string; group: string; status: string; beforeValue: string | null; afterValue: string | null }
type Filter = keyof typeof comparisonFieldsCopy.en.options;

export default function ComparisonFieldExplorer({ rows, locale }: { rows: Row[]; locale: string }) {
  const copy = comparisonFieldsCopy[locale as keyof typeof comparisonFieldsCopy] ?? comparisonFieldsCopy.en;
  const table = comparisonCopy[locale as keyof typeof comparisonCopy] ?? comparisonCopy.en;
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<Filter>('changes');
  const deferredQuery = useDeferredValue(query);
  const pending = query !== deferredQuery;
  const visible = filterComparisonFields(rows, status, deferredQuery, (key: string) => getExifTagName(key, locale));
  const explicitFilter = status !== 'changes' || normalizedFieldQuery(deferredQuery).length > 0;
  const review = visible.filter(row => row.group !== 'other');
  const technical = visible.filter(row => row.group === 'other');

  function renderTable(items: Row[]) {
    return <div tabIndex={0} role="region" aria-label={table.title} className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full min-w-[680px] table-fixed text-left text-sm">
        <thead className="bg-gray-50"><tr>{[table.field, table.before, table.after, table.status].map(label => <th key={label} scope="col" className="p-3">{label}</th>)}</tr></thead>
        <tbody>{items.map(row => <tr key={row.key} className="border-t border-gray-100 align-top">
          <th scope="row" className="break-words p-3 font-medium text-gray-900">{getExifTagName(row.key, locale)}<code className="mt-1 block break-all text-xs font-normal text-gray-500">{row.key}</code></th>
          {[row.beforeValue, row.afterValue].map((value, index) => <td key={index} className="p-3 text-gray-700"><div tabIndex={value !== null && value.length > 160 ? 0 : undefined} className="max-h-40 overflow-auto whitespace-pre-wrap break-all">{value === null ? table.missing : value === '' ? table.empty : value}</div></td>)}
          <td className="p-3 font-medium text-gray-800">{table[row.status as 'removed' | 'changed' | 'added' | 'unchanged']}</td>
        </tr>)}</tbody>
      </table>
    </div>;
  }

  return <div className="min-w-0 space-y-4">
    <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-3 text-sm">
      <p className="text-xs leading-relaxed text-gray-600">{copy.intro}</p>
      <div className="grid min-w-0 gap-3 sm:grid-cols-2">
        <div className="min-w-0"><label htmlFor={`${id}-name`} className="mb-1 block font-semibold text-gray-900">{copy.search}</label>
          <input id={`${id}-name`} ref={input} type="search" value={query} disabled={!rows.length} maxLength={256} autoComplete="off" spellCheck={false} placeholder={copy.placeholder}
            aria-describedby={`${id}-scope`} onChange={event => setQuery(event.target.value)} className="w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2 disabled:opacity-60" />
        </div>
        <div className="min-w-0"><label htmlFor={`${id}-status`} className="mb-1 block font-semibold text-gray-900">{copy.status}</label>
          <select id={`${id}-status`} value={status} disabled={!rows.length} aria-describedby={`${id}-scope`} onChange={event => setStatus(event.target.value as Filter)} className="w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2 disabled:opacity-60">
            {COMPARISON_FILTERS.map((key: string) => <option key={key} value={key}>{copy.options[key as Filter]}</option>)}
          </select>
        </div>
      </div>
      {(query || status !== 'changes') && <Button variant="outline" size="sm" onClick={() => { setQuery(''); setStatus('changes'); input.current?.focus(); }}>{copy.reset}</Button>}
      <p id={`${id}-scope`} className="text-xs leading-relaxed text-amber-950">{copy.scope}</p>
    </div>
    <div aria-busy={pending} className="min-w-0 space-y-3">
      <p role="status" className="text-xs text-gray-600">{pending ? copy.working : `${copy.count}: ${visible.length} / ${rows.length}`}</p>
      {!pending && (visible.length ? explicitFilter ? renderTable(visible) : <>
        {review.length > 0 && renderTable(review)}
        {technical.length > 0 && <details className="rounded-xl border border-gray-200 bg-white p-3"><summary className="cursor-pointer text-sm font-semibold text-gray-700">{table.technicalTitle} ({technical.length})</summary><div className="mt-3">{renderTable(technical)}</div></details>}
      </> : <p className="text-sm text-gray-700">{rows.length ? copy.empty : table.noRows}</p>)}
    </div>
  </div>;
}
