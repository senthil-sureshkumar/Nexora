export type Product = {
  id: number; slug: string; name: string; description: string; category: string;
  price: number; stock: number; imageUrl: string | null; active: boolean;
};
export type ProductPage = { items: Product[]; page: number; totalPages: number; total: number };
export type Role = "CUSTOMER" | "STAFF" | "ADMIN";
export type Permission = "ORDERS_MANAGE" | "STOCK_MANAGE" | "PRODUCTS_MANAGE" | "USERS_MANAGE";
export type User = { id: number; name: string; email: string; role: Role; permissions: Permission[] };
export type Order = {
  id: number; status: "PLACED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  paymentMethod: "COD" | "ONLINE"; paymentStatus: "DUE" | "PAID" | "REFUND_DUE"; razorpayOrderId: string | null;
  total: number; createdAt: string; customerEmail: string;
  address: { fullName: string; street: string; city: string; postalCode: string; phone: string };
  items: { productId: number; name: string; unitPrice: number; quantity: number }[];
};
export type PaymentConfig = { enabled: boolean; keyId: string };
export type Summary = { toShip: number; awaitingPayment: number; refundsDue: number; lowStock: number; collected: number };

export const money = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);

export const paymentLabel = (o: Order) =>
  o.paymentStatus === "PAID" ? "Paid"
    : o.paymentStatus === "REFUND_DUE" ? "Refund due"
    : o.status === "CANCELLED" ? "Not paid"
    : o.paymentMethod === "COD" ? "Pay on delivery" : "Awaiting payment";

export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = typeof window === "undefined" ? null : localStorage.getItem("nexora.token");
  const res = await fetch(`/api${path}`, {
    method: options.method ?? "GET",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (res.status === 401 && token) {
    // Expired or invalid session: drop it and let the app show the signed-out state.
    localStorage.removeItem("nexora.token");
    window.dispatchEvent(new Event("nexora:signout"));
    // The server rejects a dead token even on public pages, so reads are retried without it.
    if (!options.method) return api<T>(path, options);
  }
  if (!res.ok) {
    const problem = await res.json().catch(() => null);
    throw new Error(problem?.detail
      ?? (res.status === 401 ? "Please sign in again"
        : res.status === 403 ? "Your role does not allow this"
        : "The store did not respond. Check that the backend is running."));
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}
