import { useId, useState } from 'react';
import { auditImage } from '../../utils/batch-audit.mjs';
import { workbenchCopy } from '../../i18n/workbench';
import Button from '../ui/Button';
import { readDiagnosticsCopy, type ReadDiagnostic } from '../../i18n/read-diagnostics';
import { formatNames } from './ReadDiagnostics';
import { BATCH_FOCUS, focusedBatchRows } from '../../utils/batch-focus.mjs';
import { batchFocusCopy } from '../../i18n/batch-focus';

interface AuditImage { file: File; parseFailed: boolean; exifData: Record<string, Record<string, string>>; diagnostic?: ReadDiagnostic }

export default function MetadataBatchAudit({ images, active, onInspect, locale }: {
  images: AuditImage[]; active: number; onInspect: (index: number) => void; locale: string;
}) {
  const copy = workbenchCopy[locale as keyof typeof workbenchCopy] ?? workbenchCopy.en;
  const diagnosticsCopy = readDiagnosticsCopy[locale as keyof typeof readDiagnosticsCopy] ?? readDiagnosticsCopy.en;
  const focusCopy = batchFocusCopy[locale as keyof typeof batchFocusCopy] ?? batchFocusCopy.en;
  const [filter, setFilter] = useState('all');
  const [focus, setFocus] = useState('all');
  const id = useId();
  const rows = images.map((image, index) => ({ image, index, ...auditImage(image) }));
  const visible = focusedBatchRows(rows, filter, focus);
  const unknown = rows.filter(row => row.status === 'failed').length;
  const matched = visible.filter(row => row.status !== 'failed').length;
  function download() {
    const report = { kind: 'readable-metadata-batch-checklist', exportedAt: new Date().toISOString(),
      scope: 'Field names only, not metadata values. No review fields returned is not proof of anonymity. Failed reads are unknown.',
      files: rows.map(({ image, status, groups }) => ({ name: image.file.name, bytes: image.file.size, type: image.file.type, status, groups, diagnostic: image.diagnostic })) };
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = 'metadata-batch-checklist.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <section aria-labelledby={`${id}-title`} className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4 sm:p-6">
    <h2 id={`${id}-title`} className="text-xl font-bold text-gray-900">{copy.title}</h2>
    <p className="text-sm text-gray-600">{copy.description}</p>
    <div className="flex flex-wrap gap-2">{(['all', 'review', 'failed', 'none'] as const).map((key) => <button key={key} type="button" aria-pressed={filter === key && focus === 'all'}
      onClick={() => { setFilter(key); setFocus('all'); }} className={`rounded-lg px-3 py-2 text-sm ${filter === key && focus === 'all' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700'}`}>
      {copy[key]} ({key === 'all' ? rows.length : rows.filter((row) => row.status === key).length})
    </button>)}</div>
    <div className="min-w-0 space-y-2 rounded-xl border border-gray-200 bg-gray-50 p-3">
      <label htmlFor={`${id}-focus`} className="block text-sm font-semibold text-gray-900">{focusCopy.label}</label>
      <select id={`${id}-focus`} value={focus} aria-describedby={`${id}-focus-help ${id}-scope`} onChange={event => { setFocus(event.target.value); setFilter('all'); }} className="w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm">
        {BATCH_FOCUS.map((key: string) => <option key={key} value={key}>{key === 'all' ? focusCopy.all : copy.groups[key as keyof typeof copy.groups]}</option>)}
      </select>
      <p id={`${id}-focus-help`} className="text-xs leading-relaxed text-gray-600">{focusCopy.intro}</p>
      <p id={`${id}-scope`} className="text-xs leading-relaxed text-amber-950">{focusCopy.scope}</p>
    </div>
    <p role="status" className="text-sm text-gray-700">{focusCopy.count}: {visible.length} / {rows.length}{focus !== 'all' && <> · {focusCopy.matched}: {matched} · {focusCopy.unknown}: {unknown}</>}</p>
    {focus !== 'all' && matched === 0 && <p className="text-sm text-amber-950">{focusCopy.empty}</p>}
    <ul className="space-y-2">{visible.map((row) => <li key={row.index}
      className={`flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl border p-3 ${active === row.index ? 'border-primary-500 bg-blue-50' : 'border-gray-200'}`}>
      <div className="min-w-0 flex-1"><p className="break-all font-semibold text-gray-900">{row.index + 1}. {row.image.file.name}</p>
        <p className="mt-1 text-sm text-gray-600">{copy[row.status as 'review' | 'failed' | 'none']}</p>
        {row.image.diagnostic && <p className="mt-1 text-xs text-gray-600">
          {diagnosticsCopy.format}: {formatNames[row.image.diagnostic.format] ?? diagnosticsCopy.unknown} · {diagnosticsCopy.messages[row.image.diagnostic.code as keyof typeof diagnosticsCopy.messages]?.title}
        </p>}
        {Object.entries(row.groups).map(([group, fields]) => <p key={group} className="mt-1 break-all text-xs text-gray-600">
          {copy.groups[group as keyof typeof copy.groups]} ({(fields as string[]).length}): {(fields as string[]).join(', ')}
        </p>)}
      </div>
      <Button size="sm" variant="outline" onClick={() => onInspect(row.index)}>{copy.inspect} {row.index + 1}</Button>
    </li>)}</ul>
    <Button size="sm" variant="outline" onClick={download}>{copy.report}</Button>
    <p className="text-xs text-gray-600">{copy.reportNote}</p>
  </section>;
}
