import { useId, useState } from 'react';
import { imageComparisonCopy } from '../../i18n/image-comparison';
import { fileSizeChange, imagePlacement } from '../../utils/image-comparison.mjs';
import Button from '../ui/Button';

interface PreviewImage { file: File; preview: string }
interface Dimensions { width: number; height: number }

export default function ImageComparison({ original, shared, locale }: { original: PreviewImage; shared: PreviewImage; locale: string }) {
  const copy = imageComparisonCopy[locale as keyof typeof imageComparisonCopy] ?? imageComparisonCopy.en;
  const id = useId();
  const [zoom, setZoom] = useState(100);
  const [x, setX] = useState(50);
  const [y, setY] = useState(50);
  const [dimensions, setDimensions] = useState<(Dimensions | null)[]>([null, null]);
  const [errors, setErrors] = useState([false, false]);
  const number = new Intl.NumberFormat(locale);
  const signed = new Intl.NumberFormat(locale, { signDisplay: 'exceptZero', maximumFractionDigits: 2 });
  const change = fileSizeChange(original.file.size, shared.file.size);
  const size = (bytes: number) => `${number.format(bytes)} B`;

  return <section aria-labelledby={`${id}-title`} className="space-y-4 rounded-xl border border-gray-200 bg-white p-3 sm:p-4">
    <h3 id={`${id}-title`} className="text-lg font-bold text-gray-900">{copy.title}</h3>
    <p className="text-sm text-gray-600">{copy.intro}</p>
    <div className="grid gap-4 sm:grid-cols-2">
      {[original, shared].map((image, index) => {
        const label = index === 0 ? copy.before : copy.after;
        const decoded = dimensions[index];
        const placement = decoded ? imagePlacement(decoded.width, decoded.height, zoom, x, y) : null;
        return <div key={index} className="min-w-0 space-y-2">
          <h4 className="font-semibold text-gray-900">{label}</h4>
          <p className="break-all text-xs text-gray-600">{image.file.name}</p>
          <dl className="space-y-1 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
            <div className="flex flex-wrap justify-between gap-x-2"><dt>{copy.bytes}</dt><dd className="font-semibold">{size(image.file.size)}</dd></div>
            <div className="flex flex-wrap justify-between gap-x-2"><dt>{copy.dimensions}</dt><dd className="font-semibold">
              {decoded ? `${number.format(decoded.width)} × ${number.format(decoded.height)} px` : errors[index] ? copy.unknown : '…'}
            </dd></div>
          </dl>
          <div role="region" aria-label={label} className="relative h-60 overflow-hidden rounded-lg border border-gray-200"
            style={{ backgroundColor: '#f8fafc', backgroundImage: 'linear-gradient(45deg,#e2e8f0 25%,transparent 25%,transparent 75%,#e2e8f0 75%),linear-gradient(45deg,#e2e8f0 25%,transparent 25%,transparent 75%,#e2e8f0 75%)', backgroundSize: '20px 20px', backgroundPosition: '0 0,10px 10px' }}>
            {!errors[index] && <img src={image.preview} alt={label} loading="lazy" draggable={false}
              onLoad={(event) => {
                const { naturalWidth: width, naturalHeight: height } = event.currentTarget;
                setDimensions((previous) => previous.map((value, i) => i === index ? { width, height } : value));
              }}
              onError={() => setErrors((previous) => previous.map((value, i) => i === index ? true : value))}
              className="absolute left-1/2 top-1/2 max-w-none" style={{ width: 240, height: 240, ...placement, visibility: decoded ? 'visible' : 'hidden' }} />}
            {(!decoded || errors[index]) && <p role="status" className="absolute inset-0 flex items-center justify-center bg-gray-50 p-4 text-sm text-gray-600">{errors[index] ? copy.failed : copy.loading}</p>}
          </div>
        </div>;
      })}
    </div>
    {change && <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-800">{copy.change}: <strong>{signed.format(change.bytes)} B</strong>
      {change.percent !== null && <span> ({signed.format(change.percent)}%)</span>}
    </p>}
    <div className="grid gap-4 sm:grid-cols-3">
      {[
        { key: 'zoom', label: copy.zoom, value: zoom, min: 25, max: 400, step: 25, set: setZoom },
        { key: 'x', label: copy.x, value: x, min: 0, max: 100, step: 1, set: setX },
        { key: 'y', label: copy.y, value: y, min: 0, max: 100, step: 1, set: setY },
      ].map((control) => <div key={control.key} className="min-w-0">
        <label htmlFor={`${id}-${control.key}`} className="block text-sm font-medium text-gray-700">{control.label}: {control.value}%</label>
        <input id={`${id}-${control.key}`} aria-label={control.label} type="range" min={control.min} max={control.max} step={control.step} value={control.value}
          onChange={(event) => control.set(Number(event.target.value))} className="mt-2 w-full accent-blue-600" />
      </div>)}
    </div>
    <Button variant="outline" size="sm" onClick={() => { setZoom(100); setX(50); setY(50); }}>{copy.reset}</Button>
    <p className="border-t border-gray-100 pt-3 text-xs leading-relaxed text-gray-600">{copy.limits}</p>
  </section>;
}
