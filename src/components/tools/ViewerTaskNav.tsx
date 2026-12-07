import { viewerTaskCopy, type ViewerTask } from '../../i18n/viewer-tasks';
import { VIEWER_TASKS } from '../../utils/viewer-tasks.mjs';

export default function ViewerTaskNav({ task, onChange, locale, id }: { task: ViewerTask; onChange: (task: ViewerTask) => void; locale: string; id: string }) {
  const copy = viewerTaskCopy[locale as keyof typeof viewerTaskCopy] ?? viewerTaskCopy.en;
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  return <section aria-labelledby={`${id}-tasks-title`} className="space-y-3 rounded-2xl border border-teal-200 bg-teal-50/40 p-4">
    <h2 id={`${id}-tasks-title`} className="text-lg font-bold text-gray-900">{copy.title}</h2>
    <div role="group" aria-labelledby={`${id}-tasks-title`} className="grid gap-2 sm:grid-cols-3">
      {(VIEWER_TASKS as ViewerTask[]).map((key, index) => <button key={key} type="button" disabled={!ready} aria-pressed={task === key} aria-controls={`${id}-workspace`}
        onClick={() => onChange(key)} className={`min-w-0 rounded-xl border px-3 py-3 text-left text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${task === key ? 'border-primary-700 bg-primary-700 text-white' : 'border-gray-200 bg-white text-gray-800 hover:border-teal-500'}`}>
        <span aria-hidden="true" className="mr-2 opacity-70">{index + 1}.</span>{copy.tasks[key]}
      </button>)}
    </div>
    <p className="text-sm leading-relaxed text-gray-700">{copy.hints[task]}</p>
    <p className="text-xs leading-relaxed text-gray-600">{copy.retained}</p>
  </section>;
}
import { useEffect, useState } from 'react';
