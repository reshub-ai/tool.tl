import { useCallback, useState, useRef } from 'react';
import { useToolReady } from '../../hooks/useToolReady';

interface DropZoneProps {
  onFiles: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  labels: {
    title: string;
    subtitle: string;
    formats: string;
    privacy: string;
  };
}

export default function DropZone({
  onFiles,
  accept = 'image/jpeg,image/png,image/heic,image/tiff,image/webp',
  multiple = true,
  disabled = false,
  labels,
}: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { ready, ref } = useToolReady<HTMLDivElement>();
  const enabled = ready && !disabled;

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      if (!enabled) return;
      const files = Array.from(e.dataTransfer.files).filter((f) =>
        f.type.startsWith('image/')
      );
      if (files.length > 0) onFiles(files);
    },
    [onFiles, enabled]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!enabled) return;
      const files = e.target.files ? Array.from(e.target.files) : [];
      if (files.length > 0) onFiles(files);
      if (inputRef.current) inputRef.current.value = '';
    },
    [onFiles, enabled]
  );

  return (
    <div
      ref={ref}
      data-tool-ready-root={ready ? 'true' : 'false'}
      onDragEnter={handleDragIn}
      onDragLeave={handleDragOut}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => { if (enabled) inputRef.current?.click(); }}
      role="button"
      tabIndex={enabled ? 0 : -1}
      aria-disabled={!enabled}
      aria-label={labels.title}
      onKeyDown={(e) => {
        if (enabled && e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${enabled ? 'cursor-pointer' : 'cursor-wait opacity-70'} ${
        isDragging
          ? 'border-blue-600 bg-blue-50 scale-[1.02]'
          : 'border-gray-300 hover:border-blue-500 hover:bg-gray-50'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={!enabled}
        onChange={handleChange}
        className="hidden"
      />

      <div className="space-y-4">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center">
          <svg
            className={`w-8 h-8 transition-colors ${isDragging ? 'text-blue-600' : 'text-blue-500'}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </div>

        <div>
          <p className="text-lg font-semibold text-gray-700">{labels.title}</p>
          <p className="text-sm text-gray-500 mt-1">{labels.subtitle}</p>
        </div>

        <p className="text-xs text-gray-400">{labels.formats}</p>

        <div className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-xs font-medium px-3 py-1.5 rounded-full">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
            />
          </svg>
          {labels.privacy}
        </div>
      </div>
    </div>
  );
}
