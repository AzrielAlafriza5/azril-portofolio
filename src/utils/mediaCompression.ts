/**
 * Compresses an uploaded File or data URL image in the browser using HTML5 Canvas
 * so that persisted portfolio media remains sharp while fitting safely within
 * Firestore document size constraints (< 380 KB).
 */
export async function compressDataUrl(
  dataUrl: string,
  maxDimension = 1200,
  maxLength = 360000
): Promise<{ dataUrl: string; mimeType: string }> {
  if (!dataUrl.startsWith('data:image/')) {
    return { dataUrl, mimeType: 'image/jpeg' };
  }

  // Already small enough and valid data URL
  if (dataUrl.length <= maxLength) {
    const match = /^data:([^;]+);/.exec(dataUrl);
    return { dataUrl, mimeType: match?.[1] ?? 'image/jpeg' };
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let targetW = img.naturalWidth || 1080;
      let targetH = img.naturalHeight || 1080;

      if (targetW > maxDimension || targetH > maxDimension) {
        if (targetW >= targetH) {
          targetH = Math.round((targetH / targetW) * maxDimension);
          targetW = maxDimension;
        } else {
          targetW = Math.round((targetW / targetH) * maxDimension);
          targetH = maxDimension;
        }
      }

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({ dataUrl, mimeType: 'image/jpeg' });
        return;
      }

      const tryEncode = (w: number, h: number): { dataUrl: string; mimeType: string } => {
        canvas.width = w;
        canvas.height = h;
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        const mimeOptions = ['image/webp', 'image/jpeg'];
        for (const mime of mimeOptions) {
          for (const quality of [0.85, 0.72, 0.58, 0.45]) {
            const candidate = canvas.toDataURL(mime, quality);
            if (candidate.startsWith(`data:${mime}`) && candidate.length <= maxLength) {
              return { dataUrl: candidate, mimeType: mime };
            }
          }
        }
        return { dataUrl: canvas.toDataURL('image/jpeg', 0.42), mimeType: 'image/jpeg' };
      };

      let result = tryEncode(targetW, targetH);
      if (result.dataUrl.length > maxLength) {
        result = tryEncode(Math.round(targetW * 0.7), Math.round(targetH * 0.7));
      }
      if (result.dataUrl.length > maxLength) {
        result = tryEncode(Math.round(targetW * 0.45), Math.round(targetH * 0.45));
      }
      resolve(result);
    };
    img.onerror = () => {
      resolve({ dataUrl, mimeType: 'image/jpeg' });
    };
    img.src = dataUrl;
  });
}

export async function readAndCompressImageFile(file: File): Promise<string> {
  const raw = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file gambar.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });

  const compressed = await compressDataUrl(raw);
  return compressed.dataUrl;
}
