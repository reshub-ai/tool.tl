export function workspaceOriginalIndex(images, image) {
  const index = image?.originalIndex;
  return Number.isInteger(index) && index >= 0 && index < images.length && images[index] !== image ? index : null;
}

/** Preserve file identity across index changes; never replace a missing source or pair member. */
export function removeWorkspaceImage(images, index, active, pair) {
  if (!Number.isInteger(index) || index < 0 || index >= images.length) throw new Error('missing-file');
  const remap = (value) => Number.isInteger(value) && value >= 0 && value < images.length && value !== index ? value - (value > index ? 1 : 0) : -1;
  const remaining = images.filter((_, position) => position !== index).map((image) => {
    if (!Object.hasOwn(image, 'originalIndex')) return image;
    const source = remap(image.originalIndex);
    return { ...image, originalIndex: source < 0 ? undefined : source };
  });
  return {
    images: remaining, removed: images[index],
    active: remaining.length ? active === index ? Math.min(index, remaining.length - 1) : Math.max(0, remap(active)) : 0,
    pair: { original: remap(pair.original), shared: remap(pair.shared), revision: pair.revision + 1 },
  };
}
