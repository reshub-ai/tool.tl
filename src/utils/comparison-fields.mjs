import { normalizedFieldQuery } from './field-search.mjs';

export const COMPARISON_FILTERS = ['changes', 'all', 'removed', 'changed', 'added', 'unchanged'];

/** A name-only view filter. Never change comparison values or the report's full scope. */
export function filterComparisonFields(rows, status = 'changes', query = '', labelForKey = key => key) {
  if (!COMPARISON_FILTERS.includes(status)) throw new Error('invalid-comparison-filter');
  const needle = normalizedFieldQuery(query);
  return rows.filter(row => {
    const included = status === 'all' || (status === 'changes' ? row.status !== 'unchanged' : row.status === status);
    return included && (!needle || [row.key, labelForKey(row.key)].some(name => normalizedFieldQuery(name).includes(needle)));
  });
}
