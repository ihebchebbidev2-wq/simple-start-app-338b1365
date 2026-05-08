import { useEffect, useState } from "react";
import { getAllProducts, refreshCatalog, subscribeCatalog } from "@/lib/catalog";
import type { Product } from "@/data/products";

export const useCatalog = (): Product[] => {
  const [list, setList] = useState<Product[]>(() => getAllProducts());
  useEffect(() => {
    const update = () => setList([...getAllProducts()]);
    update();
    const unsub = subscribeCatalog(update);
    // Trigger a fresh fetch on mount
    refreshCatalog().then(update).catch(() => {});
    return () => { unsub(); };
  }, []);
  return list;
};
