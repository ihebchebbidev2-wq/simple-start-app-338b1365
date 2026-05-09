import type { Order } from "@/lib/orders";

const KEY = "hama_my_orders_v1";

export type StoredOrder = Order & { savedAt: string };

export const listMyOrders = (): StoredOrder[] => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as StoredOrder[];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
};

export const saveMyOrder = (order: Order): void => {
  try {
    const list = listMyOrders().filter((o) => o.id !== order.id);
    const entry: StoredOrder = { ...order, savedAt: new Date().toISOString() };
    list.unshift(entry);
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    /* ignore quota / private mode */
  }
};

export const removeMyOrder = (id: string): void => {
  try {
    localStorage.setItem(KEY, JSON.stringify(listMyOrders().filter((o) => o.id !== id)));
  } catch { /* noop */ }
};

export const updateMyOrderProof = (id: string, paymentProof: string): void => {
  try {
    const list = listMyOrders().map((o) => (o.id === id ? { ...o, paymentProof } : o));
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch { /* noop */ }
};

export const clearMyOrders = (): void => {
  try { localStorage.removeItem(KEY); } catch { /* noop */ }
};