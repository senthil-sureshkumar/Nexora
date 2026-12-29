import Link from "next/link";

export default function NotFound() {
  return (
    <div className="panel mx-auto max-w-md py-12 text-center">
      <h1 className="text-2xl font-extrabold">Page not found</h1>
      <p className="mt-1 text-muted">The address may be wrong, or the page has moved.</p>
      <Link href="/" className="btn mt-5">Go to the shop</Link>
    </div>
  );
}
