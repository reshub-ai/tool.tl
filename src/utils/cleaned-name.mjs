export function cleanedName(name, mime) {
  const extension = { 'image/png': 'png', 'image/webp': 'webp', 'image/jpeg': 'jpg' }[mime];
  if (!extension) throw new Error(`Unsupported output format: ${mime}`);
  return `cleaned_${name.replace(/\.[^.]+$/, '')}.${extension}`;
}
