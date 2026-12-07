import { useEffect, useId, useState } from 'react';
import Button from '../ui/Button';
import { metadataSourcesCopy } from '../../i18n/metadata-sources';
import { containerPlanCopy } from '../../i18n/container-plan';
import { containerChoiceKey, containerPlanMatches, planContainerFile } from '../../utils/container-plan.mjs';

interface Source { id: number; type: string; bytes: number; status: string; fields: { key: string; value: string }[] }
export interface SourceAudit {
  status: string; containers: Source[];
  comparisons: { concept: string; different: boolean; entries: { source: number; type: string; key: string; value: string }[] }[];
}
export interface ContainerChoices { containerMode: true; xmp: boolean; photoshop: boolean; comment: boolean }
const label = (type: string) => ({ exif: 'EXIF APP1', xmp: 'XMP APP1', 'extended-xmp': 'Extended XMP APP1', photoshop: 'Photoshop / IPTC APP13', comment: 'COM', icc: 'ICC APP2' }[type] ?? type);

export default function MetadataSources({ audit, fileName, locale }: { audit?: SourceAudit | null; fileName?: string; locale: string }) {
  const copy = metadataSourcesCopy[locale as keyof typeof metadataSourcesCopy] ?? metadataSourcesCopy.en;
  const id = useId();
  return <section aria-labelledby={id} className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
    <h2 id={id} className="text-lg font-bold text-gray-900">{copy.title}</h2>
    <p className="text-sm leading-relaxed text-gray-700">{copy.intro}</p>
    <p className="text-xs leading-relaxed text-gray-600">{copy.limits}</p>
    {!fileName ? <a className="text-sm underline" href="/samples/compatibility/mixed-xmp.jpg" download>{copy.sample}</a>
      : !audit ? <p className="text-sm text-gray-600">{copy.unsupported}</p>
      : audit.status !== 'checked' ? <p role="status" className="text-sm text-amber-900">{audit.status === 'limited' ? copy.limited : copy.unavailable}</p>
      : <>
        {audit.containers.length === 0 && <p className="text-sm text-gray-600">{copy.noSegments}</p>}
        <div className="space-y-2">{audit.containers.map((source) => <details key={source.id} className="rounded-lg border border-gray-200 p-3">
          <summary className="cursor-pointer break-words text-sm font-semibold">{label(source.type)} #{source.id} · {source.bytes} B · {source.fields.length ? `${copy.fields}: ${source.fields.length}` : source.status === 'unreadable' ? copy.unreadable : source.status === 'read-empty' ? copy.empty : copy.inventory}</summary>
          <dl className="mt-3 space-y-2 text-xs">{source.fields.map((field) => <div key={field.key} className="grid gap-1 border-t border-gray-100 pt-2 sm:grid-cols-3"><dt className="break-all font-mono text-gray-600">{field.key}</dt><dd className="whitespace-pre-wrap break-all text-gray-900 sm:col-span-2">{field.value}</dd></div>)}</dl>
        </details>)}</div>
        <h3 className="font-semibold text-gray-900">{copy.comparison}</h3>
        <p className="text-xs leading-relaxed text-gray-600">{copy.warning}</p>
        {audit.comparisons.length === 0 ? <p className="text-sm text-gray-600">{copy.none}</p> : audit.comparisons.map((comparison) => <div key={comparison.concept} className={`rounded-lg border p-3 text-sm ${comparison.different ? 'border-amber-200 bg-amber-50' : 'border-gray-200 bg-gray-50'}`}>
          <h4 className="font-semibold">{copy.concepts[comparison.concept as keyof typeof copy.concepts]} · {comparison.different ? copy.different : copy.same}</h4>
          <ul className="mt-2 space-y-2">{comparison.entries.map((entry) => <li key={`${entry.source}-${entry.key}`} className="break-all"><span className="font-mono text-xs">{label(entry.type)} #{entry.source} / {entry.key}</span><p className="whitespace-pre-wrap">{entry.value}</p></li>)}</ul>
        </div>)}
        <Button variant="outline" size="sm" onClick={() => {
          const url = URL.createObjectURL(new Blob([JSON.stringify({ kind: 'jpeg-metadata-source-audit', schema: 1, fileName, ...audit,
            scope: 'Independent recognized JPEG segments; selected raw-value aliases only. Not full metadata coverage, semantic equivalence or authenticity proof.' }, null, 2)], { type: 'application/json' }));
          const link = document.createElement('a'); link.href = url; link.download = 'metadata-source-report.json'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
        }}>{copy.report}</Button>
        <p className="text-xs text-gray-600">{copy.privacy}</p>
      </>}
  </section>;
}

export function ContainerCleanup({ file, active = false, locale, disabled, onGenerate }: { file?: File; active?: boolean; locale: string; disabled: boolean; onGenerate: (choices: ContainerChoices) => void }) {
  const copy = metadataSourcesCopy[locale as keyof typeof metadataSourcesCopy] ?? metadataSourcesCopy.en;
  const planCopy = containerPlanCopy[locale as keyof typeof containerPlanCopy] ?? containerPlanCopy.en;
  const [choices, setChoices] = useState<ContainerChoices>({ containerMode: true, xmp: false, photoshop: false, comment: false });
  const [plan, setPlan] = useState<{ file: File; key: string; status: string; reason?: string; removed?: { id: number; type: string; bytes: number }[]; remaining?: { id: number; type: string; bytes: number }[]; inputBytes?: number; outputBytes?: number; removedBytes?: number } | null>(null);
  const key = containerChoiceKey(choices);
  const currentPlan = containerPlanMatches(plan, file, key) ? plan : null;
  const ready = active && currentPlan?.status === 'ready';
  const number = new Intl.NumberFormat(locale);
  useEffect(() => {
    if (!file || !active || disabled) return;
    const controller = new AbortController();
    planContainerFile(file, choices, { signal: controller.signal }).then((result) => {
      if (!controller.signal.aborted) setPlan({ file, key, ...result });
    }).catch(() => {
      if (!controller.signal.aborted) setPlan({ file, key, status: 'blocked', reason: 'read-failed' });
    });
    return () => controller.abort();
  }, [file, choices, key, active, disabled]);
  const id = useId();
  return <section aria-labelledby={id} className="space-y-4 rounded-xl border border-teal-200 bg-teal-50/40 p-4">
    <h2 id={id} className="text-lg font-bold text-gray-900">{copy.cleanupTitle}</h2>
    <p className="text-sm leading-relaxed text-gray-700">{copy.cleanupIntro}</p>
    <fieldset disabled={disabled} className="space-y-3">
      <legend className="sr-only">{copy.cleanupTitle}</legend>
      {(['xmp', 'photoshop', 'comment'] as const).map((key) => <label key={key} className="flex items-start gap-2 text-sm text-gray-800"><input type="checkbox" checked={choices[key]} onChange={(event) => setChoices({ ...choices, [key]: event.target.checked })} className="mt-1 shrink-0 accent-blue-600" />{copy[key]}</label>)}
    </fieldset>
    {file && <section aria-labelledby={`${id}-plan`} className="space-y-3 rounded-xl border border-gray-200 bg-white p-3 text-sm text-gray-700">
      <h3 id={`${id}-plan`} className="font-semibold text-gray-900">{planCopy.title}</h3>
      <p className="break-all text-xs">{file.name}</p>
      {!currentPlan ? <p role="status">{planCopy.checking}</p> : currentPlan.status !== 'ready' ? <div role="status" className="space-y-2 text-amber-950">
        <p className="font-semibold">{planCopy.blocked}</p>
        <p>{currentPlan.reason === 'read-failed' || currentPlan.reason === 'too-large' ? planCopy[currentPlan.reason] : copy.errors[currentPlan.reason as keyof typeof copy.errors] ?? copy.errors.unsupported}</p>
      </div> : <>
        <dl className="grid gap-3 sm:grid-cols-3">{([['before', currentPlan.inputBytes], ['after', currentPlan.outputBytes], ['reduction', currentPlan.removedBytes]] as const).map(([key, bytes]) => <div key={key}><dt className="text-xs">{planCopy[key]}</dt><dd className="font-semibold">{number.format(bytes ?? 0)} B</dd></div>)}</dl>
        <div role="status" className="font-semibold">{planCopy.removed}: {currentPlan.removed?.length}</div>
        <ul className="max-h-40 space-y-1 overflow-auto text-xs">{currentPlan.removed?.map((segment) => <li key={segment.id} className="break-words"><code>{label(segment.type)} #{segment.id}</code> · {number.format(segment.bytes)} B</li>)}</ul>
        <details><summary className="cursor-pointer text-xs font-semibold">{planCopy.remaining}</summary><ul className="mt-2 max-h-40 space-y-1 overflow-auto text-xs">{currentPlan.remaining?.map((segment) => <li key={segment.id} className="break-words"><code>{label(segment.type)} #{segment.id}</code> · {number.format(segment.bytes)} B</li>)}</ul>{!currentPlan.remaining?.length && <p className="mt-2 text-xs">{planCopy.none}</p>}</details>
      </>}
      <p className="text-xs leading-relaxed">{planCopy.pending}</p><p className="text-xs leading-relaxed">{planCopy.scope}</p><p className="text-xs leading-relaxed text-amber-950">{planCopy.warning}</p>
    </section>}
    <p className="text-xs leading-relaxed text-amber-950">{copy.cleanupWarning}</p>
    <Button size="sm" disabled={disabled || !ready} onClick={() => { if (ready && !disabled) onGenerate(choices); }}>{copy.action}</Button>
  </section>;
}
