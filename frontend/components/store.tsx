"use client";
import Link from "next/link";
import { createContext, useContext, useEffect, useState } from "react";
import { api, Permission, Product, User } from "@/lib/api";

export type CartLine = { id: number; slug: string; name: string; category: string; imageUrl: string | null; price: number; stock: number; quantity: number };

type Store = {
  ready: boolean;
  user: User | null;
  signIn: (token: string, user: User) => void;
  signOut: () => void;
  can: (permission: Permission) => boolean;
  cart: CartLine[];
  add: (product: Product, amount?: number) => void;
  notify: (message: string) => void;
  setQuantity: (id: number, quantity: number) => void;
  clear: () => void;
};

const Context = createContext<Store | null>(null);
export const useStore = () => useContext(Context)!;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [toast, setToast] = useState<{ text: string; cartLink?: boolean } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem("nexora.cart") ?? "[]"));
    } catch {
      localStorage.removeItem("nexora.cart");
    }
    const onSignOut = () => setUser(null);
    window.addEventListener("nexora:signout", onSignOut);
    const restore = localStorage.getItem("nexora.token") ? api<User>("/auth/me").then(setUser) : Promise.resolve();
    restore.catch(() => {}).finally(() => setReady(true));
    return () => window.removeEventListener("nexora:signout", onSignOut);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem("nexora.cart", JSON.stringify(cart));
  }, [cart, ready]);

  const value: Store = {
    ready,
    user,
    cart,
    can: (permission) => user?.permissions.includes(permission) ?? false,
    signIn: (token, next) => { localStorage.setItem("nexora.token", token); setUser(next); },
    signOut: () => { localStorage.removeItem("nexora.token"); setUser(null); },
    notify: (text) => setToast({ text }),
    add: (p, amount = 1) => {
      setCart((lines) => {
        const found = lines.find((l) => l.id === p.id);
        const quantity = Math.min((found?.quantity ?? 0) + amount, p.stock, 100);
        const line = { id: p.id, slug: p.slug, name: p.name, category: p.category, imageUrl: p.imageUrl, price: p.price, stock: p.stock, quantity };
        return found ? lines.map((l) => (l.id === p.id ? line : l)) : [...lines, line];
      });
      setToast({ text: `${p.name} added to your cart`, cartLink: true });
    },
    setQuantity: (id, quantity) =>
      setCart((lines) =>
        quantity < 1 ? lines.filter((l) => l.id !== id)
          : lines.map((l) => (l.id === id ? { ...l, quantity: Math.min(quantity, l.stock, 100) } : l))),
    clear: () => setCart([]),
  };

  return (
    <Context.Provider value={value}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4">
        {toast && (
          <p className="pointer-events-auto flex items-center gap-4 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white shadow-lg">
            {toast.text}
            {toast.cartLink && <Link href="/cart" className="font-bold text-sun" onClick={() => setToast(null)}>View cart</Link>}
          </p>
        )}
      </div>
    </Context.Provider>
  );
}
