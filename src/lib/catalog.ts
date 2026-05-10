import { products as seedProducts, type Product, type CategoryKey, type Localized } from "@/data/products";
import { api, type ApiProduct } from "@/lib/api";
import { resolveProductImage, resolveProductGallery } from "@/lib/product-images";
import { refreshCategories } from "@/hooks/use-categories";
import { refreshSubcategories } from "@/hooks/use-subcategories";

/**
 * Catalog layer — backed by the live PHP API.
 * The local `seedProducts` array is used as a fallback when the API is
 * unreachable (so the public site still renders something while the
 * backend is being deployed or seeded for the first time).
 */

let cache: Product[] = [...seedProducts];
let lastFetch = 0;
let inFlight: Promise<Product[]> | null = null;
const TTL_MS = 30_000; // refetch at most every 30s

type Listener = () => void;
const listeners = new Set<Listener>();
const notify = () => listeners.forEach((l) => l());
export const subscribeCatalog = (l: Listener) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

// Cross-tab synchronization — when admin edits a product in one tab,
// every other open tab refreshes its catalog/categories instantly.
const CHANNEL_NAME = "hamasat-catalog-sync";
let bc: BroadcastChannel | null = null;
if (typeof window !== "undefined" && typeof BroadcastChannel !== "undefined") {
  try {
    bc = new BroadcastChannel(CHANNEL_NAME);
    bc.onmessage = (e) => {
      if (e.data === "catalog-updated") {
        // Force refresh every cache so all subscribers re-render.
        refreshCatalog(true).catch(() => {});
        refreshCategories(true).catch(() => {});
        refreshSubcategories(true).catch(() => {});
      }
    };
  } catch { bc = null; }
}
export const broadcastCatalogUpdate = () => {
  try { bc?.postMessage("catalog-updated"); } catch { /* ignore */ }
  // Fallback for browsers without BroadcastChannel
  try { localStorage.setItem("hamasat-catalog-ping", String(Date.now())); } catch { /* ignore */ }
};
const broadcastUpdate = broadcastCatalogUpdate;
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === "hamasat-catalog-ping") {
      refreshCatalog(true).catch(() => {});
      refreshCategories(true).catch(() => {});
      refreshSubcategories(true).catch(() => {});
    }
  });
}

const apiToProduct = (p: ApiProduct): Product => {
  const rawImage = p.image || (p.gallery?.[0] ?? "");
  return {
    id: p.id,
    slug: p.slug,
    category: (p.category as CategoryKey) || "iptv",
    subcategory: p.subcategory ?? null,
    name: p.name,
    shortDesc: p.shortDesc,
    description: p.description,
    price: Number(p.price) || 0,
    oldPrice: p.oldPrice ?? undefined,
    // Resolve to bundled hashed asset when the DB value is a known
    // default filename; admin-uploaded URLs pass through unchanged.
    image: resolveProductImage(rawImage, p.slug),
    gallery: resolveProductGallery(p.gallery || [], p.slug),
    badge: (p.badge as Product["badge"]) || undefined,
    inStock: !!p.inStock,
    rating: Number(p.rating) || 4.5,
    specs: (p.specs || []).map((s) => ({ key: s.key, value: s.value })),
  };
};

