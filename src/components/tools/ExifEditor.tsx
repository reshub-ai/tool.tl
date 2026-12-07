import { useState, useRef, useEffect } from 'react';
import DropZone from '../ui/DropZone';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import ImageFilePreview from './ImageFilePreview';
import { t } from '../../utils/i18n';
import { getLocalizedPath } from '../../i18n/utils';
import type { Locale } from '../../i18n/config';
import { prepareEditorJpeg, editVerifiedJpeg, EDITOR_MAX_BYTES, EDITOR_MAX_TEXT } from '../../utils/editor-jpeg.mjs';
import { editorSafetyCopy } from '../../i18n/editor-safety';

interface ExifField { key: string; label: string; original: string; modified: string }
interface ImageState { file: File; preview: string; fields: ExifField[]; bytes: Uint8Array }
type Verified = { file: File; preview: string; proof: Awaited<ReturnType<typeof editVerifiedJpeg>>['proof'] };
const EDITABLE_FIELDS = [
  { key: 'DateTimeOriginal', labelKey: 'editor.fields.datetime' }, { key: 'Make', labelKey: 'editor.fields.make' },
  { key: 'Model', labelKey: 'editor.fields.model' }, { key: 'GPSLatitude', labelKey: 'editor.fields.gpsLat' },
  { key: 'GPSLongitude', labelKey: 'editor.fields.gpsLng' }, { key: 'ImageDescription', labelKey: 'editor.fields.description' },
  { key: 'Artist', labelKey: 'editor.fields.artist' }, { key: 'Copyright', labelKey: 'editor.fields.copyright' },
];

