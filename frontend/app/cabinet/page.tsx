"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import Header from "@/components/Header";
import { api, getToken, logout, refreshSession } from "@/lib/api";

const STATUSES = {
  PLANNED: "Заплановано",
  PLAYING: "Граю",
  COMPLETED: "Пройдено",
  ABANDONED: "Закинуто",
} as const;

type Status = keyof typeof STATUSES;

type LibraryRecord = {
  id: string;
  gameId: string;
  status: Status;
  game?: { title: string; description: string | null };
};

export default function CabinetPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [records, setRecords] = useState<LibraryRecord[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setRecords(await api<LibraryRecord[]>("/library?limit=100"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Помилка");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // no token yet (e.g. right after Google sign-in): try the refresh cookie
      if (!getToken() && !(await refreshSession())) {
        router.replace("/auth/login");
        return;
      }
      try {
        const me = await api<{ email: string }>("/user/me");
        if (cancelled) return;
        setEmail(me.email);
        await load();
      } catch {
        if (!cancelled) router.replace("/auth/login");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router, load]);

  async function act(fn: () => Promise<unknown>) {
    setError("");
    try {
      await fn();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Помилка");
    }
  }

  async function onLogout() {
    await logout();
    router.replace("/auth/login");
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <p className="mb-6 flex items-center justify-between text-sm text-muted-foreground">
          <span>{email}</span>
          <button onClick={onLogout} className="text-primary hover:underline">
            Вийти
          </button>
        </p>

        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Мої ігри</h1>
          <Link
            href="/games"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Додати ігри
          </Link>
        </div>

        <p className="min-h-5 text-sm text-red-600" role="alert">
          {error}
        </p>

        {records === null ? (
          <p className="text-sm text-muted-foreground">Завантаження…</p>
        ) : records.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            У бібліотеці поки немає ігор.
          </p>
        ) : (
          <ul className="space-y-3">
            {records.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between gap-4 rounded-lg border p-4"
              >
                <div>
                  <h2 className="font-semibold">{r.game?.title ?? r.gameId}</h2>
                  <p className="text-sm text-muted-foreground">
                    {r.game?.description}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <select
                    value={r.status}
                    onChange={(e) =>
                      act(() =>
                        api("/library", {
                          method: "PATCH",
                          body: JSON.stringify({
                            id: r.id,
                            gameId: r.gameId,
                            status: e.target.value,
                          }),
                        }),
                      )
                    }
                    className="h-9 rounded-md border bg-background px-2 text-sm"
                  >
                    {Object.entries(STATUSES).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() =>
                      act(() => api(`/library/${r.id}`, { method: "DELETE" }))
                    }
                    className="h-9 rounded-md border px-3 text-sm text-red-600 hover:bg-accent"
                  >
                    Видалити
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
