"use client";
import Link from "next/link";

export default function ErrorScreen({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="panel mx-auto max-w-md py-12 text-center">
      <h1 className="text-2xl font-extrabold">This page did not load</h1>
      <p className="mt-1 text-muted">Your cart is saved. Try loading the page again.</p>
      <div className="mt-5 flex justify-center gap-3">
        <button className="btn" onClick={reset}>Try again</button>
        <Link href="/" className="btn-light !min-h-11">Go to the shop</Link>
      </div>
    </div>
  );
}
