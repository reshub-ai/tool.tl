import { useState } from 'react';
import { readDiagnosticsCopy } from '../../i18n/read-diagnostics';

export default function ImageFilePreview({ src, name, locale }: { src: string; name: string; locale: string }) {
  const [failed, setFailed] = useState(false);
  const copy = readDiagnosticsCopy[locale as keyof typeof readDiagnosticsCopy] ?? readDiagnosticsCopy.en;
  return failed
    ? <p role="status" className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-3 text-xs leading-relaxed text-gray-600">{copy.previewUnavailable}</p>
    : <img src={src} alt={name} onError={() => setFailed(true)} className="w-full rounded-xl border border-gray-200 object-cover" style={{ maxHeight: '200px' }} />;
}
