/** Re-encode the displayed image; the browser decoder applies EXIF orientation. */
export async function cleanImage(file, quality = 0.92, { maxPixels = Infinity } = {}) {
  const url = URL.createObjectURL(file);
  let canvas;
  try {
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error('Image decoding failed'));
      image.src = url;
    });
    if (image.naturalWidth * image.naturalHeight > maxPixels) throw new Error('Decoded image exceeds pixel limit');
    canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas unavailable');
    context.drawImage(image, 0, 0);
    const mime = ['image/png', 'image/webp'].includes(file.type) ? file.type : 'image/jpeg';
    return await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Image encoding failed')),
        mime, mime === 'image/png' ? undefined : quality);
    });
  } finally {
    if (canvas) { canvas.width = 0; canvas.height = 0; }
    URL.revokeObjectURL(url);
  }
}
