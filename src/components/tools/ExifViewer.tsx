import { useState, useCallback, useRef, useEffect, useId } from 'react';
import DropZone from '../ui/DropZone';
import MetadataFieldExplorer from './MetadataFieldExplorer';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { t } from '../../utils/i18n';
import MetadataComparison from './MetadataComparison';
import MetadataBatchAudit from './MetadataBatchAudit';
import { readViewerImage } from '../../utils/read-viewer-image.mjs';
import { cleanImage } from '../../utils/clean-image.mjs';
import { cleanedName } from '../../utils/cleaned-name.mjs';
import { fitsSession, SESSION_LIMITS } from '../../utils/batch-audit.mjs';
import { workbenchCopy } from '../../i18n/workbench';
import SelectiveCleanup, { type CleanupChoices } from './SelectiveCleanup';
import { selectiveCopy } from '../../i18n/selective-cleanup';
import ReadDiagnostics from './ReadDiagnostics';
import ImageFilePreview from './ImageFilePreview';
import MetadataSources, { ContainerCleanup, type ContainerChoices, type SourceAudit } from './MetadataSources';
import { metadataSourcesCopy } from '../../i18n/metadata-sources';
import ShareReview, { ShareReviewIntro } from './ShareReview';
import { metadataCsv } from '../../utils/metadata-csv.mjs';
import { metadataExportCopy } from '../../i18n/metadata-export';
import { readDiagnosticsCopy, type ReadDiagnostic } from '../../i18n/read-diagnostics';
import ViewerTaskNav from './ViewerTaskNav';
import { viewerTaskCopy, type ViewerTask } from '../../i18n/viewer-tasks';
import { reviewDestination } from '../../utils/viewer-tasks.mjs';
import PublicCameraSamples, { PublicCameraNotice } from './PublicCameraSamples';
import { loadPublicCamera, publicCameraSample } from '../../utils/load-public-camera.mjs';
import { publicCameraCopy } from '../../i18n/public-camera';
import { workspaceRemovalCopy } from '../../i18n/workspace-removal';
import { removeWorkspaceImage, workspaceOriginalIndex } from '../../utils/workspace-removal.mjs';
import { fieldSearchCopy } from '../../i18n/field-search';

interface Props {
  locale?: string;
}

interface ImageData {
  file: File;
  preview: string;
  exifData: Record<string, Record<string, string>>;
  hasGps: boolean;
  totalTags: number;
  parseFailed: boolean;
  diagnostic: ReadDiagnostic;
  sourceAudit?: SourceAudit | null;
  generated?: boolean;
  originalIndex?: number;
  sampleOriginId?: string;
  verification?: { imageDataBefore: string; [key: string]: unknown };
}

const PROCESSING_MIMES: Record<string, string> = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

