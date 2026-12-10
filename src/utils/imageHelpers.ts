export function isSafeMediaUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/')) return true;
  if (trimmed.startsWith('data:image/jpeg;base64,') || trimmed.startsWith('data:image/png;base64,') || trimmed.startsWith('data:image/webp;base64,')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeExternalLink(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function compressImageFile(
  file: File,
  maxWidth = 1000,
  maxBytes = 240_000,
  options?: { enforceAspect4x3?: boolean }
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Selected file is not an image.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Failed to decode image.'));
    image.src = dataUrl;
  });

  let sx = 0;
  let sy = 0;
  let sWidth = img.width;
  let sHeight = img.height;

  if (options?.enforceAspect4x3 && img.width > 0 && img.height > 0) {
    const targetRatio = 4 / 3;
    const sourceRatio = img.width / img.height;
    if (sourceRatio > targetRatio) {
      sWidth = Math.round(img.height * targetRatio);
      sx = Math.round((img.width - sWidth) / 2);
    } else if (sourceRatio < targetRatio) {
      sHeight = Math.round(img.width / targetRatio);
      sy = Math.round((img.height - sHeight) / 2);
    }
  }

  const scale = Math.min(1, maxWidth / Math.max(sWidth, sHeight, 1));
  const width = Math.max(1, Math.round(sWidth * scale));
  const height = options?.enforceAspect4x3
    ? Math.max(1, Math.round((width * 3) / 4))
    : Math.max(1, Math.round(sHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported.');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, width, height);

  let quality = 0.84;
  let output = canvas.toDataURL('image/jpeg', quality);
  while (output.length > maxBytes && quality > 0.35) {
    quality -= 0.12;
    output = canvas.toDataURL('image/jpeg', quality);
  }

  if (output.length > 340_000) {
    throw new Error('Image is still too large after compression. Please pick a smaller image.');
  }
  return output;
}
