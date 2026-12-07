import { useId } from 'react';
import { readDiagnosticsCopy, type ReadDiagnostic } from '../../i18n/read-diagnostics';

export const formatNames: Record<string, string> = { jpeg: 'JPEG', png: 'PNG', tiff: 'TIFF', heif: 'HEIF/HEIC', avif: 'AVIF', webp: 'WebP', gif: 'GIF', bmp: 'BMP' };

export default function ReadDiagnostics({ diagnostic, fileName, locale }: { diagnostic: ReadDiagnostic; fileName: string; locale: string }) {
  const copy = readDiagnosticsCopy[locale as keyof typeof readDiagnosticsCopy] ?? readDiagnosticsCopy.en;
  const message = copy.messages[diagnostic.code as keyof typeof copy.messages] ?? copy.messages['parse-failed'];
  const id = useId();
  return <section aria-labelledby={id} className={`space-y-3 rounded-xl border p-4 ${diagnostic.code.startsWith('read-') ? 'border-gray-200 bg-gray-50' : 'border-amber-200 bg-amber-50'}`}>
    <h2 id={id} className="text-lg font-bold text-gray-900">{copy.title}</h2>
    <p className="break-all text-sm font-medium text-gray-800">{fileName}</p>
    <p className="text-xs text-gray-600">{copy.format}: {formatNames[diagnostic.format] ?? copy.unknown} · {copy.reader}: {diagnostic.reader}</p>
    <p className="font-semibold text-gray-900">{message.title}</p>
    <p className="text-sm leading-relaxed text-gray-700">{message.next}</p>
    {(diagnostic.mimeMismatch || diagnostic.nameMismatch) && <p role="status" className="rounded-lg border border-amber-200 bg-amber-100/50 p-3 text-sm text-amber-950">{copy.mismatch}</p>}
    <p className="border-t border-gray-200 pt-3 text-xs leading-relaxed text-gray-600">{copy.limits}</p>
  </section>;
}
