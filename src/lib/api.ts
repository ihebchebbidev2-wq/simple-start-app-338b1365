/**
 * Central API client for the HamaElectroSat backoffice.
 * Talks to https://luccibyey.com.tn/hama/api/ (PHP backend on shared hosting).
 *
 * Override at runtime with `localStorage.setItem('hama_api_base', '...')`
 * — useful for local dev or staging.
 */
const DEFAULT_BASE = "https://draminesaid.com/directadmin/hama/api";

export const getApiBase = (): string => {
  if (typeof window === "undefined") return DEFAULT_BASE;
  return localStorage.getItem("hama_api_base") || DEFAULT_BASE;
};

const TOKEN_KEY = "hama_admin_token";
export const getAdminToken = () =>
  typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY);
export const setAdminToken = (t: string | null) => {
  if (typeof window === "undefined") return;
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
};

export interface ApiError extends Error { status: number; payload?: unknown; }
const makeError = (msg: string, status: number, payload?: unknown): ApiError => {
  const e = new Error(msg) as ApiError;
  e.status = status;
  e.payload = payload;
  return e;
};

type FetchOpts = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  auth?: boolean;          // attach admin token
  signal?: AbortSignal;
  timeoutMs?: number;      // default 15000
};

export async function apiCall<T = unknown>(path: string, opts: FetchOpts = {}): Promise<T> {
  const { method = "GET", body, query, auth = false, signal, timeoutMs = 15000 } = opts;
  const url = new URL(`${getApiBase()}/${path.replace(/^\//, "")}`);
  if (query) {
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    });
  }
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = getAdminToken();
    if (token) headers["X-Auth-Token"] = token;
  }

  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  if (signal) signal.addEventListener("abort", () => ctl.abort(), { once: true });

  let res: Response;
  try {
    res = await fetch(url.toString(), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: ctl.signal,
    });
  } catch (e) {
    clearTimeout(t);
    throw makeError(`Network error: ${(e as Error).message}`, 0);
  }
  clearTimeout(t);

  let data: unknown = null;
  const text = await res.text();
  if (text) {
    try { data = JSON.parse(text); } catch { /* not JSON — likely an HTML error page */ }
  }
  if (!res.ok) {
    const msg = (data as { error?: string })?.error || `HTTP ${res.status}`;
    throw makeError(msg, res.status, data);
  }
  return data as T;
}

// ---------- Domain types matching the PHP responses ----------
export type Lang = { fr: string; ar: string; en: string };

export interface ApiCategory {
  id: string;
  name: Lang;
  tagline: Lang;
  description: Lang;
  image: string;
  imagePath?: string | null;
  sortOrder: number;
  isDigital?: boolean;
  createdAt?: string | null;
}