// Build the seed payload from the bundled products list. We store a stable
// filename (e.g. "iptv-avatar-pro.jpg") in the DB rather than the Vite-hashed
// build URL, so the frontend can re-resolve it to the bundled asset on every
// build via `resolveProductImage`.
const toStableFilename = (src: string): string => {
  if (!src) return "";
  // Already a stable filename (no slashes, no scheme).
  if (!/[\/]/.test(src) && !/^https?:/i.test(src)) return src.toLowerCase();
  // Real uploaded URL — keep as-is.
  if (/^https?:\/\//i.test(src) && /\/uploads?\//i.test(src)) return src;
  // Vite-imported asset URL like "/assets/iptv-avatar-pro-Bx7k2.jpg" —
  // strip the hash suffix to get back the original filename.
  const last = src.split("?")[0].split("#")[0].split("/").pop() || "";
  // Remove Vite hash: "name-HASH.ext" -> "name.ext"  (only when hash present)
  const m = last.match(/^(.+)-[A-Za-z0-9_-]{6,}\.([a-z0-9]+)$/i);
  return (m ? `${m[1]}.${m[2]}` : last).toLowerCase();
};
const buildSeedPayload = () => seedProducts.map((p, i) => {
  return {
    slug: p.slug,
    category: p.category,
    name: p.name,
    shortDesc: p.shortDesc,
    description: p.description,
    price: p.price,
    oldPrice: p.oldPrice ?? null,
    inStock: p.inStock,
    badge: p.badge ?? null,
    rating: p.rating,
    sortOrder: i,
    isPublished: true,
    image: toStableFilename(p.image as unknown as string),
    gallery: (p.gallery || []).map((g) => toStableFilename(g as unknown as string)),
    specs: p.specs,
  };
});

let autoSeeded = false;
const autoSeedIfEmpty = async () => {
  if (autoSeeded) return;
  autoSeeded = true; // attempt once per session
  try {
    await api.seedProducts(buildSeedPayload());
  } catch {
    autoSeeded = false; // allow retry next time
  }
};

export const refreshCatalog = async (force = false): Promise<Product[]> => {
  const now = Date.now();
  if (!force && inFlight) return inFlight;
  if (!force && cache.length > seedProducts.length / 2 && now - lastFetch < TTL_MS) return cache;

  inFlight = (async () => {
    try {
      const r = await api.listProducts({ limit: 500 });
      if (r?.products?.length) {
        cache = r.products.map(apiToProduct);
      } else {
        // DB is empty — bootstrap the default products, then re-fetch.
        await autoSeedIfEmpty();
        const r2 = await api.listProducts({ limit: 500 });
        if (r2?.products?.length) cache = r2.products.map(apiToProduct);
      }
      lastFetch = now;
      notify();
      return cache;
    } catch {
      // API unreachable — keep current cache (seeds on first load).
      return cache;
    } finally {
      inFlight = null;
    }
  })();
  return inFlight;
};

// Kick off an initial fetch
if (typeof window !== "undefined") {
  refreshCatalog().catch(() => {});
}

export const getAllProducts = (): Product[] => cache;
export const getProductBySlug = (slug: string): Product | undefined =>
  cache.find((p) => p.slug === slug);
export const getProductById = (id: string): Product | undefined =>
  cache.find((p) => p.id === id);

// ------------------------- Admin mutations -------------------------
const productToApi = (p: Product) => ({
  slug: p.slug,
  category: p.category,
  subcategory: p.subcategory ?? null,
  name: p.name,
  shortDesc: p.shortDesc,
  description: p.description,
  price: p.price,
  oldPrice: p.oldPrice,
  inStock: p.inStock,
  badge: p.badge ?? null,
  rating: p.rating,
  isPublished: true,
  image: p.image,
  gallery: p.gallery || [],
  specs: p.specs,
});

const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

export const upsertProduct = async (product: Product): Promise<Product> => {
  // If id looks like a server UUID and the product already exists in cache, update.
  // Otherwise create.
  const existing = cache.find((p) => p.id === product.id);
  let saved: ApiProduct;
  if (existing && isUuid(product.id)) {
    const r = await api.updateProduct(product.id, productToApi(product));
    saved = r.product;
  } else {
    const r = await api.createProduct(productToApi(product));
    saved = r.product;
  }
  await Promise.all([
    refreshCatalog(true),
    refreshCategories(true).catch(() => undefined),
    refreshSubcategories(true).catch(() => undefined),
  ]);
  broadcastUpdate();
  return apiToProduct(saved);
};

export const deleteProduct = async (id: string): Promise<void> => {
  await api.deleteProduct(id);
  await refreshCatalog(true);
  broadcastUpdate();
};

export const duplicateProduct = async (id: string): Promise<Product | null> => {
  const src = getProductById(id);
  if (!src) return null;
  const copy: Product = {
    ...src,
    id: "new",
    slug: `${src.slug}-copy-${Math.random().toString(36).slice(2, 5)}`,
    name: { ...src.name, fr: src.name.fr + " (copie)" },
  };
  return upsertProduct(copy);
};

export const newBlankProduct = (): Product => ({
  id: "new",
  slug: `nouveau-produit-${Math.random().toString(36).slice(2, 6)}`,
  name: { fr: "Nouveau produit", ar: "منتج جديد", en: "New product" },
  shortDesc: { fr: "", ar: "", en: "" },
  description: { fr: "", ar: "", en: "" },
  category: "iptv",
  price: 0,
  image: "",
  gallery: [],
  inStock: true,
  rating: 4.5,
  specs: [],
});

export type { Product, CategoryKey, Localized };
