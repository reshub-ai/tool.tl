import { useId, useState } from 'react';
import Button from '../ui/Button';
import { comparisonCopy } from '../../i18n/comparison';
import { compareMetadata } from '../../utils/compare-metadata.mjs';
import ComparisonFieldExplorer from './ComparisonFieldExplorer';
import ImageComparison from './ImageComparison';
import FileEvidence from './FileEvidence';
import { fileEvidenceCopy } from '../../i18n/file-evidence';
import { imageComparisonCopy } from '../../i18n/image-comparison';
import type { ReadDiagnostic } from '../../i18n/read-diagnostics';
import { workspaceRemovalCopy } from '../../i18n/workspace-removal';
import { comparisonSummaryCopy } from '../../i18n/comparison-summary';
import { comparisonSummary } from '../../utils/comparison-summary.mjs';
import { comparisonPairCopy } from '../../i18n/comparison-pair';
import { swapComparisonPair } from '../../utils/comparison-pair.mjs';

interface ComparableImage {
  file: File;
  exifData: Record<string, Record<string, string>>;
  parseFailed: boolean;
  preview?: string;
  diagnostic?: ReadDiagnostic;
}
type Status = 'removed' | 'changed' | 'added' | 'unchanged';
type Group = 'location' | 'identifiers' | 'time' | 'text' | 'other';

