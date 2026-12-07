import ExifViewer from './ExifViewer';

function workbenchLocale(locale: string): string {
  const normalized = locale.toLowerCase();
  if (normalized === 'zh-cn') return 'zh-cn';
  if (normalized === 'zh-tw') return 'zh-tw';
  if (normalized.startsWith('ja')) return 'ja';
  return 'en';
}

export default function ExifLocalViewer({ locale = 'en' }: { locale?: string }) {
  return <ExifViewer locale={workbenchLocale(locale)} />;
}
