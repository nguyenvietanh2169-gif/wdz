/**
 * Client-side HTML5 Canvas image compressor (adapted from ART&TECH TAP).
 * Resizes images cleanly and outputs WebP (or JPEG fallback on iOS Safari).
 */
export async function compressImageFile(
  file,
  maxWidth = 1600,
  maxHeight = 1600,
  quality = 0.86
) {
  if (!file || file.type === 'image/svg+xml' || file.type === 'image/gif') {
    return file;
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };

    const timer = setTimeout(() => finish(file), 12000);
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    const cleanup = () => {
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {}
    };

    img.onload = () => {
      try {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (!width || !height) {
          cleanup();
          return finish(file);
        }

        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          cleanup();
          return finish(file);
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        const toBlob = (mime, q) =>
          new Promise((res) => {
            try {
              canvas.toBlob((b) => res(b), mime, q);
            } catch {
              res(null);
            }
          });

        (async () => {
          let blob = await toBlob('image/webp', quality);
          let mime = 'image/webp';
          let ext = '.webp';

          if (!blob || blob.type !== 'image/webp') {
            blob = await toBlob('image/jpeg', quality);
            mime = 'image/jpeg';
            ext = '.jpg';
          }

          canvas.width = 0;
          canvas.height = 0;
          cleanup();

          if (!blob) {
            return finish(file);
          }

          const baseName = (file.name || 'image').replace(/\.[^.]+$/, '');
          finish(new File([blob], `${baseName}${ext}`, { type: mime }));
        })();
      } catch {
        cleanup();
        finish(file);
      }
    };

    img.onerror = () => {
      cleanup();
      finish(file);
    };

    img.src = objectUrl;
  });
}
