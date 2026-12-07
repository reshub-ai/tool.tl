import { getExifTagName } from '../../utils/exifTagNames';

interface DataTableProps {
  data: Array<{ key: string; value: string }>;
  title?: string;
  locale?: string;
  emptyLabel?: string;
}

export default function DataTable({ data, title, locale = 'en', emptyLabel = 'Empty string' }: DataTableProps) {
  if (data.length === 0) return null;

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      {title && (
        <div className="bg-gray-50 px-4 py-2.5 border-b border-gray-200">
          <h4 className="text-sm font-semibold text-gray-700">{title}</h4>
        </div>
      )}
      <dl className="divide-y divide-gray-100">
        {data.map((row, i) => {
          const isLongData = row.value.length > 80;
          const label = getExifTagName(row.key, locale);
          return (
            <div
              key={`${row.key}-${i}`}
              className="grid min-w-0 gap-2 px-4 py-2.5 text-sm transition-colors hover:bg-gray-50 sm:grid-cols-[minmax(0,0.35fr)_minmax(0,0.65fr)]"
            >
              <dt className="min-w-0 break-words font-medium text-gray-600">
                {label}
                {label !== row.key && <code className="mt-1 block break-all text-xs font-normal text-gray-500">{row.key}</code>}
              </dt>
              <dd tabIndex={isLongData ? 0 : undefined} className="max-h-64 min-w-0 overflow-auto whitespace-pre-wrap break-all text-gray-800">{row.value === '' ? <span className="text-gray-500">{emptyLabel}</span> : row.value}</dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
