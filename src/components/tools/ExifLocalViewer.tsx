import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import exifr from 'exifr';

type Locale = 'en' | 'zh-CN' | 'zh-TW' | 'ja';
type TagMap = Record<string, string>;
type Category = 'all' | 'camera' | 'gps' | 'shooting' | 'datetime' | 'software';

const COPY: Record<Locale, Record<string, string>> = {
  en: {
    choose: 'Choose a photo', drop: 'Choose a JPG, PNG, or TIFF photo to inspect.',
    privacy: 'Your photo is read in this browser and is not uploaded. Metadata support varies by format and file.',
    processing: 'Reading metadata locally…', empty: 'No readable EXIF metadata was found in this file.',
    error: 'This file could not be read. Try a JPG, PNG, or TIFF photo.', tooLarge: 'Choose a file smaller than 30 MB.',
    all: 'All fields', camera: 'Camera', gps: 'GPS', shooting: 'Exposure', datetime: 'Date & time', software: 'Software',
    filename: 'File', size: 'Size', fields: 'Fields found', noFields: 'No fields in this section.', download: 'Download JSON',
    clear: 'Remove photo',
  },
  'zh-CN': {
    choose: '选择照片', drop: '选择 JPG、PNG 或 TIFF 照片以查看元数据。',
    privacy: '照片仅在此浏览器中读取，不会上传。不同格式和文件可读取的元数据可能不同。',
    processing: '正在本地读取元数据…', empty: '此文件中没有可读取的 EXIF 元数据。',
    error: '无法读取此文件，请尝试 JPG、PNG 或 TIFF 照片。', tooLarge: '请选择小于 30 MB 的文件。',
    all: '全部字段', camera: '相机', gps: 'GPS', shooting: '曝光参数', datetime: '日期和时间', software: '软件',
    filename: '文件', size: '大小', fields: '读取字段数', noFields: '此分类没有字段。', download: '下载 JSON',
    clear: '移除照片',
  },
  'zh-TW': {
    choose: '選擇照片', drop: '選擇 JPG、PNG 或 TIFF 照片以查看中繼資料。',
    privacy: '照片僅在此瀏覽器中讀取，不會上傳。不同格式與檔案可讀取的中繼資料可能不同。',
    processing: '正在本機讀取中繼資料…', empty: '此檔案中沒有可讀取的 EXIF 中繼資料。',
    error: '無法讀取此檔案，請嘗試 JPG、PNG 或 TIFF 照片。', tooLarge: '請選擇小於 30 MB 的檔案。',
    all: '全部欄位', camera: '相機', gps: 'GPS', shooting: '曝光參數', datetime: '日期和時間', software: '軟體',
    filename: '檔案', size: '大小', fields: '讀取欄位數', noFields: '此分類沒有欄位。', download: '下載 JSON',
    clear: '移除照片',
  },
  ja: {
    choose: '写真を選択', drop: 'メタデータを確認する JPG、PNG、または TIFF 写真を選択してください。',
    privacy: '写真はこのブラウザー内で読み取られ、アップロードされません。読み取れるメタデータは形式やファイルによって異なります。',
    processing: 'メタデータをブラウザー内で読み取り中…', empty: '読み取り可能な EXIF メタデータが見つかりませんでした。',
    error: 'ファイルを読み取れません。JPG、PNG、または TIFF 写真をお試しください。', tooLarge: '30 MB 未満のファイルを選択してください。',
    all: 'すべて', camera: 'カメラ', gps: 'GPS', shooting: '露出', datetime: '日時', software: 'ソフトウェア',
    filename: 'ファイル', size: 'サイズ', fields: '取得した項目', noFields: 'このカテゴリに項目はありません。', download: 'JSON をダウンロード',
    clear: '写真を削除',
  },
};

const GROUPS: Record<Exclude<Category, 'all'>, RegExp> = {
  camera: /^(Make|Model|Lens|BodySerial|LensSerial|SerialNumber|OwnerName|Camera|PhotographicSensitivity)/i,
  gps: /^(GPS|latitude$|longitude$|altitude$|speed$|direction$)/i,
  shooting: /^(Exposure|FNumber|ISO$|FocalLength|Shutter|Aperture|Brightness|Flash|WhiteBalance|Metering|Scene|Subject|PhotographicSensitivity)/i,
  datetime: /^(DateTime|CreateDate|ModifyDate|OffsetTime|SubSec|GPSDate|GPSTime|ImageUniqueID)/i,
  software: /^(Software|ProcessingSoftware|HostComputer|ExifVersion|FlashpixVersion|ColorSpace|ComponentsConfiguration|Artist|Copyright)/i,
};

