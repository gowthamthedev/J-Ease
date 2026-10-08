/** Upload limits. Photos are resized in the browser first, so real uploads are far smaller. */
export const AVATAR_MAX_BYTES = 250 * 1024;
export const PHOTO_MAX_BYTES = 700 * 1024;
export const MAX_WORK_PHOTOS = 4;
export const CAPTION_MAX = 80;

export type ImageType = "image/webp" | "image/jpeg" | "image/png";

/**
 * Identifies an image by its first bytes (never trust the browser's MIME type or
 * file name). Only WebP, JPEG and PNG are accepted.
 */
export function sniffImageType(bytes: Uint8Array): ImageType | null {
  const b = bytes;
  if (b.length >= 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) {
    return "image/webp";
  }
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) {
    return "image/png";
  }
  return null;
}

export type ImageCheck = { ok: true; type: ImageType; bytes: Uint8Array } | { ok: false; error: string };

export function checkImage(bytes: Uint8Array, maxBytes: number): ImageCheck {
  if (bytes.length === 0) return { ok: false, error: "Choose a photo first." };
  if (bytes.length > maxBytes) return { ok: false, error: `That photo is too large (max ${Math.round(maxBytes / 1024)} KB after resizing).` };
  const type = sniffImageType(bytes);
  if (!type) return { ok: false, error: "Use a JPEG, PNG or WebP photo." };
  return { ok: true, type, bytes };
}

/** Headers for serving user images: long cache (URLs are versioned/immutable) and no MIME sniffing. */
export function imageHeaders(type: string) {
  return {
    "Content-Type": type,
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
  };
}
