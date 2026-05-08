import { useEffect, useState } from "react";
import { api, type ApiSubcategory } from "@/lib/api";

let cache: ApiSubcategory[] = [];
let lastFetch = 0;
const TTL_MS = 30_000;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

export const refreshSubcategories = async (force = false): Promise<ApiSubcategory[]> => {
  const now = Date.now();
  if (!force && now - lastFetch < TTL_MS && cache.length) return cache;
  try {
    const r = await api.listSubcategories();
    if (r?.subcategories) {
      cache = r.subcategories;
      lastFetch = now;
      notify();
    }
  } catch { /* keep cache */ }
  return cache;
};

if (typeof window !== "undefined") refreshSubcategories().catch(() => {});

export const useSubcategories = (categoryId?: string): ApiSubcategory[] => {
  const [list, setList] = useState<ApiSubcategory[]>(() => cache);
  useEffect(() => {
    const update = () => setList([...cache]);
    listeners.add(update);
    refreshSubcategories().then(update).catch(() => {});
    return () => { listeners.delete(update); };
  }, []);
  return categoryId ? list.filter((s) => s.categoryId === categoryId) : list;
};
