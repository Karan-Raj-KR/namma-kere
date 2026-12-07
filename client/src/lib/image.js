const MAX_INPUT_BYTES = 7 * 1024 * 1024;

export async function compressImage(file) {
  if (!file) throw new Error('Choose a photo first.');
  if (!file.type.startsWith('image/')) {
    throw new Error('That file is not an image. Use JPG, PNG or WebP.');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('That photo is larger than 7 MB. Please choose a smaller one.');
  }

  const bitmap = await createImageBitmap(file);
  const maxSide = 1000;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  let quality = 0.72;
  let dataUrl = canvas.toDataURL('image/jpeg', quality);

  while (dataUrl.length > 620000 && quality > 0.4) {
    quality -= 0.08;
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }

  if (dataUrl.length > 760000) {
    throw new Error('That photo is still too large after compression. Try another one.');
  }

  return dataUrl;
}