export default function MetadataComparison({ images, locale = 'en', initialPair = [0, 1], onPairChange }: { images: ComparableImage[]; locale?: string; initialPair?: number[]; onPairChange?: (original: number, shared: number) => void }) {
  const copy = comparisonCopy[locale as keyof typeof comparisonCopy] ?? comparisonCopy.en;
  const workspaceCopy = workspaceRemovalCopy[locale as keyof typeof workspaceRemovalCopy] ?? workspaceRemovalCopy.en;
  const summaryCopy = comparisonSummaryCopy[locale as keyof typeof comparisonSummaryCopy] ?? comparisonSummaryCopy.en;
  const pairCopy = comparisonPairCopy[locale as keyof typeof comparisonPairCopy] ?? comparisonPairCopy.en;
  const id = useId();
  const [originalIndex, setOriginalIndex] = useState(initialPair[0]);
  const [sharedIndex, setSharedIndex] = useState(initialPair[1]);
  const original = images[originalIndex];
  const shared = images[sharedIndex];
  const missingPair = !original || !shared;
  const sameFile = !missingPair && originalIndex === sharedIndex;
  const failed = original?.parseFailed || shared?.parseFailed;
  const swapped = swapComparisonPair(originalIndex, sharedIndex, images.length);
  const comparison = original && shared && !sameFile && !failed
    ? compareMetadata(original.exifData.all ?? {}, shared.exifData.all ?? {}) : null;

  function swapPair() {
    const next = swapComparisonPair(originalIndex, sharedIndex, images.length);
    if (!next) return;
    setOriginalIndex(next.original); setSharedIndex(next.shared);
    onPairChange?.(next.original, next.shared);
  }

  function downloadReport(summaryOnly = false) {
    if (!comparison || !original || !shared) return;
    const fileInfo = (image: ComparableImage) => ({ name: image.file.name, bytes: image.file.size, type: image.file.type, diagnostic: image.diagnostic });
    const report = summaryOnly ? comparisonSummary(original.exifData.all ?? {}, shared.exifData.all ?? {}) : {
      kind: 'readable-metadata-comparison', exportedAt: new Date().toISOString(),
      original: fileInfo(original), sharingCopy: fileInfo(shared),
      scope: 'Merged fields returned by the same exifr viewer. Missing means not returned, not proof of file-wide removal or anonymity. Report includes original metadata values.',
      counts: comparison.counts, fields: comparison.rows,
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = summaryOnly ? 'metadata-comparison-summary.json' : 'metadata-comparison.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <section aria-labelledby={`${id}-title`} className="space-y-5 rounded-2xl border border-blue-100 bg-blue-50/40 p-4 sm:p-6">
    <div className="space-y-2">
      <h2 id={`${id}-title`} className="text-xl font-bold text-gray-900">{copy.title}</h2>
      <p className="text-sm leading-relaxed text-gray-700">{images.length < 2 ? copy.hint : copy.description}</p>
      {images.length < 2 && <p className="text-sm text-gray-600">{(imageComparisonCopy[locale as keyof typeof imageComparisonCopy] ?? imageComparisonCopy.en).intro}</p>}
      {images.length < 2 && <p className="text-sm text-gray-600">{(fileEvidenceCopy[locale as keyof typeof fileEvidenceCopy] ?? fileEvidenceCopy.en).intro}</p>}
    </div>
    {images.length >= 2 && <>
      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        {([
          { label: copy.original, index: originalIndex, change: (value: number) => { setOriginalIndex(value); onPairChange?.(value, sharedIndex); }, suffix: 'original' },
          { label: copy.shared, index: sharedIndex, change: (value: number) => { setSharedIndex(value); onPairChange?.(originalIndex, value); }, suffix: 'shared' },
        ]).map((select) => <div key={select.suffix} className="min-w-0">
          <label htmlFor={`${id}-${select.suffix}`} className="mb-2 block text-sm font-semibold text-gray-800">{select.label}</label>
          <select id={`${id}-${select.suffix}`} value={select.index} onChange={(event) => select.change(Number(event.target.value))}
            className="w-full min-w-0 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900">
            <option value={-1}>{workspaceCopy.choose}</option>
            {images.map((image, index) => <option key={index} value={index}>{index + 1}. {image.file.name}</option>)}
          </select>
        </div>)}
      </div>
      <div className="space-y-2">
        <Button variant="outline" size="sm" disabled={!swapped} onClick={swapPair} aria-describedby={`${id}-swap-help`}>{pairCopy.action}</Button>
        <p id={`${id}-swap-help`} className="text-xs leading-relaxed text-gray-600">{pairCopy.intro} {!swapped && pairCopy.disabled}</p>
      </div>
      {!sameFile && original && shared && <FileEvidence key={`bytes:${originalIndex}:${sharedIndex}`} original={original.file} shared={shared.file} locale={locale} />}
      {!sameFile && original?.preview && shared?.preview && <ImageComparison key={`preview:${originalIndex}:${sharedIndex}`}
        original={{ file: original.file, preview: original.preview }} shared={{ file: shared.file, preview: shared.preview }} locale={locale} />}
      {missingPair ? <p role="status" className="text-sm text-amber-900">{workspaceCopy.missingPair}</p>
        : sameFile ? <p role="status" className="text-sm text-amber-900">{copy.sameFile}</p>
        : failed ? <p role="alert" className="text-sm text-amber-900">{copy.failed}</p>
        : comparison && <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-live="polite">
            {(['removed', 'changed', 'added', 'unchanged'] as Status[]).map((status) => <div key={status} className="rounded-xl border border-gray-200 bg-white p-3">
              <span className="block text-xs leading-relaxed text-gray-600">{copy.counts[status]}</span>
              <strong className="mt-1 block text-2xl text-gray-900">{comparison.counts[status]}</strong>
            </div>)}
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4 text-sm">
            <h3 className="font-semibold text-gray-900">{copy.presentTitle}</h3>
            {comparison.presentInCopy.length > 0
              ? <ul className="mt-3 flex flex-wrap gap-2">{comparison.presentInCopy.map((row) => <li key={row.key} className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-amber-950">
                {copy.names[row.group as Group]}: <code>{row.key}</code>
              </li>)}</ul>
              : <p className="mt-2 leading-relaxed text-gray-700">{copy.presentNone}</p>}
          </div>
          <ComparisonFieldExplorer key={`fields:${originalIndex}:${sharedIndex}`} rows={comparison.rows} locale={locale} />
          <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
            <h3 className="text-sm font-semibold text-gray-900">{summaryCopy.title}</h3>
            <p className="text-xs leading-relaxed text-gray-700">{summaryCopy.intro}</p>
            <div className="space-y-2">
              <Button onClick={() => downloadReport(true)} aria-describedby={`${id}-summary-warning`} variant="outline" size="sm">{summaryCopy.download}</Button>
              <p id={`${id}-summary-warning`} className="text-xs leading-relaxed text-amber-950">{summaryCopy.warning}</p>
            </div>
            <div className="space-y-2 border-t border-gray-100 pt-3">
              <Button onClick={() => downloadReport()} aria-describedby={`${id}-full-warning`} variant="outline" size="sm">{summaryCopy.full}</Button>
              <p id={`${id}-full-warning`} className="text-xs leading-relaxed text-gray-600">{copy.reportWarning}</p>
            </div>
          </div>
        </>}
    </>}
    <p className="border-t border-blue-100 pt-4 text-xs leading-relaxed text-gray-600">{copy.limits}</p>
  </section>;
}
