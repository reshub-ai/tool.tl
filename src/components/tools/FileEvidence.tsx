import { useEffect, useId, useRef, useState } from 'react';
import Button from '../ui/Button';
import { compareFileEvidence } from '../../utils/file-evidence.mjs';
import { fileEvidenceCopy } from '../../i18n/file-evidence';

type Evidence = Awaited<ReturnType<typeof compareFileEvidence>>;

export default function FileEvidence({ original, shared, locale }: { original: File; shared: File; locale: string }) {
  const copy = fileEvidenceCopy[locale as keyof typeof fileEvidenceCopy] ?? fileEvidenceCopy.en;
  const id = useId();
  const controller = useRef<AbortController | null>(null);
  const [working, setWorking] = useState(false);
  const [result, setResult] = useState<Evidence | null>(null);
  const [error, setError] = useState('');
  useEffect(() => () => { controller.current?.abort(); }, []);

  async function run() {
    if (controller.current) return;
    const job = new AbortController();
    controller.current = job;
    setResult(null); setError(''); setWorking(true);
    try {
      const evidence = await compareFileEvidence(original, shared, { signal: job.signal });
      if (!job.signal.aborted) setResult(evidence);
    } catch (reason) {
      if (!job.signal.aborted) {
        const key = reason instanceof Error ? reason.message : 'failed';
        setError(copy.errors[key as keyof typeof copy.errors] ?? copy.errors.failed);
      }
    } finally {
      if (controller.current === job) { controller.current = null; if (!job.signal.aborted) setWorking(false); }
    }
  }

  function download() {
    if (!result) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = 'file-byte-comparison.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const statusLabel = (status: string) => ({ checked: copy.checked, 'not-jpeg': copy.notJpeg, 'multi-image': copy.multi, unsupported: copy.unsupported }[status] ?? copy.unsupported);

  return <section aria-labelledby={`${id}-title`} className="space-y-4 rounded-xl border border-teal-200 bg-white p-4">
    <h3 id={`${id}-title`} className="text-lg font-bold text-gray-900">{copy.title}</h3>
    <p className="text-sm leading-relaxed text-gray-700">{copy.intro}</p>
    <div className="grid min-w-0 gap-3 sm:grid-cols-2">
      {[original, shared].map((file, index) => <p key={index} className="min-w-0 break-all text-xs text-gray-600"><strong>{index === 0 ? copy.before : copy.after}</strong>: {file.name}</p>)}
    </div>
    <Button size="sm" variant="outline" disabled={working} onClick={run}>{result ? copy.retry : copy.action}</Button>
    {working && <div className="flex flex-wrap items-center gap-3"><p role="status" className="text-sm">{copy.working}</p><Button size="sm" variant="ghost" onClick={() => {
      controller.current?.abort(); controller.current = null; setWorking(false);
    }}>{copy.cancel}</Button></div>}
    {error && <p role="alert" className="text-sm text-amber-900">{error}</p>}
    {result && <div className="space-y-4">
      <div role="status" className="space-y-2 rounded-lg bg-teal-50 p-3 text-sm text-teal-950">
        <p><strong>{copy.whole}</strong>: {result.fileBytesEqual ? copy.same : copy.different}</p>
        <p><strong>{copy.jpeg}</strong>: {result.jpeg.status === 'same' ? copy.jpegSame : result.jpeg.status === 'different' ? copy.jpegDifferent : copy.unavailable}</p>
      </div>
      <div className="grid min-w-0 gap-3 sm:grid-cols-2">
        {[result.original, result.sharingCopy].map((file, index) => {
          const jpeg = index === 0 ? result.jpeg.original : result.jpeg.sharingCopy;
          return <div key={index} className="min-w-0 space-y-2 rounded-lg bg-gray-50 p-3 text-xs text-gray-700">
            <h4 className="font-bold">{index === 0 ? copy.before : copy.after}</h4>
            <p className="break-all">{file.name} · {file.bytes.toLocaleString(locale)} B</p>
            <p>{copy.whole} · SHA-256</p><code className="block break-all">{file.sha256}</code>
            <p>{copy.jpeg}: {statusLabel(jpeg.status)}</p>
            {'sha256' in jpeg && <code className="block break-all">{jpeg.sha256}</code>}
          </div>;
        })}
      </div>
      <Button size="sm" variant="outline" onClick={download} aria-describedby={`${id}-warning`}>{copy.download}</Button>
    </div>}
    <p className="border-t border-gray-100 pt-3 text-xs leading-relaxed text-gray-600">{copy.limits}</p>
    <p id={`${id}-warning`} className="text-xs leading-relaxed text-gray-600">{copy.warning}</p>
  </section>;
}
