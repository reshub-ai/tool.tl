export function fileSizeChange(before, after) {
  if (![before, after].every((size) => Number.isFinite(size) && size >= 0)) return null;
  const bytes = after - before;
  return { bytes, percent: before > 0 ? bytes / before * 100 : null };
}

/** Shared normalized focus; not pixel registration when dimensions/crops differ. */
export function imagePlacement(width, height, zoom, x, y) {
  if (![width, height, zoom, x, y].every(Number.isFinite) || width <= 0 || height <= 0) return null;
  const scale = Math.min(400, Math.max(25, zoom)) / 100;
  return { width: width * scale, height: height * scale,
    transform: `translate(-${Math.min(100, Math.max(0, x))}%, -${Math.min(100, Math.max(0, y))}%)` };
}
