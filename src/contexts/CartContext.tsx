import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { toast } from "sonner";
import i18n from "@/lib/i18n";
import { Product } from "@/data/products";
import { getProductById } from "@/lib/catalog";

export interface CartItem { productId: string; quantity: number; }
interface CartContextValue {
  items: CartItem[];
  add: (productId: string, quantity?: number) => void;
  remove: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
  count: number;
  subtotal: number;
  detailedItems: Array<CartItem & { product: Product }>;
  bump: number; // increments on every add — used to trigger UI animations
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "electrosmart_cart_v1";

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { return []; }
  });
  const [bump, setBump] = useState(0);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }, [items]);

  const add = (productId: string, quantity = 1) => {
    const product = getProductById(productId);
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) return prev.map((i) => i.productId === productId ? { ...i, quantity: i.quantity + quantity } : i);
      return [...prev, { productId, quantity }];
    });
    setBump((n) => n + 1);
    if (product) {
      const lang = (i18n.language || "fr") as "fr" | "ar" | "en";
      toast.success(i18n.t("cart.added"), {
        description: product.name[lang],
        duration: 2200,
      });
    }
  };
  const remove = (productId: string) => setItems((prev) => prev.filter((i) => i.productId !== productId));
  const setQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) return remove(productId);
    setItems((prev) => prev.map((i) => i.productId === productId ? { ...i, quantity } : i));
  };
  const clear = () => setItems([]);

  const detailedItems = items
    .map((i) => ({ ...i, product: getProductById(i.productId)! }))
    .filter((i) => i.product);
  const count = detailedItems.reduce((s, i) => s + i.quantity, 0);
  const subtotal = detailedItems.reduce((s, i) => s + i.quantity * i.product.price, 0);

  return (
    <CartContext.Provider value={{ items, add, remove, setQuantity, clear, count, subtotal, detailedItems, bump }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be inside CartProvider");
  return ctx;
};
