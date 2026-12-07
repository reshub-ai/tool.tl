/** Swap workspace positions, never infer file identity from names or metadata. */
export function swapComparisonPair(original, shared, length) {
  if (!Number.isInteger(length) || length < 2 ||
      ![original, shared].every(index => Number.isInteger(index) && index >= 0 && index < length) || original === shared) return null;
  return { original: shared, shared: original };
}
