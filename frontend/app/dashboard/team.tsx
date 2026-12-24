import { api, Role, User } from "@/lib/api";
import { useStore } from "@/components/store";
import { useLoad } from "./use-load";

const roles: { value: Role; label: string; can: string }[] = [
  { value: "CUSTOMER", label: "Customer", can: "Shops, pays and tracks their own orders." },
  { value: "STAFF", label: "Staff", can: "Also fulfils all orders and updates stock." },
  { value: "ADMIN", label: "Admin", can: "Also edits products and assigns roles." },
];

export function Team() {
  const { user: me } = useStore();
  const { data, error, run } = useLoad<User[]>("/admin/users");

  return (
    <>
      <h1 className="title">People and roles</h1>
      <dl className="panel mb-4 space-y-1 text-sm">
        {roles.map((r) => <div key={r.value} className="flex gap-3"><dt className="w-20 font-bold">{r.label}</dt><dd>{r.can}</dd></div>)}
      </dl>
      {error && <p role="alert" className="mb-3 text-danger">{error}</p>}
      {!data && !error && <p>Loading…</p>}
      <ul className="space-y-2">
        {data?.map((u) => (
          <li key={u.id} className="panel flex flex-wrap items-center gap-3 !p-3 text-sm">
            <span className="mr-auto"><span className="block font-bold">{u.name}{u.id === me?.id && " (you)"}</span><span className="text-muted">{u.email}</span></span>
            <select aria-label={`Role of ${u.email}`} className="input !w-36" value={u.role} disabled={u.id === me?.id}
              onChange={(e) => {
                const role = e.target.value as Role;
                if (confirm(`Make ${u.email} ${role.toLowerCase()}?`)) run(() => api(`/admin/users/${u.id}/role`, { method: "PATCH", body: { role } }));
              }}>
              {roles.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </li>
        ))}
      </ul>
    </>
  );
}
