import { useId } from 'react';
import Button from '../ui/Button';
import { shareReviewCopy } from '../../i18n/share-review';
import { buildShareReview } from '../../utils/share-review.mjs';
import type { SourceAudit } from './MetadataSources';
import type { ReadDiagnostic } from '../../i18n/read-diagnostics';

interface ReviewImage { file: File; parseFailed: boolean; diagnostic: ReadDiagnostic; sourceAudit?: SourceAudit | null; exifData: Record<string, Record<string, string>> }
export function ShareReviewIntro({ locale }: { locale: string }) {
  const copy = shareReviewCopy[locale as keyof typeof shareReviewCopy] ?? shareReviewCopy.en;
  return <section className="space-y-2 rounded-xl border border-blue-200 bg-blue-50/40 p-4">
    <h2 className="text-lg font-bold text-gray-900">{copy.title}</h2>
    <p className="text-sm leading-relaxed text-gray-700">{copy.intro}</p>
  </section>;
}
export default function ShareReview({ image, locale, targets, onNavigate }: { image: ReviewImage; locale: string; targets: Record<string, string>; onNavigate?: (step: string) => void }) {
  const copy = shareReviewCopy[locale as keyof typeof shareReviewCopy] ?? shareReviewCopy.en;
  const review = buildShareReview(image);
  const id = useId();
  return <section aria-labelledby={id} className="space-y-4 rounded-xl border border-blue-200 bg-blue-50/40 p-4">
    <h2 id={id} className="text-lg font-bold text-gray-900">{copy.title}</h2>
    <p className="break-all text-sm text-gray-700">{copy.current} <strong>{image.file.name}</strong></p>
    <p className="text-sm leading-relaxed text-gray-600">{copy.intro}</p>
    <p className="font-semibold text-gray-900">{review.reading === 'unavailable' ? copy.failed : review.reviewFieldsReturned ? copy.returned : copy.none}</p>
    <div className="grid gap-3 sm:grid-cols-2">{(['location', 'identifiers', 'time', 'text'] as const).map((group) => <div key={group} className="min-w-0 space-y-2 rounded-lg border border-gray-200 bg-white p-3">
      <h3 className="text-sm font-semibold text-gray-900">{copy[group]}</h3>
      <p className="text-xs leading-relaxed text-gray-600">{copy[`${group}Help`]}</p>
      {review.groups[group].length ? <ul className="max-h-40 space-y-1 overflow-auto text-xs text-gray-800">{review.groups[group].map((field) => <li key={`${field.origin}-${field.source}-${field.key}`} className="break-all"><code>{field.key}</code> · {field.origin === 'merged' ? copy.origin : `${field.origin.toUpperCase()} #${field.source}`}</li>)}</ul> : <p className="text-xs text-gray-600">{copy.noFields}</p>}
    </div>)}</div>
    <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
      <h3 className="text-sm font-semibold">{copy.coverage}</h3>
      <p>{review.sourceStatus === 'checked' ? copy.checked : review.sourceStatus === 'not-supported' ? copy.unsupported : review.sourceStatus === 'limited' ? copy.limited : copy.unavailable}</p>
      {review.unchecked.length > 0 && <p>{copy.unchecked} <span className="break-all">{review.unchecked.map((row) => `${row.type} #${row.id} (${row.status === 'unreadable' ? copy.unreadable : copy.inventoryOnly})`).join(', ')}</span></p>}
      {review.differences.length > 0 && <p>{copy.differences}</p>}
      <p>{copy.universal}</p>
    </div>
    {review.steps.length > 0 && <div className="space-y-2">
      <h3 className="font-semibold text-gray-900">{copy.next}</h3>
      <ul className="flex flex-wrap gap-2">{review.steps.filter((step) => targets[step]).map((step) => <li key={step}><a href={`#${targets[step]}`} onClick={onNavigate ? (event) => { event.preventDefault(); onNavigate(step); } : undefined} className="inline-block rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm text-blue-900 underline underline-offset-2">{copy[step as 'selective' | 'containers' | 'sources' | 'diagnostics' | 'reencode']}</a></li>)}</ul>
      <p className="text-xs leading-relaxed text-gray-600">{copy.nextHelp}</p>
    </div>}
    <Button size="sm" variant="outline" onClick={() => {
      const url = URL.createObjectURL(new Blob([JSON.stringify({ kind: 'before-sharing-review', fileName: image.file.name, ...review }, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a'); link.href = url; link.download = 'sharing-review-checklist.json'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    }}>{copy.download}</Button>
    <p className="text-xs leading-relaxed text-gray-600">{copy.report}</p>
  </section>;
}