function toDisplayValue(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(toDisplayValue).join(', ');
  if (value && typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ExifLocalViewer({ locale = 'en' }: { locale?: string }) {
  const lang = (['en', 'zh-CN', 'zh-TW', 'ja'].includes(locale) ? locale : 'en') as Locale;
  const t = COPY[lang];
  const inputRef = useRef<HTMLInputElement>(null);
  const job = useRef(0);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState(0);
  const [tags, setTags] = useState<TagMap>({});
  const [active, setActive] = useState<Category>('all');
  const [status, setStatus] = useState<'idle' | 'reading' | 'done' | 'empty' | 'error' | 'large'>('idle');

  useEffect(() => () => {
    job.current++;
  }, []);

  async function readFile(file: File) {
    const currentJob = ++job.current;
    setFileName(file.name);
    setFileSize(file.size);
    setTags({});
    setActive('all');
    if (file.size > 30 * 1024 * 1024) { setStatus('large'); return; }
    setStatus('reading');
    try {
      const parsed = await exifr.parse(file, {
        tiff: true, exif: true, gps: true, iptc: true, xmp: true,
        icc: true, jfif: true, ihdr: true, makerNote: true,
        userComment: true, translateKeys: true, translateValues: true,
      }) ?? {};
      if (job.current !== currentJob) return;
      const next: TagMap = {};
      for (const [key, value] of Object.entries(parsed)) {
        if (value !== undefined && value !== null) next[key] = toDisplayValue(value);
      }
      setTags(next);
      setStatus(Object.keys(next).length ? 'done' : 'empty');
      if (Object.keys(next).length) (window as any).__trackToolUsed?.('exif-viewer');
    } catch {
      if (job.current === currentJob) setStatus('error');
    }
  }

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (file) void readFile(file);
    event.currentTarget.value = '';
  }

  function clearFile() {
    job.current++;
    setFileName(''); setFileSize(0); setTags({}); setStatus('idle'); setActive('all');
    if (inputRef.current) inputRef.current.value = '';
  }

  function downloadJson() {
    const blob = new Blob([JSON.stringify(tags, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = `${fileName.replace(/\.[^.]+$/, '') || 'photo'}-exif.json`;
    anchor.click(); URL.revokeObjectURL(url);
  }

  const entries = Object.entries(tags).filter(([key]) => active === 'all' || GROUPS[active].test(key));

  return (
    <section className="space-y-4" data-exif-processing="local">
      <div className="rounded-xl border p-4 sm:p-5" style={{ borderColor: 'var(--color-border)', background: 'var(--color-card-bg)' }}>
        <p className="mb-3 text-sm" style={{ color: 'var(--color-text-secondary)' }}>{t.privacy}</p>
        <input ref={inputRef} type="file" accept=".jpg,.jpeg,.png,.tif,.tiff,image/jpeg,image/png,image/tiff" onChange={onChange} className="sr-only" aria-label={t.choose} />
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => inputRef.current?.click()} className="rounded-lg px-4 py-2 font-semibold text-white" style={{ background: 'var(--color-primary)' }}>{t.choose}</button>
          <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{t.drop}</span>
        </div>
      </div>

      {fileName && <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border p-3 text-sm" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}>
        <span><strong>{t.filename}:</strong> {fileName}</span>
        <span><strong>{t.size}:</strong> {formatBytes(fileSize)}</span>
        {status === 'done' && <span><strong>{t.fields}:</strong> {Object.keys(tags).length}</span>}
        <button type="button" className="ml-auto underline" onClick={clearFile}>{t.clear}</button>
      </div>}

      {(status === 'reading' || status === 'empty' || status === 'error' || status === 'large') && <p role={status === 'error' || status === 'large' ? 'alert' : 'status'} className="text-sm" style={{ color: status === 'error' || status === 'large' ? '#b42318' : 'var(--color-text-secondary)' }}>
        {status === 'reading' ? t.processing : status === 'empty' ? t.empty : status === 'large' ? t.tooLarge : t.error}
      </p>}

      {status === 'done' && <div className="overflow-hidden rounded-xl border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="flex flex-wrap items-center gap-2 border-b p-3" style={{ borderColor: 'var(--color-border)', background: 'var(--color-card-bg)' }}>
          {(Object.keys({ all: 1, camera: 1, gps: 1, shooting: 1, datetime: 1, software: 1 }) as Category[]).map((category) => (
            <button key={category} type="button" onClick={() => setActive(category)} className="rounded-md px-3 py-1.5 text-sm" aria-pressed={active === category}
              style={{ background: active === category ? 'var(--color-primary)' : 'transparent', color: active === category ? '#fff' : 'var(--color-text)' }}>{t[category]}</button>
          ))}
          <button type="button" className="ml-auto rounded-md border px-3 py-1.5 text-sm" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }} onClick={downloadJson}>{t.download}</button>
        </div>
        {entries.length ? <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
          {entries.map(([key, value]) => <div key={key} className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(10rem,0.8fr)_2fr] sm:gap-4">
            <div className="break-all text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{key}</div>
            <div className="break-all text-sm" style={{ color: 'var(--color-text-secondary)' }}>{value}</div>
          </div>)}
        </div> : <p className="p-5 text-sm" style={{ color: 'var(--color-text-secondary)' }}>{t.noFields}</p>}
      </div>}
    </section>
  );
}
