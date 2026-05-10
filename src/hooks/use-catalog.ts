import { useEffect, useState } from "react";
import { getAllProducts, refreshCatalog, subscribeCatalog } from "@/lib/catalog";
import type { Product } from "@/data/products";

export const useCatalog = (): Product[] => {
  const [list, setList] = useState<Product[]>(() => getAllProducts());
  useEffect(() => {
    const update = () => setList([...getAllProducts()]);
    update();
    const unsub = subscribeCatalog(update);
    // Trigger a fresh fetch on mount + when the tab becomes visible again,
    // so admin edits made in another tab show up instantly.
    refreshCatalog(true).then(update).catch(() => {});
    const onVis = () => {
      if (document.visibilityState === "visible") {
        refreshCatalog(true).then(update).catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", onVis);
    return () => {
      unsub();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", onVis);
    };
  }, []);
  return list;
};