export default function ExifViewer({ locale = 'en' }: Props) {
  const reviewId = useId();
  const reviewTargets = Object.fromEntries(['diagnostics', 'sources', 'selective', 'containers', 'reencode'].map((key) => [key, `${reviewId}-${key}`]));
  const [images, setImages] = useState<ImageData[]>([]);
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState('camera');
  const [loading, setLoading] = useState(false);
  const generation = useRef(0);
  const filesRef = useRef<ImageData[]>([]);
  const busy = useRef(false);
  const [message, setMessage] = useState('');
  const [cleaning, setCleaning] = useState(false);
  const [pair, setPair] = useState({ original: 0, shared: 1, revision: 0 });
  const [task, setTask] = useState<ViewerTask>('inspect');
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [containersOpen, setContainersOpen] = useState(false);
  const [reencodeOpen, setReencodeOpen] = useState(false);
  const [focusTarget, setFocusTarget] = useState<string | null>(null);
  const sampleController = useRef<AbortController | null>(null);
  const [sampleLoadingId, setSampleLoadingId] = useState<string | null>(null);
  const [sampleMessage, setSampleMessage] = useState<{ text: string; error: boolean } | null>(null);
  const [pendingRemoval, setPendingRemoval] = useState<string | null>(null);
  const [workspaceNotice, setWorkspaceNotice] = useState('');
  const copy = workbenchCopy[locale as keyof typeof workbenchCopy] ?? workbenchCopy.en;
  const selective = selectiveCopy[locale as keyof typeof selectiveCopy] ?? selectiveCopy.en;
  const sourcesCopy = metadataSourcesCopy[locale as keyof typeof metadataSourcesCopy] ?? metadataSourcesCopy.en;
  const exportCopy = metadataExportCopy[locale as keyof typeof metadataExportCopy] ?? metadataExportCopy.en;
  const taskCopy = viewerTaskCopy[locale as keyof typeof viewerTaskCopy] ?? viewerTaskCopy.en;
  const sampleCopy = publicCameraCopy[locale as keyof typeof publicCameraCopy] ?? publicCameraCopy.en;
  const workspaceCopy = workspaceRemovalCopy[locale as keyof typeof workspaceRemovalCopy] ?? workspaceRemovalCopy.en;
  const searchCopy = fieldSearchCopy[locale as keyof typeof fieldSearchCopy] ?? fieldSearchCopy.en;

  function cancelSample() {
    if (!sampleController.current) return;
    generation.current++; sampleController.current.abort(); sampleController.current = null;
    busy.current = false; setLoading(false); setSampleLoadingId(null);
    setSampleMessage({ text: sampleCopy.cancelled, error: false });
  }

  async function loadCameraSample(id: string) {
    if (busy.current) return;
    const sample = publicCameraSample(id);
    if (!sample) return;
    setPendingRemoval(null); setWorkspaceNotice('');
    const existing = filesRef.current.findIndex((image) => image.sampleOriginId === id && !image.generated);
    if (existing >= 0) { setActiveImage(existing); setActiveTab('camera'); setTask('inspect'); setMessage(''); setSampleMessage({ text: sampleCopy.existing, error: false }); return; }
    if (!fitsSession(filesRef.current.map((image) => image.file), [{ size: sample.bytes }])) { setSampleMessage({ text: copy.limitError, error: true }); return; }
    const job = generation.current;
    const controller = new AbortController(); sampleController.current = controller;
    busy.current = true; setLoading(true); setSampleLoadingId(id); setSampleMessage(null); setMessage('');
    try {
      const { file, reading } = await loadPublicCamera(id, { signal: controller.signal });
      if (controller.signal.aborted || job !== generation.current) return;
      if (!fitsSession(filesRef.current.map((image) => image.file), [file])) throw new Error('session-limit');
      const index = filesRef.current.length;
      filesRef.current = [...filesRef.current, { file, preview: URL.createObjectURL(file), ...reading, sampleOriginId: id }];
      setImages(filesRef.current); setActiveImage(index); setActiveTab('camera'); setTask('inspect');
      setSampleMessage({ text: sampleCopy.loaded, error: false });
    } catch (error) {
      if (!controller.signal.aborted && job === generation.current) {
        const key = error instanceof Error ? error.message : 'failed';
        setSampleMessage({ text: key === 'session-limit' ? copy.limitError : sampleCopy.errors[key as keyof typeof sampleCopy.errors] ?? sampleCopy.errors.failed, error: true });
      }
    } finally {
      if (sampleController.current === controller) { sampleController.current = null; busy.current = false; setLoading(false); setSampleLoadingId(null); }
    }
  }

  useEffect(() => {
    if (!focusTarget) return;
    const target = document.getElementById(focusTarget);
    if (target) { target.focus({ preventScroll: true }); target.scrollIntoView({ block: 'start', behavior: 'instant' }); }
    setFocusTarget(null);
  }, [focusTarget, task]);

  function navigateReview(step: string) {
    const destination = reviewDestination(step);
    if (!destination) return;
    setTask(destination.task as ViewerTask);
    if (destination.disclosure === 'sources') setSourcesOpen(true);
    if (destination.disclosure === 'containers') setContainersOpen(true);
    if (destination.disclosure === 'reencode') setReencodeOpen(true);
    setFocusTarget(reviewTargets[step]);
  }

  function addMore() {
    const input = document.createElement('input'); input.type = 'file'; input.accept = 'image/*'; input.multiple = true;
    input.onchange = (event) => { const files = Array.from((event.target as HTMLInputElement).files || []); if (files.length > 0) processFiles(files); };
    input.click();
  }

  useEffect(() => () => {
    generation.current++;
    sampleController.current?.abort();
    sampleController.current = null;
    filesRef.current.forEach((image) => URL.revokeObjectURL(image.preview));
    filesRef.current = [];
  }, []);

  const labels = {
    title: t('dropzone.title', locale),
    subtitle: t('dropzone.subtitle', locale),
    formats: t('dropzone.formats', locale),
    privacy: t('dropzone.privacy', locale),
  };

  const processFiles = useCallback(async (files: File[]) => {
    if (busy.current) return;
    if (!fitsSession(filesRef.current.map((image) => image.file), files)) { setMessage(copy.limitError); return; }
    const jobGeneration = generation.current;
    busy.current = true;
    setPendingRemoval(null); setWorkspaceNotice('');
    setMessage('');
    setLoading(true);
    try {
      for (const file of files) {
        const data = await readViewerImage(file);
        if (jobGeneration !== generation.current) return;
        const image = { file, preview: URL.createObjectURL(file), ...data };
        filesRef.current = [...filesRef.current, image];
        setImages(filesRef.current);
      }
      if (files.length > 0) (window as any).__trackToolUsed?.('exif-viewer');
      setActiveImage(0);
    } finally { if (jobGeneration === generation.current) { busy.current = false; setLoading(false); } }
  }, [copy.limitError]);

  async function createCopy(choices?: CleanupChoices | ContainerChoices) {
    if (busy.current) return;
    const originalIndex = activeImage;
    const original = filesRef.current[originalIndex];
    const detectedMime = original && PROCESSING_MIMES[original.diagnostic.format];
    if (!original || !detectedMime || (choices && original.diagnostic.format !== 'jpeg')) return;
    if (filesRef.current.length >= SESSION_LIMITS.files) { setMessage(copy.limitError); return; }
    const jobGeneration = generation.current;
    setPendingRemoval(null); setWorkspaceNotice('');
    busy.current = true; setLoading(true); setCleaning(true); setMessage('');
    try {
      let blob: Blob;
      let verification;
      if (choices && 'containerMode' in choices) {
        const { cleanJpegContainers, containerCleanupReport } = await import('../../utils/jpeg-containers.mjs');
        const result = cleanJpegContainers(await original.file.arrayBuffer(), choices);
        verification = { ...await containerCleanupReport(result), original: original.file.name };
        blob = new Blob([result.bytes], { type: 'image/jpeg' });
      } else if (choices) {
        const { selectivelyCleanJpeg, selectiveJpegReport } = await import('../../utils/selective-jpeg.mjs');
        const result = selectivelyCleanJpeg(await original.file.arrayBuffer(), choices);
        verification = { ...await selectiveJpegReport(result), original: original.file.name };
        blob = new Blob([result.bytes], { type: 'image/jpeg' });
      } else {
        const input = original.file.type === detectedMime ? original.file : new File([original.file], original.file.name, { type: detectedMime });
        blob = await cleanImage(input, 0.92, { maxPixels: SESSION_LIMITS.pixels }) as Blob;
      }
      if (jobGeneration !== generation.current) return;
      const file = new File([blob], choices ? `${'containerMode' in choices ? 'containers' : 'selective'}_${original.file.name.replace(/\.[^.]+$/, '')}.jpg` : cleanedName(original.file.name, blob.type), { type: blob.type });
      if (!fitsSession(filesRef.current.map((image) => image.file), [file])) { setMessage(copy.limitError); return; }
      const data = await readViewerImage(file);
      if (jobGeneration !== generation.current) return;
      const index = filesRef.current.length;
      if (choices && data.parseFailed) throw new Error('verification');
      filesRef.current = [...filesRef.current, { file, preview: URL.createObjectURL(file), ...data, generated: true, originalIndex, verification, sampleOriginId: original.sampleOriginId }];
      setImages(filesRef.current); setActiveImage(index); setActiveTab('all');
      setPair((previous) => ({ original: originalIndex, shared: index, revision: previous.revision + 1 }));
      setTask('inspect');
      setFocusTarget(`${reviewId}-output`);
    } catch (error) {
      if (jobGeneration === generation.current) {
        const key = error instanceof Error ? error.message : 'unsupported';
        const errors = choices && 'containerMode' in choices ? sourcesCopy.errors : selective.errors;
        setMessage(choices ? errors[key as keyof typeof errors] ?? errors.unsupported : copy.cleanError);
      }
    }
    finally { if (jobGeneration === generation.current) { busy.current = false; setLoading(false); setCleaning(false); } }
  }

  const exportJson = useCallback(() => {
    if (images.length === 0) return;
    const img = images[activeImage];
    const blob = new Blob([JSON.stringify(img.exifData.all || {}, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `${img.file.name.replace(/\.[^.]+$/, '')}_exif.json`;
    a.click(); URL.revokeObjectURL(url);
  }, [images, activeImage]);

  const exportCsv = useCallback(() => {
    if (images.length === 0) return;
    const img = images[activeImage];
    const data = img.exifData.all || {};
    const blob = new Blob([metadataCsv(data)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `${img.file.name.replace(/\.[^.]+$/, '')}_exif_text.csv`;
    a.click(); URL.revokeObjectURL(url);
  }, [images, activeImage]);

  const clearAll = useCallback(() => {
    generation.current++;
    sampleController.current?.abort(); sampleController.current = null; setSampleLoadingId(null); setSampleMessage(null);
    busy.current = false;
    setLoading(false);
    setCleaning(false); setMessage('');
    setPendingRemoval(null); setWorkspaceNotice('');
    filesRef.current.forEach((img) => URL.revokeObjectURL(img.preview));
    filesRef.current = [];
    setPair((previous) => ({ original: 0, shared: 1, revision: previous.revision + 1 }));
    setImages([]); setActiveImage(0); setActiveTab('camera');
    setSourcesOpen(false); setContainersOpen(false); setReencodeOpen(false); setFocusTarget(null);
  }, []);

  function confirmRemoval() {
    if (busy.current) return;
    const index = filesRef.current.findIndex((image) => image.preview === pendingRemoval);
    if (index < 0) { setPendingRemoval(null); return; }
    const result = removeWorkspaceImage(filesRef.current, index, activeImage, pair);
    if (!result.images.length) clearAll();
    else {
      generation.current++;
      URL.revokeObjectURL(result.removed.preview);
      filesRef.current = result.images;
      setImages(result.images); setActiveImage(result.active); setPair(result.pair);
      setActiveTab('all'); setMessage(''); setSampleMessage(null); setPendingRemoval(null);
    }
    setWorkspaceNotice(`${workspaceCopy.removed} ${result.removed.file.name} ${workspaceCopy.reset}`);
    setFocusTarget(result.images.length ? `${reviewId}-current` : `${reviewId}-workspace`);
  }

  if (images.length === 0) {
    return (
      <div className="space-y-6">
        <ViewerTaskNav task={task} onChange={setTask} locale={locale} id={reviewId} />
        <PublicCameraSamples locale={locale} disabled={loading} loadingId={sampleLoadingId} message={sampleMessage} onLoad={loadCameraSample} onCancel={cancelSample} />
        {workspaceNotice && <p role="status" className="break-all rounded-xl bg-blue-50 p-3 text-sm text-blue-950">{workspaceNotice}</p>}
        <div id={`${reviewId}-workspace`} tabIndex={-1}>
        <DropZone onFiles={processFiles} labels={labels} disabled={loading} />
        </div>
        <p className="text-xs leading-relaxed text-gray-600">{copy.limits}</p>
        <p className="text-sm leading-relaxed text-gray-600">{(readDiagnosticsCopy[locale as keyof typeof readDiagnosticsCopy] ?? readDiagnosticsCopy.en).intro}</p>
        <p className="text-xs leading-relaxed text-gray-600">{exportCopy.note}</p>
        {message && <p role="alert" className="text-sm text-amber-900">{message}</p>}
        <details className="rounded-xl border border-gray-200 p-4">
        <summary className="cursor-pointer font-semibold text-gray-800">{taskCopy.capabilities}</summary>
        <div className="mt-4 space-y-4"><section className="space-y-2 rounded-xl border border-teal-200 bg-teal-50/40 p-4">
          <h2 className="text-lg font-bold text-gray-900">{selective.title}</h2>
          <p className="text-sm leading-relaxed text-gray-700">{selective.description}</p>
          <p className="text-xs leading-relaxed text-gray-600">{selective.limits}</p>
        </section>
        <MetadataComparison key="empty" images={images} locale={locale} />
        <ShareReviewIntro locale={locale} />
        <MetadataSources locale={locale} />
        <ContainerCleanup locale={locale} disabled onGenerate={createCopy} />
        </div></details>
        {loading && (
          <div className="text-center text-gray-500 py-8">
            <div className="inline-block w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
            <p className="mt-3">{t('viewer.processing', locale)}</p>
            <Button onClick={clearAll} variant="ghost" size="sm">{t('viewer.clearAll', locale)}</Button>
          </div>
        )}
      </div>
    );
  }

  const current = images[activeImage];
  const currentOriginal = workspaceOriginalIndex(images, current);
  const removalCandidate = images.find((image) => image.preview === pendingRemoval);
  const sessionBytes = images.reduce((sum, image) => sum + image.file.size, 0);
  const number = new Intl.NumberFormat(locale);

  return (
    <div id={`${reviewId}-workspace`} className="space-y-6">
      <ViewerTaskNav task={task} onChange={setTask} locale={locale} id={reviewId} />
      <PublicCameraSamples locale={locale} disabled={loading} loadingId={sampleLoadingId} message={sampleMessage} onLoad={loadCameraSample} onCancel={cancelSample} />
      <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
        <label htmlFor={`${reviewId}-current`} className="block text-sm font-semibold text-gray-900">{taskCopy.current}</label>
        <select id={`${reviewId}-current`} value={activeImage} disabled={loading} onChange={(event) => { setActiveImage(Number(event.target.value)); setActiveTab('all'); setMessage(''); setPendingRemoval(null); }}
          className="w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm">
          {images.map((image, index) => <option key={index} value={index}>{index + 1}. {image.file.name}</option>)}
        </select>
        <p className="text-xs leading-relaxed text-gray-600">{taskCopy.separate}</p>
        <p className="text-xs text-gray-700">{workspaceCopy.files}: {images.length} / {SESSION_LIMITS.files} · {workspaceCopy.bytes}: {number.format(sessionBytes)} B / 150 MiB</p>
        <p className="text-xs leading-relaxed text-gray-600">{workspaceCopy.meter}</p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={addMore} disabled={loading} variant="outline" size="sm">{t('viewer.addMore', locale)}</Button>
          <Button onClick={() => { setPendingRemoval(current.preview); setFocusTarget(`${reviewId}-remove`); }} disabled={loading} variant="outline" size="sm">{workspaceCopy.remove}</Button>
          <Button onClick={clearAll} variant="ghost" size="sm">{t('viewer.clearAll', locale)}</Button>
        </div>
        {removalCandidate && <section id={`${reviewId}-remove`} tabIndex={-1} aria-labelledby={`${reviewId}-remove-title`} className="scroll-mt-24 space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <h2 id={`${reviewId}-remove-title`} className="font-semibold">{workspaceCopy.title}</h2>
          <p className="break-all font-semibold">{removalCandidate.file.name}</p><p>{workspaceCopy.scope}</p>
          {removalCandidate.generated && <><p>{workspaceCopy.generated}</p><Button variant="outline" size="sm" onClick={() => { const link = document.createElement('a'); link.href = removalCandidate.preview; link.download = removalCandidate.file.name; link.click(); }}>{workspaceCopy.download}</Button></>}
          <div className="flex flex-wrap gap-3"><Button variant="outline" size="sm" onClick={() => { setPendingRemoval(null); setFocusTarget(`${reviewId}-current`); }}>{workspaceCopy.cancel}</Button><Button size="sm" disabled={loading} onClick={confirmRemoval}>{workspaceCopy.confirm}</Button></div>
        </section>}
      </div>
      {workspaceNotice && <p role="status" className="break-all rounded-xl bg-blue-50 p-3 text-sm text-blue-950">{workspaceNotice}</p>}
      <p className="text-xs leading-relaxed text-gray-600">{copy.limits}</p>
      {message && <p role="alert" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{message}</p>}
      {loading && <p role="status" className="text-sm text-gray-700">{cleaning ? copy.working : t('viewer.processing', locale)}</p>}
      {images.length > 1 && <details className="rounded-xl border border-gray-200 bg-white p-4">
        <summary className="cursor-pointer font-semibold text-gray-800">{taskCopy.files} ({images.length})</summary>
        <div className="mt-4"><MetadataBatchAudit images={images} active={activeImage} onInspect={(index) => { setActiveImage(index); setActiveTab('all'); setMessage(''); setPendingRemoval(null); setTask('inspect'); }} locale={locale} /></div>
      </details>}
      <div id={reviewTargets.diagnostics} tabIndex={-1} className="scroll-mt-24"><ReadDiagnostics diagnostic={current.diagnostic} fileName={current.file.name} locale={locale} /></div>
      {current.sampleOriginId && <PublicCameraNotice id={current.sampleOriginId} changed={!!current.generated} locale={locale} />}
      {current.generated && <section id={`${reviewId}-output`} tabIndex={-1} aria-label={taskCopy.inspectOutput} className="scroll-mt-24 space-y-3 rounded-xl border border-teal-200 bg-teal-50 p-4">
        <p role="status" className="font-semibold text-teal-950">{taskCopy.generated}</p>
        <p className="break-all text-sm text-teal-950">{current.file.name}</p>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" size="sm" onClick={() => { const link = document.createElement('a'); link.href = current.preview; link.download = current.file.name; link.click(); }}>{copy.download}</Button>
          <Button variant="outline" size="sm" disabled={currentOriginal === null} onClick={() => { if (currentOriginal === null) return; setPair((previous) => ({ original: currentOriginal, shared: activeImage, revision: previous.revision + 1 })); setTask('compare'); setFocusTarget(`${reviewId}-comparison`); }}>{taskCopy.compareOutput}</Button>
          {task !== 'inspect' && <Button variant="ghost" size="sm" onClick={() => setTask('inspect')}>{taskCopy.inspectOutput}</Button>}
        </div>
        {currentOriginal === null && <p className="text-xs leading-relaxed text-amber-950">{workspaceCopy.sourceMissing}</p>}
      </section>}
      {current.verification && <details className="rounded-xl border border-teal-200 bg-white p-4">
        <summary className="cursor-pointer font-semibold text-gray-800">{taskCopy.verification}</summary>
        <div className="mt-4 space-y-3 text-sm text-teal-950">
          <p className="font-semibold">{selective.verified}</p>
          {current.verification.kind === 'jpeg-container-cleanup' && <p className="text-xs leading-relaxed">{sourcesCopy.cleanupIntro} {sourcesCopy.cleanupWarning}</p>}
          {current.verification.kind === 'jpeg-container-cleanup' && <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-all text-xs">{JSON.stringify({ [sourcesCopy.removed]: current.verification.removed, [sourcesCopy.remaining]: current.verification.remaining }, null, 2)}</pre>}
          <p>{selective.hash}</p><code className="block break-all text-xs">{current.verification.imageDataBefore}</code>
          <Button variant="outline" size="sm" onClick={() => {
            const url = URL.createObjectURL(new Blob([JSON.stringify({ ...current.verification, output: current.file.name }, null, 2)], { type: 'application/json' }));
            const link = document.createElement('a'); link.href = url; link.download = current.verification.kind === 'jpeg-container-cleanup' ? 'jpeg-container-verification.json' : 'jpeg-selective-verification.json'; link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          }}>{selective.proof}</Button>
          <p className="text-xs">{selective.reportWarning}</p>
        </div>
      </details>}
      <div data-viewer-task="clean" hidden={task !== 'clean'} className="space-y-6">
      {current.diagnostic.format === 'jpeg' && <div id={reviewTargets.selective} tabIndex={-1} className="scroll-mt-24"><SelectiveCleanup file={current.file} active={task === 'clean'} locale={locale} disabled={loading} onGenerate={createCopy} /></div>}
      {current.diagnostic.format === 'jpeg' && <details id={reviewTargets.containers} tabIndex={-1} open={containersOpen} onToggle={(event) => setContainersOpen(event.currentTarget.open)} className="scroll-mt-24 rounded-xl border border-gray-200 p-4">
        <summary className="cursor-pointer font-semibold text-gray-800">{taskCopy.containers}</summary>
        <div className="mt-4"><ContainerCleanup key={current.preview} file={current.file} active={task === 'clean' && containersOpen} locale={locale} disabled={loading} onGenerate={createCopy} /></div>
      </details>}
      {!PROCESSING_MIMES[current.diagnostic.format] && <p className="text-sm text-amber-900">{copy.unsupported}</p>}
      <details id={reviewTargets.reencode} tabIndex={-1} open={reencodeOpen} onToggle={(event) => setReencodeOpen(event.currentTarget.open)} className="scroll-mt-24 rounded-xl border border-gray-200 bg-gray-50 p-4">
        <summary className="cursor-pointer font-semibold text-gray-800">{taskCopy.reencode}</summary>
        <div className="mt-4 space-y-3">
        <p className="break-all font-semibold text-gray-900">{current.file.name}</p>
        <p className="text-sm leading-relaxed text-gray-600">{copy.scope}</p>
        <div className="flex flex-wrap gap-3">
          {PROCESSING_MIMES[current.diagnostic.format]
            ? <Button onClick={() => createCopy()} disabled={loading} size="sm">{copy.clean}</Button>
            : <p className="text-sm text-amber-900">{copy.unsupported}</p>}
        </div>
        </div>
      </details>
      </div>
      <div id={`${reviewId}-comparison`} tabIndex={-1} data-viewer-task="compare" hidden={task !== 'compare'} className="scroll-mt-24 space-y-4">
        {images.length < 2 && <p role="status" className="text-sm text-gray-700">{taskCopy.needTwo}</p>}
        <MetadataComparison key={`loaded-${pair.revision}`} images={images} locale={locale} initialPair={[pair.original, pair.shared]} onPairChange={(original, shared) => setPair((previous) => ({ ...previous, original, shared }))} />
      </div>
      <div data-viewer-task="inspect" hidden={task !== 'inspect'} className="space-y-6">
      {current.hasGps && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <svg className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <div>
            <p className="text-sm font-semibold text-amber-800">{t('viewer.gpsWarning', locale)}</p>
            <p className="text-sm text-amber-700">{t('viewer.gpsWarningText', locale)}</p>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-6">
        <div className="sm:w-48 shrink-0">
          <ImageFilePreview key={current.preview} src={current.preview} name={current.file.name} locale={locale} />
          <p className="mt-2 text-sm text-gray-600 truncate font-medium">{current.file.name}</p>
          <p className="text-xs text-gray-400">{(current.file.size / 1024).toFixed(1)} KB</p>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-4">
            <Badge variant={current.totalTags > 0 ? 'info' : 'neutral'}>
              {t('viewer.tagsFound', locale, { count: String(current.totalTags) })}
            </Badge>
            {current.hasGps && <Badge variant="warning">{t('viewer.gpsData', locale)}</Badge>}
          </div>
          <MetadataFieldExplorer key={current.preview} data={current.exifData} fileName={current.file.name} activeTab={activeTab} onTabChange={setActiveTab} parseFailed={current.parseFailed} locale={locale} />
        </div>
      </div>

      <div id={`${reviewId}-exports`} className="space-y-2 rounded-xl border border-gray-200 bg-gray-50 p-4 text-xs leading-relaxed text-gray-600">
        <p>{exportCopy.note}</p><p>{exportCopy.caution}</p><p>{searchCopy.exportNote}</p>
        <a href="https://owasp.org/www-community/attacks/CSV_Injection" target="_blank" rel="noopener noreferrer" className="text-primary-700 underline">{exportCopy.reference}</a>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button onClick={exportJson} disabled={current.parseFailed} aria-describedby={`${reviewId}-exports`} variant="outline" size="sm">{t('viewer.exportJson', locale)}</Button>
        <Button onClick={exportCsv} disabled={current.parseFailed} aria-describedby={`${reviewId}-exports`} variant="outline" size="sm">{exportCopy.action}</Button>
      </div>
      <ShareReview image={current} locale={locale} targets={reviewTargets} onNavigate={navigateReview} />
      <details id={reviewTargets.sources} tabIndex={-1} open={sourcesOpen} onToggle={(event) => setSourcesOpen(event.currentTarget.open)} className="scroll-mt-24 rounded-xl border border-gray-200 p-4">
        <summary className="cursor-pointer font-semibold text-gray-800">{taskCopy.sources}</summary>
        <div className="mt-4"><MetadataSources audit={current.sourceAudit} fileName={current.file.name} locale={locale} /></div>
      </details>
      </div>
    </div>
  );
}
