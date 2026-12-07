import { SESSION_LIMITS } from './batch-audit.mjs';
const validSize = value => Number.isSafeInteger(value) && value >= 0 && value <= SESSION_LIMITS.perFile;
export function removerBytes(images) {
  if (!Array.isArray(images) || images.length > SESSION_LIMITS.files || images.some(image => !validSize(image?.file?.size) || (image.cleanedBlob && !validSize(image.cleanedBlob.size)))) return null;
  return images.reduce((sum, image) => sum + image.file.size + (image.cleanedBlob?.size ?? 0), 0);
}
export function canAddRemoverFiles(images, files) {
  const used = removerBytes(images);
  return used !== null && Array.isArray(files) && images.length + files.length <= SESSION_LIMITS.files && files.every(file => validSize(file?.size)) && used + files.reduce((sum, file) => sum + file.size, 0) <= SESSION_LIMITS.bytes;
}
export function canKeepRemoverOutput(images, index, blob) {
  const used = removerBytes(images);
  return used !== null && Number.isInteger(index) && index >= 0 && index < images.length && validSize(blob?.size) && used - (images[index].cleanedBlob?.size ?? 0) + blob.size <= SESSION_LIMITS.bytes;
}
export function releaseRemoverPreviews(images, revoke) {
  for (const image of images) { if (image.originalPreview) revoke(image.originalPreview); if (image.cleanedPreview) revoke(image.cleanedPreview); }
}
