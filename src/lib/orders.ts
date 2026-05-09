import type { CartItem } from "@/contexts/CartContext";
import { api, type ApiOrder } from "@/lib/api";

export type ApiFlouci = null;

/** Order types kept compatible with the previous local shape so existing UI works. */
export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export interface OrderItemSnapshot extends CartItem {
  name: string;
  price: number;
  productImage?: string | null;
}

export interface Order {
  id: string;
  orderNumber?: string;
  createdAt: string;
  customer: { fullName: string; email: string; phone: string };
  shipping: { address: string; city: string; governorate: string; postal: string; notes?: string };
  payment: "cod" | "online";
  items: OrderItemSnapshot[];
  subtotal: number;
  shippingCost: number;
  total: number;
  status: OrderStatus;
  flouci?: null;
  paymentProof?: string | null;
}

const apiToOrder = (o: ApiOrder): Order => ({
  id: o.id,
  orderNumber: o.orderNumber,
  createdAt: o.createdAt,
  customer: o.customer,
  shipping: { ...o.shipping, notes: o.shipping.notes ?? undefined },
  payment: o.payment as "cod" | "online",
  items: o.items.map((it) => ({
    productId: it.productId || "",
    quantity: it.quantity,
    name: it.productName,
    price: it.unitPrice,
    productImage: it.productImage,
  })),
  subtotal: o.subtotal,
  shippingCost: o.shippingCost,
  total: o.total,
  status: o.status,
  flouci: o.flouci ?? null,
  paymentProof: o.paymentProof ?? null,
});

export const loadOrders = async (filters?: { status?: string; search?: string; from?: string; to?: string }): Promise<Order[]> => {
  try {
    const r = await api.listOrders({ ...filters, limit: 500 });
    return (r.orders || []).map(apiToOrder);
  } catch {
    return [];
  }
};

export const updateOrderStatus = async (id: string, status: OrderStatus): Promise<void> => {
  await api.updateOrder(id, { status });
};

export const deleteOrder = async (id: string): Promise<void> => {
  await api.deleteOrder(id);
};

/** Submit a new order from the checkout page. Returns the saved order. */
export const placeOrder = async (data: {
  customer: { fullName: string; email: string; phone: string };
  shipping: { address: string; city: string; governorate: string; postal: string; notes?: string };
  payment: "cod" | "online";
  items: Array<{ productId: string; productName: string; productImage?: string | null; unitPrice: number; quantity: number }>;
  shippingCost: number;
  paymentProof?: string | null;
}): Promise<Order> => {
  const r = await api.createOrder(data);
  return apiToOrder(r.order);
};

export const generateOrderId = () =>
  "ES-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();