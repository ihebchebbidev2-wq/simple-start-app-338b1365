/**
 * Resolves product image references to their final URL.
 *
 * Strategy:
 * - Bundled assets in `src/assets/*.{jpg,png,webp}` are imported eagerly via
 *   `import.meta.glob`, producing a filename → hashed-URL map.
 * - DB stores stable identifiers (e.g. `iptv-avatar-pro.jpg`) for defaults,
 *   or full `https://.../uploads/...` URLs for admin-uploaded images.
 * - `resolveProductImage()` returns the bundled hashed URL when the input
 *   matches a known asset filename, otherwise returns the input as-is
 *   (or a slug-based fallback).
 */

const modules = import.meta.glob("@/assets/*.{jpg,jpeg,png,webp}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

// filename (e.g. "iptv-avatar-pro.jpg") -> hashed Vite URL
const byFilename: Record<string, string> = {};
for (const [path, url] of Object.entries(modules)) {
  const file = path.split("/").pop();
  if (file) byFilename[file.toLowerCase()] = url;
}

const extractFilename = (input: string): string | null => {
  if (!input) return null;
  const last = input.split("?")[0].split("#")[0].split("/").pop();
  return last ? last.toLowerCase() : null;
};

const isUploadedUrl = (input: string): boolean =>
  /^https?:\/\//i.test(input) && /\/uploads?\//i.test(input);

/**
 * Resolve an image reference (DB value, slug, or bundled path) to a final URL.
 * Returns "" if nothing can be resolved.
 */
export const resolveProductImage = (
  input: string | null | undefined,
  fallbackSlug?: string
): string => {
  const value = (input || "").trim();

  // 1. Real admin-uploaded image — use as-is.
  if (value && isUploadedUrl(value)) return value;

  // 2. Known bundled filename (e.g. "iptv-avatar-pro.jpg" or
  //    "https://.../assets/iptv-avatar-pro.jpg").
  const fn = extractFilename(value);
  if (fn && byFilename[fn]) return byFilename[fn];

  // 3. Slug-based fallback: try common asset-name patterns.
  if (fallbackSlug) {
    const candidates = [
      `${fallbackSlug}.jpg`,
      `${fallbackSlug}.png`,
      `${fallbackSlug}.webp`,
    ].map((s) => s.toLowerCase());
    for (const c of candidates) if (byFilename[c]) return byFilename[c];
  }

  // 4. External URL we don't recognise — keep it (might still load).
  if (/^https?:\/\//i.test(value)) return value;

  return "";
};

export const resolveProductGallery = (
  inputs: Array<string | null | undefined> | null | undefined,
  fallbackSlug?: string
): string[] => {
  if (!inputs?.length) return [];
  return inputs
    .map((s) => resolveProductImage(s, fallbackSlug))
    .filter(Boolean);
};
