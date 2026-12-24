"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, User } from "@/lib/api";
import { useStore } from "@/components/store";
import { ProductArt } from "@/components/product-art";

export default function Login() {
  const { signIn } = useStore();
  const router = useRouter();
  const [register, setRegister] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    try {
      const body = Object.fromEntries(new FormData(e.currentTarget));
      const res = await api<{ token: string; user: User }>(register ? "/auth/register" : "/auth/login", { method: "POST", body });
      signIn(res.token, res.user);
      const next = new URLSearchParams(window.location.search).get("next");
      // Only follow in-app paths, never another site.
      router.push(next && /^\/[a-z]/.test(next) ? next : "/");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div className="mx-auto grid max-w-3xl overflow-hidden rounded-[2rem] border border-line bg-white md:grid-cols-2">
      <aside className="hidden flex-col justify-between gap-6 bg-ink p-8 text-white md:flex">
        <p className="font-display text-3xl font-extrabold leading-tight">Your cart, orders and delivery updates in one place.</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="overflow-hidden rounded-2xl"><ProductArt name="watch" category="Electronics" /></div>
          <div className="overflow-hidden rounded-2xl"><ProductArt name="shoe" category="Footwear" /></div>
        </div>
      </aside>
      <form onSubmit={submit} className="space-y-4 p-8">
      <h1 className="text-3xl font-extrabold">{register ? "Create account" : "Sign in"}</h1>
      {register && <label className="block text-sm">Name<input className="input mt-1" name="name" autoComplete="name" required /></label>}
      <label className="block text-sm">Email<input className="input mt-1" name="email" type="email" autoComplete="email" required /></label>
      <label className="block text-sm">Password
        <input className="input mt-1" name="password" type="password" required minLength={register ? 8 : undefined} maxLength={72}
          autoComplete={register ? "new-password" : "current-password"} />
      </label>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button className="btn w-full">{register ? "Create account" : "Sign in"}</button>
      <button type="button" className="w-full text-sm link" onClick={() => { setRegister(!register); setError(""); }}>
        {register ? "I already have an account" : "Create a new account"}
      </button>
      </form>
    </div>
  );
}