export default function ExifEditor({ locale = 'en' }: { locale?: string }) {
  const [image, setImage] = useState<ImageState | null>(null);
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<Verified | null>(null);
  const [stripGps, setStripGps] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const busy = useRef(false), generation = useRef(0);
  const inputUrl = useRef(''), outputUrl = useRef('');
  const copy = editorSafetyCopy[locale as keyof typeof editorSafetyCopy] ?? editorSafetyCopy.en;
  useEffect(() => () => { generation.current++; URL.revokeObjectURL(inputUrl.current); URL.revokeObjectURL(outputUrl.current); }, []);
  function invalidateOutput() { URL.revokeObjectURL(outputUrl.current); outputUrl.current = ''; setOutput(null); }
  function clearAll() {
    generation.current++; busy.current = false; setLoading(false); setError(null); setStripGps(false); setFileName('');
    URL.revokeObjectURL(inputUrl.current); inputUrl.current = ''; invalidateOutput(); setImage(null);
  }
  async function processFile(files: File[]) {
    const file = files[0]; if (!file || busy.current) return;
    const job = generation.current; busy.current = true; setLoading(true); setError(null); setFileName(file.name); setStripGps(false); invalidateOutput();
    try {
      if (!file.size || file.size > EDITOR_MAX_BYTES) throw new Error('size');
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (job !== generation.current) return;
      const prepared = prepareEditorJpeg(bytes);
      const fields = EDITABLE_FIELDS.map((field) => ({ key: field.key, label: t(field.labelKey, locale),
        original: prepared.values[field.key as keyof typeof prepared.values], modified: prepared.values[field.key as keyof typeof prepared.values] }));
      URL.revokeObjectURL(inputUrl.current); inputUrl.current = URL.createObjectURL(file);
      setImage({ file, preview: inputUrl.current, bytes, fields });
    } catch (failure) { if (job === generation.current) setError(failure instanceof Error ? failure.message : 'read'); }
    finally { if (job === generation.current) { busy.current = false; setLoading(false); } }
  }
  function updateField(key: string, value: string) {
    if (!image || busy.current) return;
    setImage({ ...image, fields: image.fields.map((field) => field.key === key ? { ...field, modified: value } : field) });
    setError(null); invalidateOutput();
  }
  function removeGpsOnly() {
    if (!image || busy.current) return;
    setStripGps(true); setError(null); invalidateOutput();
    setImage({ ...image, fields: image.fields.map((field) => field.key.startsWith('GPS') ? { ...field, modified: '' } : field) });
  }
  async function applyChanges() {
    if (!image || busy.current) return;
    const job = generation.current; busy.current = true; setLoading(true); setError(null); invalidateOutput();
    try {
      const changes = Object.fromEntries(image.fields.filter((field) => field.modified !== field.original || (stripGps && field.key.startsWith('GPS'))).map((field) => [field.key, field.modified]));
      const verified = await editVerifiedJpeg(image.bytes, changes, { stripGps });
      if (job !== generation.current) return;
      const file = new File([verified.bytes], `edited_${image.file.name.replace(/\.[^.]+$/, '')}.jpg`, { type: 'image/jpeg' });
      outputUrl.current = URL.createObjectURL(file); setOutput({ file, preview: outputUrl.current, proof: verified.proof });
    } catch (failure) { if (job === generation.current) setError(failure instanceof Error ? failure.message : 'verification'); }
    finally { if (job === generation.current) { busy.current = false; setLoading(false); } }
  }
  const invalidGps = image?.fields.some((field) => field.key.startsWith('GPS') && field.modified.trim()
    && (!Number.isFinite(Number(field.modified)) || Math.abs(Number(field.modified)) > (field.key === 'GPSLatitude' ? 90 : 180)));
  const hasChanges = stripGps || image?.fields.some((field) => field.modified !== field.original);
  return <div className="space-y-6">
    <section className="space-y-2 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
      <h2 className="text-lg font-bold text-gray-900">{copy.title}</h2>
      <p className="text-sm leading-relaxed text-gray-700">{copy.limits}</p>
      <p className="text-xs leading-relaxed text-gray-600">{copy.encoding}</p>
      <a href={getLocalizedPath('exif-viewer', locale as Locale)} className="text-sm text-primary-700 underline">{copy.viewer}</a>
    </section>
    {error && <div role="alert" className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"><p className="break-all font-semibold">{fileName}</p><p>{copy.errors[error as keyof typeof copy.errors] ?? copy.errors.read}</p></div>}
    {!image ? <>
      <DropZone onFiles={processFile} multiple={false} accept="image/jpeg,.jpg,.jpeg" labels={{ title: t('dropzone.title', locale), subtitle: t('dropzone.subtitle', locale), formats: t('dropzone.formatsJpeg', locale), privacy: t('dropzone.privacy', locale) }} />
      {loading && <><p role="status" className="text-sm text-gray-600">{t('editor.reading', locale)}</p><Button onClick={clearAll} variant="ghost">{t('editor.clear', locale)}</Button></>}
    </> : <>
      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="shrink-0 sm:w-48"><ImageFilePreview key={image.preview} src={image.preview} name={image.file.name} locale={locale} /><p className="mt-2 break-all text-sm font-medium text-gray-600">{image.file.name}</p></div>
        <fieldset disabled={loading} className="min-w-0 flex-1 space-y-3"><legend className="sr-only">{t('tools.editor.title', locale)}</legend>
          {image.fields.map((field) => <div key={field.key}>
            <label htmlFor={`exif-${field.key}`} className="mb-1 block text-sm font-medium text-gray-700">{field.label}{field.modified !== field.original && <Badge variant="info" className="ml-2">{t('editor.modified', locale)}</Badge>}</label>
            <input id={`exif-${field.key}`} type={field.key.startsWith('GPS') ? 'number' : 'text'} min={field.key === 'GPSLatitude' ? -90 : field.key === 'GPSLongitude' ? -180 : undefined} max={field.key === 'GPSLatitude' ? 90 : field.key === 'GPSLongitude' ? 180 : undefined} step={field.key.startsWith('GPS') ? 'any' : undefined}
              maxLength={field.key.startsWith('GPS') ? undefined : EDITOR_MAX_TEXT} value={field.modified} onChange={(event) => updateField(field.key, event.target.value)} placeholder={t('editor.noField', locale, { field: field.label.toLowerCase() })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-accent-500" />
          </div>)}
        </fieldset>
      </div>
      {invalidGps && <p role="alert" className="text-sm text-amber-950">{copy.errors.gps}</p>}
      <div className="flex flex-wrap gap-3">
        <Button onClick={removeGpsOnly} disabled={loading} variant="outline">{t('editor.removeGps', locale)}</Button>
        <Button onClick={applyChanges} disabled={!hasChanges || !!invalidGps || loading}>{loading ? t('editor.applying', locale) : t('editor.applyChanges', locale)}</Button>
        {output && <Button variant="secondary" onClick={() => { const link = document.createElement('a'); link.href = output.preview; link.download = output.file.name; link.click(); }}>{t('editor.download', locale)}</Button>}
        <Button onClick={clearAll} variant="ghost">{t('editor.clear', locale)}</Button>
      </div>
      {output && <div role="status" className="space-y-3 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-950">
        <p className="break-all font-mono text-xs">{output.file.name}</p>
        <p className="font-semibold">{copy.verified}</p>
        <p className="break-all">{output.proof.remainingLocationFields.length ? `${copy.remaining} ${output.proof.remainingLocationFields.join(', ')}` : copy.none}</p>
        <p className="text-xs leading-relaxed">{copy.scope}</p>
        <details><summary className="cursor-pointer">{copy.hash}</summary><code className="mt-2 block break-all text-xs">{output.proof.imageDataBefore}</code></details>
        <Button variant="outline" size="sm" onClick={() => {
          const url = URL.createObjectURL(new Blob([JSON.stringify({ ...output.proof, original: image.file.name, output: output.file.name }, null, 2)], { type: 'application/json' }));
          const link = document.createElement('a'); link.href = url; link.download = 'jpeg-editor-verification.json'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
        }}>{copy.proof}</Button>
        <p className="text-xs">{copy.privateReport}</p>
      </div>}
    </>}
  </div>;
}
