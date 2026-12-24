import { api, Order, PaymentConfig, User } from "./api";

declare global {
  interface Window { Razorpay?: new (options: Record<string, unknown>) => { open: () => void } }
}

function loadCheckout() {
  return new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => { script.remove(); reject(new Error("Could not load Razorpay. Check your connection and try again.")); };
    document.body.appendChild(script);
  });
}

/** Opens Razorpay Checkout. Resolves true once the server has verified the payment, false if the window is closed. */
export async function payOnline(order: Order, user: User): Promise<boolean> {
  const config = await api<PaymentConfig>("/payments/config");
  if (!config.enabled) throw new Error("Online payment is not set up.");
  await loadCheckout();
  return new Promise((resolve, reject) => {
    new window.Razorpay!({
      key: config.keyId,
      order_id: order.razorpayOrderId,
      amount: Math.round(order.total * 100),
      currency: "INR",
      name: "Nexora",
      description: `Order #${order.id}`,
      prefill: { name: user.name, email: user.email, contact: order.address.phone },
      theme: { color: "#2b2fd4" },
      handler: (r: { razorpay_payment_id: string; razorpay_signature: string }) =>
        api(`/orders/${order.id}/payment/verify`, {
          method: "POST",
          body: { razorpayPaymentId: r.razorpay_payment_id, razorpaySignature: r.razorpay_signature },
        }).then(() => resolve(true), reject),
      modal: { ondismiss: () => resolve(false) },
    }).open();
  });
}
