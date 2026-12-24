import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";

/** Loads one dashboard resource and reloads it after each change. */
export function useLoad<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => api<T>(path).then(setData).catch((e) => setError(e.message)), [path]);
  useEffect(() => { load(); }, [load]);

  async function run(action: () => Promise<unknown>) {
    setError("");
    try {
      await action();
      await load();
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
  }

  return { data, error, run };
}
