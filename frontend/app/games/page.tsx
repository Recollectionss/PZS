"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Header from "@/components/Header";
import { api, getToken, refreshSession } from "@/lib/api";

const STATUSES = {
  PLANNED: "Заплановано",
  PLAYING: "Граю",
  COMPLETED: "Пройдено",
  ABANDONED: "Закинуто",
} as const;

type Status = keyof typeof STATUSES;

type Game = {
  id: string;
  title: string;
  description: string | null;
  releaseDate: string | null;
};

export default function GamesPage() {
  const router = useRouter();
  const [games, setGames] = useState<Game[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");

  const [selected, setSelected] = useState<Game | null>(null);
  const [status, setStatus] = useState<Status>("PLANNED");
  const [addError, setAddError] = useState("");
  const [saving, setSaving] = useState(false);

  const statusDialog = useRef<HTMLDialogElement>(null);
  const loginDialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    api<Game[]>("/game?limit=100")
      .then(setGames)
      .catch((e) =>
        setLoadError(e instanceof Error ? e.message : "Не вдалося завантажити"),
      );
  }, []);

  async function onAdd(game: Game) {
    // no token (e.g. after Google sign-in): try the refresh cookie before asking to sign in
    if (!getToken() && !(await refreshSession())) {
      loginDialog.current?.showModal();
      return;
    }
    setSelected(game);
    setStatus("PLANNED");
    setAddError("");
    statusDialog.current?.showModal();
  }

  async function onConfirm() {
    if (!selected) return;
    setSaving(true);
    setAddError("");
    try {
      await api("/library", {
        method: "POST",
        body: JSON.stringify({ gameId: selected.id, status }),
      });
      router.push("/cabinet");
    } catch (e) {
      const err = e as Error & { status?: number };
      if (err.status === 401) {
        statusDialog.current?.close();
        loginDialog.current?.showModal();
      } else {
        setAddError(err.message);
      }
      setSaving(false);
    }
  }

  const visible = (games ?? []).filter((g) =>
    g.title.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const dialog =
    "m-auto w-80 rounded-xl border bg-background p-6 text-foreground backdrop:bg-black/50";
  const secondaryBtn = "h-9 rounded-md border px-4 text-sm hover:bg-accent";
  const primaryBtn =
    "inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Ігри</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Оберіть гру та додайте її до своєї бібліотеки.
            </p>
          </div>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Пошук ігор..."
            className="h-9 min-w-0 rounded-md border bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
          />
        </div>

        {loadError && (
          <p className="text-sm text-red-600" role="alert">
            {loadError}
          </p>
        )}
        {games === null && !loadError && (
          <p className="text-sm text-muted-foreground">Завантаження…</p>
        )}
        {games !== null && visible.length === 0 && (
          <p className="text-sm text-muted-foreground">Ігор не знайдено.</p>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((game) => (
            <article
              key={game.id}
              className="flex flex-col rounded-lg border p-5 transition-colors hover:bg-accent/50"
            >
              <h2 className="font-semibold">{game.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {game.description}
              </p>
              {game.releaseDate && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Дата релізу:{" "}
                  {new Date(game.releaseDate).toLocaleDateString("uk-UA")}
                </p>
              )}
              <button
                onClick={() => onAdd(game)}
                className={`${primaryBtn} mt-4 self-start`}
               
              >
                Додати в бібліотеку
              </button>
            </article>
          ))}
        </div>
      </section>

      <dialog ref={statusDialog} className={dialog}>
        <h3 className="font-semibold">{selected?.title}</h3>
        <label className="mt-4 block text-sm">
          Статус
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as Status)}
            className="mt-1 h-9 w-full rounded-md border bg-background px-2 text-sm"
          >
            {Object.entries(STATUSES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <p className="mt-3 min-h-5 text-sm text-red-600" role="alert">
          {addError}
        </p>
        <div className="mt-2 flex justify-end gap-2">
          <button
            className={secondaryBtn}
            onClick={() => statusDialog.current?.close()}
          >
            Скасувати
          </button>
          <button className={primaryBtn} onClick={onConfirm} disabled={saving}>
            Додати
          </button>
        </div>
      </dialog>

      <dialog ref={loginDialog} className={dialog}>
        <h3 className="font-semibold">Потрібен вхід</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Щоб додати гру до бібліотеки, увійдіть в акаунт.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            className={secondaryBtn}
            onClick={() => loginDialog.current?.close()}
          >
            Скасувати
          </button>
          <Link href="/auth/login" className={primaryBtn}>
            Увійти
          </Link>
        </div>
      </dialog>
    </div>
  );
}
