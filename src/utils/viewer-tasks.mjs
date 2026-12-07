export const VIEWER_TASKS = ['inspect', 'clean', 'compare'];

/** Sharing-checklist links reveal the correct task and disclosure before focusing its target. */
export function reviewDestination(step) {
  if (step === 'sources' || step === 'diagnostics') return { task: 'inspect', disclosure: step === 'sources' ? 'sources' : null };
  if (['selective', 'containers', 'reencode'].includes(step)) return { task: 'clean', disclosure: step === 'selective' ? null : step };
  return null;
}
