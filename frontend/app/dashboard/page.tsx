"use client";
import { useStore } from "@/components/store";
import { useState } from "react";
import { Overview } from "./overview";
import { Orders } from "./orders";
import { Products } from "./products";
import { Team } from "./team";

const tabs = [
  { name: "Overview", needs: "ORDERS_MANAGE", view: Overview },
  { name: "Orders", needs: "ORDERS_MANAGE", view: Orders },
  { name: "Products", needs: "STOCK_MANAGE", view: Products },
  { name: "People and roles", needs: "USERS_MANAGE", view: Team },
] as const;

export default function Dashboard() {
  const { ready, user, can } = useStore();
  const [tab, setTab] = useState<string>("Overview");

  if (!ready) return <p>Loading…</p>;
  const allowed = tabs.filter((t) => can(t.needs));
  if (!user || allowed.length === 0) return <p>The dashboard is for staff and administrators.</p>;
  const View = (allowed.find((t) => t.name === tab) ?? allowed[0]).view;

  return (
    <div className="grid items-start gap-6 md:grid-cols-[13rem_1fr]">
      <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto md:flex-col">
        {allowed.map((t) => (
          <button key={t.name} onClick={() => setTab(t.name)} aria-current={tab === t.name ? "page" : undefined}
            className="whitespace-nowrap rounded-xl px-4 py-2 text-left font-semibold hover:bg-white aria-[current=page]:bg-ink aria-[current=page]:text-white">
            {t.name}
          </button>
        ))}
      </nav>
      <div className="min-w-0"><View /></div>
    </div>
  );
}
