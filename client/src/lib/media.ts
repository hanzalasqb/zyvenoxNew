/**
 * Convert a database media reference into a same-origin local media URL.
 * Remote URLs and platform storage references are intentionally rejected.
 */
export function localMediaPath(value: string | null | undefined): string {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  if (raw.startsWith("/api/media/")) return raw;
  if (raw.startsWith("api/media/")) return `/${raw}`;
  if (raw.startsWith("uploads/")) return `/api/media/${raw.slice("uploads/".length)}`;
  if (raw.startsWith("/storage/uploads/")) return `/api/media/${raw.slice("/storage/uploads/".length)}`;
  return "";
}

/**
 * Gallery references are stored as one local `/api/media/*` path per line.
 * The legacy JSON-array form is accepted only while reading old records so
 * they can be displayed and re-saved in the new newline-delimited format.
 */
export function localGalleryPaths(value: string | null | undefined): string[] {
  const raw = String(value ?? "").trim();
  if (!raw) return [];

  let candidates = raw.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
// Legacy JSON array fallback removed; galleries are stored strictly as newline-delimited local paths.

  return candidates.map(localMediaPath).filter(Boolean);
}

export function serializeLocalGallery(paths: string[]): string {
  return paths.map(localMediaPath).filter(Boolean).join("\n");
}

export function isLocalMediaPath(value: string | null | undefined): boolean {
  return localMediaPath(value).length > 0;
}

export const LOCAL_IMAGE_ACCEPT = ".jpg,.jpeg,.png,.webp,.gif,.svg";
export const LOCAL_IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"] as const;
export const LOCAL_FILE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"] as const;
