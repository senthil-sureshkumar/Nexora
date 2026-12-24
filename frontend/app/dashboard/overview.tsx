import { money, Summary } from "@/lib/api";
import { useLoad } from "./use-load";

export function Overview() {
  const { data, error } = useLoad<Summary>("/admin/summary");
  if (error) return <p role="alert" className="text-danger">{error}</p>;
  if (!data) return <p>Loading…</p>;
  const rows = [
    ["Orders to ship", data.toShip],
    ["Orders awaiting online payment", data.awaitingPayment],
    ["Refunds to make in Razorpay", data.refundsDue],
    ["Products with 5 or fewer left", data.lowStock],
  ] as const;
  return (
    <>
      <h1 className="title">Overview</h1>
      <div className="rounded-3xl bg-brand p-6 text-white">
        <p>Money collected</p>
        <p className="font-display text-4xl font-extrabold">{money(data.collected)}</p>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3">
        {rows.map(([label, value]) => (
          <div key={label} className="panel flex flex-col-reverse justify-end"><dt className="text-sm text-muted">{label}</dt><dd className={`font-display text-4xl font-extrabold ${value > 0 ? "text-brand" : "text-muted"}`}>{value}</dd></div>
        ))}
      </dl>
    </>
  );
}
