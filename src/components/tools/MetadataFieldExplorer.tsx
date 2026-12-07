import { useDeferredValue, useId, useRef, useState } from 'react';
import { t } from '../../utils/i18n';
import { getExifTagName } from '../../utils/exifTagNames';
import { filterMetadataFields, normalizedFieldQuery } from '../../utils/field-search.mjs';
import { fieldSearchCopy } from '../../i18n/field-search';
import DataTable from '../ui/DataTable';
import Button from '../ui/Button';
import SelectedFieldExport from './SelectedFieldExport';

const TABS = ['camera', 'gps', 'shooting', 'datetime', 'software', 'all'] as const;

export default function MetadataFieldExplorer({ data, fileName, activeTab, onTabChange, parseFailed, locale }: {
  data: Record<string, Record<string, string>>; fileName: string; activeTab: string; onTabChange: (tab: string) => void; parseFailed: boolean; locale: string;
}) {
  const copy = fieldSearchCopy[locale as keyof typeof fieldSearchCopy] ?? fieldSearchCopy.en;
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const pending = query !== deferredQuery;
  const searching = normalizedFieldQuery(query).length > 0;
  const total = filterMetadataFields(data.all).length;
  const rows = filterMetadataFields(searching ? data.all : data[activeTab], searching ? deferredQuery : '', (key: string) => getExifTagName(key, locale));
  const unavailable = parseFailed || total === 0;
  return <div className="min-w-0 space-y-4">
    <div className="space-y-2 rounded-xl border border-gray-200 bg-gray-50 p-3">
      <label htmlFor={`${id}-search`} className="block text-sm font-semibold text-gray-900">{copy.label}</label>
      <div className="flex flex-wrap gap-2"><input ref={input} id={`${id}-search`} type="search" value={query} onChange={(event) => setQuery(event.target.value)} disabled={unavailable}
        maxLength={256} autoComplete="off" spellCheck={false} placeholder={copy.placeholder} aria-describedby={`${id}-help ${id}-exports`}
        className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm disabled:opacity-60" />
        {query && <Button variant="outline" size="sm" onClick={() => { setQuery(''); input.current?.focus(); }}>{copy.clear}</Button>}
      </div>
      <p id={`${id}-help`} className="text-xs leading-relaxed text-gray-600">{copy.help}</p>
      <p id={`${id}-exports`} className="text-xs leading-relaxed text-amber-950">{copy.exportNote}</p>
    </div>
    {searching ? <p className="text-xs leading-relaxed text-gray-600">{copy.scope}</p> : <div className="flex gap-1 overflow-x-auto pb-2">
      {TABS.map((tab) => <button key={tab} type="button" aria-pressed={activeTab === tab} aria-controls={`${id}-fields`} onClick={() => onTabChange(tab)}
        className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${activeTab === tab ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{t(`viewer.tabs.${tab}`, locale)}</button>)}
    </div>}
    <div id={`${id}-fields`} aria-busy={pending} className="space-y-3">
      <p role="status" className="text-xs text-gray-600">{pending ? copy.working : `${copy.count}: ${new Intl.NumberFormat(locale).format(rows.length)} / ${new Intl.NumberFormat(locale).format(total)}`}</p>
      {unavailable ? <p className="rounded-xl border border-dashed border-gray-200 p-4 text-sm text-gray-600">{copy.unavailable}</p>
        : pending ? null : rows.length ? <DataTable data={rows} title={searching ? copy.results : t(`viewer.tabs.${activeTab}`, locale)} locale={locale} emptyLabel={copy.emptyValue} />
        : <p className="rounded-xl border border-dashed border-gray-200 p-4 text-sm text-gray-600">{searching ? copy.none : t('viewer.noCategory', locale)}</p>}
    </div>
    {!unavailable && !pending && rows.length > 0 && <SelectedFieldExport key={JSON.stringify([activeTab, deferredQuery])} fields={rows} fileName={fileName} locale={locale} />}
  </div>;
}
