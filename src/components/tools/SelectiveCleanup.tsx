import { useEffect, useId, useState } from 'react';
import Button from '../ui/Button';
import { selectiveCopy } from '../../i18n/selective-cleanup';
import { selectivePlanCopy } from '../../i18n/selective-plan';
import { cleanupChoiceKey, cleanupPlanMatches, planSelectiveFile } from '../../utils/selective-plan.mjs';

export interface CleanupChoices { location: boolean; identifiers: boolean; dates: boolean; text: boolean }

export default function SelectiveCleanup({ file, active, locale, disabled, onGenerate }: {
  file: File; active: boolean; locale: string; disabled: boolean; onGenerate: (choices: CleanupChoices) => void;
}) {
  const copy = selectiveCopy[locale as keyof typeof selectiveCopy] ?? selectiveCopy.en;
  const planCopy = selectivePlanCopy[locale as keyof typeof selectivePlanCopy] ?? selectivePlanCopy.en;
  const id = useId();
  const [choices, setChoices] = useState<CleanupChoices>({ location: true, identifiers: true, dates: false, text: false });
  const [plan, setPlan] = useState<{ file: File; key: string; status: string; reason?: string; removed?: { directory: string; tag: string }[]; inputBytes?: number; outputBytes?: number } | null>(null);
  const key = cleanupChoiceKey(choices);
  const currentPlan = cleanupPlanMatches(plan, file, key) ? plan : null;
  useEffect(() => {
    if (!active || disabled) return;
    const controller = new AbortController();
    planSelectiveFile(file, choices, { signal: controller.signal }).then((result) => {
      if (!controller.signal.aborted) setPlan({ file, key, ...result });
    }).catch(() => {
      if (!controller.signal.aborted) setPlan({ file, key, status: 'blocked', reason: 'read-failed' });
    });
    return () => controller.abort();
  }, [file, choices, key, active, disabled]);
  const ready = active && currentPlan?.status === 'ready';
  return <section aria-labelledby={id} className="space-y-4 rounded-xl border border-teal-200 bg-teal-50/40 p-4">
    <h2 id={id} className="text-lg font-bold text-gray-900">{copy.title}</h2>
    <p className="text-sm leading-relaxed text-gray-700">{copy.description}</p>
    <fieldset disabled={disabled} className="grid gap-3 sm:grid-cols-2">
      <legend className="sr-only">{copy.title}</legend>
      {(['location', 'identifiers', 'dates', 'text'] as const).map((key) => <label key={key} className="flex items-start gap-2 text-sm text-gray-800">
        <input type="checkbox" checked={choices[key]} onChange={(event) => setChoices({ ...choices, [key]: event.target.checked })} className="mt-1 shrink-0 accent-blue-600" />
        {copy[key]}
      </label>)}
    </fieldset>
    <section aria-labelledby={`${id}-plan`} className="space-y-2 rounded-xl border border-gray-200 bg-white p-3 text-sm text-gray-700">
      <h3 id={`${id}-plan`} className="font-semibold text-gray-900">{planCopy.title}</h3>
      <p className="break-all text-xs">{file.name}</p>
      {!currentPlan ? <p role="status">{planCopy.checking}</p> : currentPlan.status === 'ready' ? <>
        <p role="status">{planCopy.ready}: <strong>{currentPlan.removed?.length}</strong></p>
        <details><summary className="cursor-pointer text-xs font-semibold">{planCopy.records}</summary><ul className="mt-2 max-h-40 space-y-1 overflow-auto text-xs">{currentPlan.removed?.map((record, index) => <li key={`${index}-${record.directory}-${record.tag}`}><code>{record.directory} · {record.tag}</code></li>)}</ul></details>
        {currentPlan.inputBytes === currentPlan.outputBytes && <p className="text-xs">{planCopy.size}</p>}
      </> : <div role="status" className="space-y-2 text-amber-950">
        <p className="font-semibold">{planCopy.blocked}</p>
        <p>{currentPlan.reason === 'read-failed' || currentPlan.reason === 'too-large' ? planCopy[currentPlan.reason] : copy.errors[currentPlan.reason as keyof typeof copy.errors] ?? copy.errors.unsupported}</p>
        <p className="text-xs">{planCopy.next}</p>
      </div>}
      <p className="text-xs leading-relaxed">{planCopy.pending}</p>
      <p className="text-xs leading-relaxed">{planCopy.scope}</p>
    </section>
    <p className="text-xs leading-relaxed text-gray-600">{copy.limits}</p>
    <Button onClick={() => { if (ready && !disabled) onGenerate(choices); }} disabled={disabled || !ready} size="sm">{copy.action}</Button>
  </section>;
}
