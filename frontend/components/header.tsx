"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "./store";

export function Header() {
  const { user, cart, signOut, can } = useStore();
  const path = usePathname();
  const router = useRouter();
  const count = cart.reduce((n, l) => n + l.quantity, 0);
  const item = (href: string, label: string) => (
    <Link href={href} aria-current={path === href ? "page" : undefined}
      className="whitespace-nowrap rounded-full px-4 py-2 font-medium hover:bg-paper aria-[current=page]:bg-ink aria-[current=page]:text-white">
      {label}
    </Link>
  );
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 px-4 py-3 text-sm">
        <Link href="/" className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight text-ink">
          <svg aria-hidden viewBox="0 0 32 32" className="size-8"><rect width="32" height="32" rx="10" fill="#2b2fd4" /><path d="M9 23V9l14 14V9" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Nexora
        </Link>
        <nav aria-label="Main" className={`${user ? "flex" : "hidden md:flex"} order-3 -mx-1 w-full gap-1 overflow-x-auto pt-2 md:order-none md:ml-6 md:w-auto md:pt-0`}>
          {item("/", "Shop")}
          {user && item("/orders", "My orders")}
          {user && item("/account", "Account")}
          {can("ORDERS_MANAGE") && item("/dashboard", "Dashboard")}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden items-center gap-2 lg:flex">
                <span aria-hidden className="grid size-9 place-items-center rounded-full bg-sun font-bold">{user.name.charAt(0).toUpperCase()}</span>
                <span className="leading-tight"><span className="block font-semibold">{user.name}</span><span className="block text-xs text-muted">{user.role.charAt(0) + user.role.slice(1).toLowerCase()}</span></span>
              </span>
              <button className="btn-light" onClick={() => { signOut(); router.push("/"); }}>Sign out</button>
            </>
          ) : <Link href="/login" className="btn-light">Sign in</Link>}
          <Link href="/cart" aria-label={`Cart, ${count} items`} className="relative grid size-11 place-items-center rounded-full bg-brand text-white">
            <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8h12l1 13H5zM9 8V6a3 3 0 0 1 6 0v2" /></svg>
            {count > 0 && <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-sun px-1 text-center text-xs font-bold text-ink">{count}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
