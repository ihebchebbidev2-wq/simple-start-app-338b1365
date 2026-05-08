import { useEffect, useState } from "react";
import { api, type ApiCategory, type Lang } from "@/lib/api";
import iptvDefault from "@/assets/iptv-strong8k.jpg";
import androidDefault from "@/assets/box-xiaomi-s3.jpg";
import beinDefault from "@/assets/bein-12m.jpg";

const ensureLang = (v?: Partial<Lang> | null): Lang => ({
  fr: v?.fr ?? "", ar: v?.ar ?? "", en: v?.en ?? "",
});
const hasLang = (v?: Lang | null) => !!(v && (v.fr || v.ar || v.en));

const DEFAULTS: Record<string, ApiCategory> = {
  iptv: {
    id: "iptv",
    name: { fr: "Abonnements IPTV", ar: "اشتراكات IPTV", en: "IPTV Subscriptions" },
    tagline: { fr: "Abonnements 12 mois", ar: "اشتراكات 12 شهرًا", en: "12-month subscriptions" },
    description: { fr: "", ar: "", en: "" },
    image: iptvDefault, sortOrder: 1, isDigital: true,
  },
  bein: {
    id: "bein",
    name: { fr: "Pack beIN Sports", ar: "باقة beIN Sports", en: "beIN Sports Packs" },
    tagline: { fr: "Premium & VIP", ar: "بريميوم وVIP", en: "Premium & VIP packs" },
    description: { fr: "", ar: "", en: "" },
    image: beinDefault, sortOrder: 2, isDigital: true,
  },
  android: {
    id: "android",
    name: { fr: "Box Android TV", ar: "بوكس أندرويد TV", en: "Android TV Boxes" },
    tagline: { fr: "Boîtiers 4K Ultra HD", ar: "أجهزة 4K Ultra HD", en: "4K Ultra HD boxes" },
    description: { fr: "", ar: "", en: "" },
    image: androidDefault, sortOrder: 3, isDigital: false,
  },
};

const FALLBACK: ApiCategory[] = [DEFAULTS.iptv, DEFAULTS.android, DEFAULTS.bein];

let cache: ApiCategory[] = FALLBACK;
let lastFetch = 0;
const TTL_MS = 30_000;
const listeners = new Set<() => void>();

const merge = (c: ApiCategory): ApiCategory => {
  const def = DEFAULTS[c.id];
  return {
    ...c,
    name: hasLang(c.name) ? ensureLang(c.name) : ensureLang(def?.name),
    tagline: hasLang(c.tagline) ? ensureLang(c.tagline) : ensureLang(def?.tagline),
    description: ensureLang(c.description),
    image: c.image || def?.image || "",
    isDigital: typeof c.isDigital === "boolean" ? c.isDigital : (def?.isDigital ?? false),
  };
};

export const refreshCategories = async (force = false): Promise<ApiCategory[]> => {
  const now = Date.now();
  if (!force && now - lastFetch < TTL_MS) return cache;
  try {
    const r = await api.listCategories();
    if (r?.categories?.length) {
      cache = r.categories.map(merge);
      lastFetch = now;
      listeners.forEach((l) => l());
    }
  } catch { /* keep fallback */ }
  return cache;
};

if (typeof window !== "undefined") refreshCategories().catch(() => {});

export const useCategories = (): ApiCategory[] => {
  const [list, setList] = useState<ApiCategory[]>(() => cache);
  useEffect(() => {
    const update = () => setList([...cache]);
    listeners.add(update);
    refreshCategories().then(update).catch(() => {});
    return () => { listeners.delete(update); };
  }, []);
  return list;
};

export const useCategory = (id?: string): ApiCategory | undefined => {
  const list = useCategories();
  return id ? list.find((c) => c.id === id) : undefined;
};

/** Synchronous lookup — returns true when the given category id is flagged digital. */
export const isDigitalCategory = (id?: string | null): boolean => {
  if (!id) return false;
  const c = cache.find((x) => x.id === id);
  return !!c?.isDigital;
};
