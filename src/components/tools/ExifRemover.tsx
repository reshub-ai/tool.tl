import { useState, useEffect, useId, useRef } from 'react';
import DropZone from '../ui/DropZone';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { t } from '../../utils/i18n';
import { cleanedName } from '../../utils/cleaned-name.mjs';
import notes from '../../i18n/remover-notes.json';
import { cleanImage } from '../../utils/clean-image.mjs';
import { viewerStatus } from '../../i18n/viewer-status';
import { inspectMetadata } from '../../utils/inspect-metadata.mjs';
import { SESSION_LIMITS } from '../../utils/batch-audit.mjs';
import { canAddRemoverFiles, canKeepRemoverOutput, releaseRemoverPreviews } from '../../utils/remover-session.mjs';
import { removerSafetyCopy } from '../../i18n/remover-safety';
import { inspectReadInput } from '../../utils/read-diagnostics.mjs';

interface ProcessedImage {
  file: File; originalPreview: string; cleanedBlob: Blob | null; cleanedPreview: string | null;
  originalTags: number | null; status: 'pending' | 'processing' | 'done' | 'error';
}

export default function ExifRemover({ locale = 'en' }: { locale?: string }) {
  const [images, setImages] = useState<ProcessedImage[]>([]);
  const [quality, setQuality] = useState(0.92);
  const [processing, setProcessing] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [message, setMessage] = useState('');
  const imagesRef = useRef<ProcessedImage[]>([]);
  const busy = useRef(false);
  const generation = useRef(0);
  const qualityId = useId();
  const copy = notes[locale as keyof typeof notes] || notes.en;
  const statusCopy = viewerStatus[locale as keyof typeof viewerStatus] ?? viewerStatus.en;
  const safety = removerSafetyCopy[locale as keyof typeof removerSafetyCopy] ?? removerSafetyCopy.en;
  const accept = 'image/jpeg,image/png,image/webp';
  const labels = { title: t('dropzone.title', locale), subtitle: t('dropzone.subtitle', locale), formats: 'JPEG, PNG, WebP', privacy: t('dropzone.privacy', locale) };

  function publish(next: ProcessedImage[]) { imagesRef.current = next; setImages(next); }
  function update(index: number, patch: Partial<ProcessedImage>) { publish(imagesRef.current.map((image, position) => position === index ? { ...image, ...patch } : image)); }
  useEffect(() => () => {
    generation.current++;
    releaseRemoverPreviews(imagesRef.current, (url: string) => URL.revokeObjectURL(url));
    imagesRef.current = [];
  }, []);

  function addFiles(files: File[]) {
    if (busy.current) return;
    const supported = files.filter(file => ['image/jpeg', 'image/png', 'image/webp'].includes(file.type));
    setUnsupported(supported.length !== files.length);
    if (!canAddRemoverFiles(imagesRef.current, supported)) { setMessage(safety.limitError); return; }
    setMessage('');
    const incoming: ProcessedImage[] = supported.map(file => ({ file, originalPreview: URL.createObjectURL(file), cleanedBlob: null, cleanedPreview: null, originalTags: null, status: 'pending' }));
    publish([...imagesRef.current, ...incoming]);
  }

  async function processAll() {
    if (busy.current || !imagesRef.current.length) return;
    busy.current = true;
    const job = generation.current;
    const selected = imagesRef.current.slice();
    const selectedQuality = quality;
    setMessage(''); setProcessing(true);
    try {
      for (let index = 0; index < selected.length; index++) {
        if (job !== generation.current) return;
        if (selected[index].status === 'done') continue;
        update(index, { status: 'processing' });
        try {
          const file = selected[index].file;
          const diagnostic = await inspectReadInput(file);
          const mimes: Record<string, string> = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
          if (!mimes[diagnostic.format]) throw new Error('unsupported');
          const before = await inspectMetadata(file);
          const input = file.type === mimes[diagnostic.format] ? file : new File([file], file.name, { type: mimes[diagnostic.format] });
          const cleanedBlob = await cleanImage(input, selectedQuality, { maxPixels: SESSION_LIMITS.pixels }) as Blob;
          if (job !== generation.current) return;
          if (!canKeepRemoverOutput(imagesRef.current, index, cleanedBlob)) { setMessage(safety.limitError); update(index, { status: 'error' }); continue; }
          const after = await inspectMetadata(cleanedBlob);
          if (job !== generation.current) return;
          const tagCount = before && after ? Object.keys(before).filter(key => !Object.hasOwn(after, key)).length : null;
          const cleanedPreview = URL.createObjectURL(cleanedBlob);
          update(index, { cleanedBlob, cleanedPreview, originalTags: tagCount, status: 'done' });
        } catch {
          if (job !== generation.current) return;
          update(index, { status: 'error' });
        }
      }
    } finally { if (job === generation.current) { busy.current = false; setProcessing(false); } }
  }

  function downloadSingle(image: ProcessedImage) {
    if (!image.cleanedBlob || !image.cleanedPreview) return;
    const link = document.createElement('a'); link.href = image.cleanedPreview;
    link.download = cleanedName(image.file.name, image.cleanedBlob.type); link.click();
  }

  async function downloadAllZip() {
    if (busy.current) return;
    const snapshot = imagesRef.current.filter(image => image.cleanedBlob);
    if (!snapshot.length) return;
    const job = generation.current;
    busy.current = true; setArchiving(true); setMessage('');
    try {
      const JSZip = (await import('jszip')).default;
      const { saveAs } = await import('file-saver');
      const zip = new JSZip();
      snapshot.forEach((image, index) => { if (image.cleanedBlob) zip.file(`${index + 1}_${cleanedName(image.file.name, image.cleanedBlob.type)}`, image.cleanedBlob); });
      const blob = await zip.generateAsync({ type: 'blob', compression: 'STORE' });
      if (job === generation.current) saveAs(blob, 'cleaned_images.zip');
    } catch { if (job === generation.current) setMessage(safety.zipError); }
    finally { if (job === generation.current) { busy.current = false; setArchiving(false); } }
  }

  function clearAll() {
    if (busy.current) return;
    generation.current++;
    releaseRemoverPreviews(imagesRef.current, (url: string) => URL.revokeObjectURL(url));
    publish([]); setUnsupported(false); setMessage('');
  }

  const doneCount = images.filter(image => image.status === 'done').length;
  const verifiedCount = images.filter(image => image.status === 'done' && image.originalTags !== null).length;
  const totalTags = images.reduce((sum, image) => sum + (image.originalTags ?? 0), 0);
  const disabled = processing || archiving;
  if (!images.length) return <div className="space-y-4"><DropZone onFiles={addFiles} labels={labels} accept={accept} /><p className="text-xs leading-relaxed text-gray-600">{safety.limits}</p>{message && <p role="alert" className="text-amber-900">{message}</p>}{unsupported && <p role="alert" className="text-amber-800">{copy.unsupported}</p>}</div>;

  return <div className="space-y-6">
    <p className="text-xs leading-relaxed text-gray-600">{safety.limits}</p>
    {message && <p role="alert" className="text-amber-900">{message}</p>}
    {unsupported && <p role="alert" className="text-amber-800">{copy.unsupported}</p>}
    <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
      <label htmlFor={qualityId} className="block text-sm font-medium text-gray-700">{t('remover.qualityLabel', locale)}: {Math.round(quality * 100)}%</label>
      <input id={qualityId} type="range" min="0.8" max="1" step="0.01" value={quality} disabled={disabled} onChange={event => setQuality(Number(event.target.value))} className="w-full accent-accent-500" />
      <p className="text-xs text-gray-600">{safety.quality}</p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={processAll} disabled={disabled} size="md">{processing ? t('remover.processing', locale) : t('remover.removeAll', locale)}</Button>
        {doneCount > 1 && <Button onClick={downloadAllZip} disabled={disabled} variant="secondary" size="md">{t('remover.downloadAll', locale)}</Button>}
        <Button onClick={clearAll} disabled={disabled} variant="ghost" size="md">{t('remover.clearAll', locale)}</Button>
        <Button onClick={() => {
          if (busy.current) return;
          const input = document.createElement('input'); input.type = 'file'; input.accept = accept; input.multiple = true;
          input.onchange = event => { const files = Array.from((event.target as HTMLInputElement).files || []); if (files.length) addFiles(files); }; input.click();
        }} disabled={disabled} variant="ghost" size="md">{t('remover.addMore', locale)}</Button>
      </div>
    </div>
    {verifiedCount > 0 && <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3"><p className="text-sm font-medium text-green-800">{t('remover.summary', locale, { count: String(totalTags), images: String(verifiedCount) })}</p></div>}
    <div className="space-y-4">{images.map((image, index) => <div key={index} className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex shrink-0 gap-4">
          <div className="text-center"><img src={image.originalPreview} alt={`${t('remover.before', locale)}: ${image.file.name}`} className="h-24 w-24 rounded-lg border border-gray-200 object-cover" /><span className="mt-1 block text-xs text-gray-500">{t('remover.before', locale)}</span></div>
          {image.cleanedPreview && <div className="text-center"><img src={image.cleanedPreview} alt={`${t('remover.after', locale)}: ${image.file.name}`} className="h-24 w-24 rounded-lg border border-green-200 object-cover" /><span className="mt-1 block text-xs text-green-600">{t('remover.after', locale)}</span></div>}
        </div>
        <div className="min-w-0 flex-1">
          <p className="break-all font-medium text-gray-900">{image.file.name}</p><p className="text-xs text-gray-600">{(image.file.size / 1024).toFixed(1)} KB</p>
          <div className="mt-2 flex items-center gap-2">
            {image.status === 'pending' && <Badge variant="neutral">{t('remover.pending', locale)}</Badge>}
            {image.status === 'processing' && <Badge variant="info">{t('remover.processing', locale)}</Badge>}
            {image.status === 'done' && (image.originalTags === null ? <p className="text-sm text-amber-800">{statusCopy.verificationUnavailable}</p> : <Badge variant="success">{t('remover.tagsRemoved', locale, { count: String(image.originalTags) })}</Badge>)}
            {image.status === 'error' && <Badge variant="warning">{t('remover.error', locale)}</Badge>}
          </div>
          {image.status === 'done' && image.cleanedBlob && <div className="mt-3"><Button onClick={() => downloadSingle(image)} size="sm" variant="outline">{t('remover.download', locale)}</Button></div>}
        </div>
      </div>
    </div>)}</div>
  </div>;
}
