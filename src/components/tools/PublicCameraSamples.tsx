import { useEffect, useState } from 'react';
import { PUBLIC_CAMERA_SAMPLES, publicCameraSample } from '../../utils/load-public-camera.mjs';
import { publicCameraCopy } from '../../i18n/public-camera';
import { localePath } from '../../utils/i18n';
import Button from '../ui/Button';

function reportPath(id: string, locale: string) {
  const normalized = locale.toLowerCase();
  const routeLocale = normalized === 'zh-cn' ? 'zh-CN' : normalized === 'zh-tw' ? 'zh-TW' : locale;
  return `${localePath('/lab/metadata-check/', routeLocale)}#camera-file-${id}`;
}

export default function PublicCameraSamples({ locale, disabled, loadingId, message, onLoad, onCancel }: {
  locale: string; disabled: boolean; loadingId: string | null; message: { text: string; error: boolean } | null;
  onLoad: (id: string) => void; onCancel: () => void;
}) {
  const copy = publicCameraCopy[locale as keyof typeof publicCameraCopy] ?? publicCameraCopy.en;
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [preferred, setPreferred] = useState('');
  useEffect(() => {
    setReady(true);
    const requested = new URLSearchParams(window.location.search).get('sample');
    // A query can highlight a known card, never start a request or supply a fetch URL.
    if (publicCameraSample(requested)) { setPreferred(requested!); setOpen(true); }
  }, []);
  return <div id="public-camera-samples" className="scroll-mt-24 space-y-3">
    <details open={open} onToggle={(event) => setOpen(event.currentTarget.open)} className="rounded-xl border border-teal-200 bg-teal-50/30 p-4">
      <summary className="cursor-pointer font-semibold text-gray-900">{copy.title}</summary>
      <div className="mt-4 space-y-4">
        <p className="text-sm leading-relaxed text-gray-700">{copy.intro}</p>
        <p className="text-xs leading-relaxed text-amber-950">{copy.scope}</p>
        <div className="grid gap-3 sm:grid-cols-2">{PUBLIC_CAMERA_SAMPLES.map((sample) => <section key={sample.id} className={`min-w-0 space-y-3 rounded-xl border bg-white p-3 ${preferred === sample.id ? 'border-teal-600' : 'border-gray-200'}`}>
          <h3 className="font-bold text-gray-900">{sample.label}</h3>
          <p className="text-xs text-gray-600">{new Intl.NumberFormat(locale).format(sample.bytes)} B · JPEG</p>
          <p className="text-xs leading-relaxed text-gray-600">{copy.credit}: <a href={sample.authorUrl} className="underline">{sample.author}</a> · <a href={sample.licenseUrl} className="underline">{sample.license}</a></p>
          <Button onClick={() => onLoad(sample.id)} disabled={!ready || disabled} size="sm" variant="outline" aria-label={`${copy.action}: ${sample.label}`}>{copy.action}</Button>
          <a href={reportPath(sample.id, locale)} className="block text-xs text-primary-700 underline">{copy.report}</a>
        </section>)}</div>
      </div>
    </details>
    {loadingId && <div className="flex flex-wrap items-center gap-3 rounded-xl bg-teal-50 p-3 text-sm text-teal-950"><p role="status">{copy.loading}</p><Button onClick={onCancel} variant="outline" size="sm">{copy.cancel}</Button></div>}
    {message && <p role={message.error ? 'alert' : 'status'} className={`rounded-xl p-3 text-sm ${message.error ? 'bg-amber-50 text-amber-950' : 'bg-teal-50 text-teal-950'}`}>{message.text}</p>}
  </div>;
}

export function PublicCameraNotice({ id, changed, locale }: { id: string; changed: boolean; locale: string }) {
  const sample = publicCameraSample(id);
  const copy = publicCameraCopy[locale as keyof typeof publicCameraCopy] ?? publicCameraCopy.en;
  if (!sample) return null;
  return <aside className="space-y-2 rounded-xl border border-teal-200 bg-teal-50/40 p-4 text-xs leading-relaxed text-gray-700">
    <p className="font-semibold">{changed ? copy.changed : copy.current}</p>
    <p>{copy.credit}: <a href={sample.authorUrl} className="underline">{sample.author}</a> · <a href={sample.licenseUrl} className="underline">{sample.license}</a></p>
    <a href={reportPath(sample.id, locale)} className="text-primary-700 underline">{copy.report}</a>
    <p>{copy.next}</p>
  </aside>;
}
