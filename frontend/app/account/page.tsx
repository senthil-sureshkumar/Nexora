"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { useStore } from "@/components/store";

export default function Account() {
  const { ready, user } = useStore();
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!ready) return <p>Loading…</p>;
  if (!user) return <p><Link href="/login?next=/account" className="link">Sign in</Link> to see your account.</p>;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const { currentPassword, newPassword, repeat } = Object.fromEntries(new FormData(form));
    setSaved(false);
    if (newPassword !== repeat) {
      setError("The two new passwords do not match");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await api("/auth/password", { method: "PUT", body: { currentPassword, newPassword } });
      form.reset();
      setSaved(true);
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  return (
    <div className="max-w-md space-y-4">
      <h1 className="title !mb-0">My account</h1>
      <dl className="panel space-y-2 text-sm">
        <div><dt className="text-muted">Name</dt><dd className="font-semibold">{user.name}</dd></div>
        <div><dt className="text-muted">Email</dt><dd className="font-semibold">{user.email}</dd></div>
      </dl>
      <form onSubmit={submit} className="panel space-y-3">
        <h2 className="text-lg font-bold">Change password</h2>
        <label className="block text-sm">Current password
          <input className="input mt-1" name="currentPassword" type="password" autoComplete="current-password" required />
        </label>
        <label className="block text-sm">New password (at least 8 characters)
          <input className="input mt-1" name="newPassword" type="password" autoComplete="new-password" minLength={8} maxLength={72} required />
        </label>
        <label className="block text-sm">Repeat new password
          <input className="input mt-1" name="repeat" type="password" autoComplete="new-password" minLength={8} maxLength={72} required />
        </label>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        {saved && <p role="status" className="text-sm font-semibold text-ok">Password changed</p>}
        <button className="btn w-full" disabled={busy}>{busy ? "Changing…" : "Change password"}</button>
      </form>
    </div>
  );
}
