/** Longest side, in pixels, that each kind of picture is shown at (doubled for sharp screens). */
export const IMAGE_MAX_SIDE = { cover: 1600, post: 1600, hero: 1600 } as const;
const QUALITY = 0.82;

/** Scales down to fit a square of `max` pixels; small pictures keep their size. */
export function fitWithin(width: number, height: number, max: number) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/**
 * Runs in the admin's browser, before upload: resizes and re-encodes as WebP, which keeps
 * transparency. Returns the original file when that would not help or is not supported.
 */
export async function compressImage(file: File, maxSide: number): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const { width, height } = fitWithin(bitmap.width, bitmap.height, maxSide);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", QUALITY));
    // Browsers that cannot write WebP hand back a PNG instead.
    return blob?.type === "image/webp" && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}
