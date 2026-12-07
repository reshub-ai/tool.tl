export const BATCH_FOCUS = ['all', 'location', 'identifiers', 'time', 'text'];
const FILTERS = ['all', 'review', 'failed', 'none'];

/** Failed reads remain visible in every category focus; they are unknown, not negative results. */
export function focusedBatchRows(rows, filter = 'all', focus = 'all') {
  if (!FILTERS.includes(filter) || !BATCH_FOCUS.includes(focus) || (focus !== 'all' && filter !== 'all')) throw new Error('invalid-batch-view');
  return rows.filter(row => focus === 'all' ? filter === 'all' || row.status === filter
    : row.status === 'failed' || (row.groups[focus]?.length ?? 0) > 0);
}