export interface ApiProductImage {
  id?: string; url: string; storage_path?: string | null;
  alt_text?: string | null; position?: number;
}
export interface ApiProductSpec {
  id?: string; position?: number;
  key: Lang; value: Lang;
}
export interface ApiProduct {
  id: string;
  slug: string;
  category: string;
  subcategory?: string | null;
  name: Lang;
  shortDesc: Lang;
  description: Lang;
  price: number;
  oldPrice: number | null;
  inStock: boolean;
  stockQty: number | null;
  badge: "new" | "bestseller" | "promo" | null;
  rating: number;
  sortOrder: number;
  isPublished: boolean;
  image: string;
  gallery: string[];
  images: ApiProductImage[];
  specs: ApiProductSpec[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiSubcategory {
  id: string;
  categoryId: string;
  slug: string;
  name: Lang;
  sortOrder: number;
  createdAt?: string | null;
}

export interface ApiOrderItem {
  id?: string; productId?: string | null;
  productName: string; productImage?: string | null;
  unitPrice: number; quantity: number; lineTotal?: number;
}
// Online payment — kept as a no-op type for backward compat.
export type ApiFlouci = null;
export interface ApiOrder {
  id: string;
  orderNumber: string;
  customer: { fullName: string; email: string; phone: string };
  shipping: { address: string; city: string; governorate: string; postal: string; notes?: string | null };
  payment: "cod" | "online";
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  subtotal: number; shippingCost: number; total: number;
  items: ApiOrderItem[];
  flouci?: null;
  paymentProof?: string | null;
  createdAt: string; updatedAt: string;
}

// ---------- Convenience wrappers ----------
export const api = {
  // Auth
  login: (password: string) =>
    apiCall<{ success: boolean; token: string; role: string }>(
      "auth.php?action=login", { method: "POST", body: { password } }),
  verify: () =>
    apiCall<{ success: boolean; role: string | null }>("auth.php?action=verify", { auth: true }),

  // Products
  listProducts: (q?: { category?: string; search?: string; limit?: number; offset?: number }) =>
    apiCall<{ success: boolean; products: ApiProduct[]; count: number }>("products.php", { query: q, auth: true }),
  getProduct: (slug: string) =>
    apiCall<{ success: boolean; product: ApiProduct }>("products.php", { query: { slug } }),
  createProduct: (p: Partial<ApiProduct>) =>
    apiCall<{ success: boolean; product: ApiProduct }>("products.php", { method: "POST", body: p, auth: true }),
  updateProduct: (id: string, p: Partial<ApiProduct>) =>
    apiCall<{ success: boolean; product: ApiProduct }>("products.php", { method: "PUT", body: p, query: { id }, auth: true }),
  deleteProduct: (id: string) =>
    apiCall<{ success: boolean }>("products.php", { method: "DELETE", query: { id }, auth: true }),

  // Categories
  listCategories: () =>
    apiCall<{ success: boolean; categories: ApiCategory[] }>("categories.php"),
  createCategory: (c: Partial<ApiCategory> & { id: string }) =>
    apiCall<{ success: boolean; category: ApiCategory }>(
      "categories.php", { method: "POST", body: c, auth: true }),
  updateCategory: (id: string, c: Partial<ApiCategory>) =>
    apiCall<{ success: boolean; category: ApiCategory }>(
      "categories.php", { method: "PUT", body: c, query: { id }, auth: true }),
  resetCategoryImage: (id: string) =>
    apiCall<{ success: boolean; category: ApiCategory }>(
      "categories.php", { method: "PUT", body: { resetImage: true }, query: { id }, auth: true }),
  deleteCategory: (id: string) =>
    apiCall<{ success: boolean }>(
      "categories.php", { method: "DELETE", query: { id }, auth: true }),

  // Orders
  listOrders: (q?: { status?: string; search?: string; from?: string; to?: string; limit?: number; offset?: number }) =>
    apiCall<{ success: boolean; orders: ApiOrder[]; count: number }>("orders.php", { query: q, auth: true }),
  createOrder: (o: Record<string, unknown>) =>
    apiCall<{ success: boolean; order: ApiOrder }>("orders.php", { method: "POST", body: o }),
  updateOrder: (id: string, o: Record<string, unknown>) =>
    apiCall<{ success: boolean; order: ApiOrder }>("orders.php", { method: "PUT", body: o, query: { id }, auth: true }),
  deleteOrder: (id: string) =>
    apiCall<{ success: boolean }>("orders.php", { method: "DELETE", query: { id }, auth: true }),

  // Contact
  submitContact: (m: { fullName: string; email: string; phone?: string; message: string }) =>
    apiCall<{ success: boolean }>("contact.php", { method: "POST", body: m }),

  // Upload (base64 data URL)
  uploadImage: (dataUrl: string) =>
    apiCall<{ success: boolean; files: Array<{ url: string; storage_path: string; filename: string }> }>(
      "upload.php", { method: "POST", body: { data: dataUrl }, auth: true }),

  // Public upload for payment-proof screenshots (no admin auth required).
  uploadPaymentProof: (dataUrl: string) =>
    apiCall<{ success: boolean; files: Array<{ url: string; storage_path: string; filename: string }>; url?: string }>(
      "upload.php?context=payment_proof", { method: "POST", body: { data: dataUrl } }),

  // Dashboard
  dashboard: () =>
    apiCall<{
      success: boolean;
      kpis: {
        totalOrders: number; pendingOrders: number; confirmedOrders: number;
        shippedOrders: number; deliveredOrders: number; revenueTnd: number;
        totalProducts: number; outOfStock: number; unreadMessages: number;
      };
      recentOrders: Array<{ id: string; order_number: string; customer_full_name: string; total: number; status: string; created_at: string }>;
      daily: Array<{ day: string; orders: number; revenue: number }>;
    }>("dashboard.php", { auth: true }),

  // Seed: bulk-import default products (idempotent — skips existing slugs)
  seedProducts: (products: Array<Record<string, unknown>>) =>
    apiCall<{ success: boolean; inserted: number; skipped: number; total: number }>(
      "seed.php", { method: "POST", body: { products }, auth: true }),

  // Online payment — create session
  paymentCreate: (orderId: string) =>
    apiCall<{ success: boolean; paymentUrl: string; paymentId?: string }>(
      "flouci.php?action=create", { method: "POST", body: { orderId } }),

  // Online payment — verify status
  paymentVerify: (paymentId: string, orderId?: string, source: "return" | "manual" = "return") =>
    apiCall<{ success: boolean; paymentStatus: string; orderId?: string }>(
      "flouci.php", { query: { action: "verify", payment_id: paymentId, order_id: orderId, source } }),

  // Subcategories
  listSubcategories: (categoryId?: string) =>
    apiCall<{ success: boolean; subcategories: ApiSubcategory[] }>(
      "subcategories.php", { query: { category_id: categoryId } }),
  createSubcategory: (s: Partial<ApiSubcategory> & { categoryId: string }) =>
    apiCall<{ success: boolean; subcategory: ApiSubcategory }>(
      "subcategories.php", { method: "POST", body: s, auth: true }),
  updateSubcategory: (id: string, s: Partial<ApiSubcategory>) =>
    apiCall<{ success: boolean; subcategory: ApiSubcategory }>(
      "subcategories.php", { method: "PUT", body: s, query: { id }, auth: true }),
  deleteSubcategory: (id: string) =>
    apiCall<{ success: boolean }>(
      "subcategories.php", { method: "DELETE", query: { id }, auth: true }),

  // Settings (key/value JSON store)
  getSetting: <T = unknown>(key: string) =>
    apiCall<{ success: boolean; setting: { key: string; value: T } }>(
      "settings.php", { query: { key } }),
  saveSetting: (key: string, value: unknown) =>
    apiCall<{ success: boolean }>(
      "settings.php", { method: "PUT", body: { value }, query: { key }, auth: true }),
};
