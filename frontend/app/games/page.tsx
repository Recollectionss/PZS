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

const PAGE_SIZE = 20;

type GamesPage = { items: Game[]; total: number; page: number; limit: number };

type Filters = {
  releaseFrom: string;
  releaseTo: string;
  sortBy: string;
  order: string;
};

function buildParams(page: number, query: string, filters: Filters) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_SIZE),
    sortBy: filters.sortBy,
    order: filters.order,
  });
  if (query.trim()) params.set("search", query.trim());
  if (filters.releaseFrom) params.set("releaseFrom", filters.releaseFrom);
  if (filters.releaseTo) params.set("releaseTo", filters.releaseTo);
  return params;
}

type Game = {
  id: string;
  title: string;
  description: string | null;
  releaseDate: string | null;
};

export default function GamesPage() {
  const router = useRouter();
  const [games, setGames] = useState<Game[] | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>({
    releaseFrom: "",
    releaseTo: "",
    sortBy: "createdAt",
    order: "desc",
  });

  const [selected, setSelected] = useState<Game | null>(null);
  const [status, setStatus] = useState<Status>("PLANNED");
  const [addError, setAddError] = useState("");
  const [saving, setSaving] = useState(false);

  const [isAdmin, setIsAdmin] = useState(false);
  const [newGame, setNewGame] = useState({
    title: "",
    description: "",
    releaseDate: "",
  });
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  const createDialog = useRef<HTMLDialogElement>(null);
  const statusDialog = useRef<HTMLDialogElement>(null);
  const loginDialog = useRef<HTMLDialogElement>(null);

  // search and filters are applied by the API; debounce typing in the search box
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      api<GamesPage>(`/game?${buildParams(1, query, filters)}`)
        .then((data) => {
          if (cancelled) return;
          setGames(data.items);
          setTotal(data.total);
          setPage(1);
          setLoadError("");
        })
        .catch((e) => {
          if (!cancelled)
            setLoadError(
              e instanceof Error ? e.message : "Не вдалося завантажити",
            );
        });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, filters]);

  async function loadMore() {
    if (!games) return;
    setLoadingMore(true);
    try {
      const data = await api<GamesPage>(
        `/game?${buildParams(page + 1, query, filters)}`,
      );
      // skip games already shown (e.g. one just created by the admin)
      setGames((prev) => {
        const seen = new Set((prev ?? []).map((g) => g.id));
        return [...(prev ?? []), ...data.items.filter((g) => !seen.has(g.id))];
      });
      setTotal(data.total);
      setPage(page + 1);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Не вдалося завантажити");
    }
    setLoadingMore(false);
  }

  // the "create game" button is shown to admins only (the API enforces it too)
  useEffect(() => {
    (async () => {
      if (!getToken() && !(await refreshSession())) return;
      try {
        const me = await api<{ userType: string }>("/user/me");
        setIsAdmin(me.userType === "ADMIN");
      } catch {
        setIsAdmin(false);
      }
    })();
  }, []);

  function openCreate() {
    setNewGame({ title: "", description: "", releaseDate: "" });
    setCreateError("");
    createDialog.current?.showModal();
  }

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateError("");
    try {
      const created = await api<Game>("/game", {
        method: "POST",
        body: JSON.stringify({
          title: newGame.title.trim(),
          description: newGame.description.trim() || undefined,
          releaseDate: newGame.releaseDate || undefined,
        }),
      });
      setGames((prev) => [created, ...(prev ?? [])]);
      setTotal((t) => t + 1);
      createDialog.current?.close();
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "Помилка");
    }
    setCreating(false);
  }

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

  const visible = games ?? [];
  const hasFilters =
    query !== "" ||
    filters.releaseFrom !== "" ||
    filters.releaseTo !== "" ||
    filters.sortBy !== "createdAt" ||
    filters.order !== "desc";
  const field =
    "h-9 rounded-md border bg-background px-2 text-sm outline-none focus:ring-2 focus:ring-ring";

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

          <div className="flex gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Пошук ігор..."
              className="h-9 min-w-0 rounded-md border bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
            />
            {isAdmin && (
              <button onClick={openCreate} className={`${primaryBtn} shrink-0`}>
                Створити гру
              </button>
            )}
          </div>
        </div>

        <div className="mb-6 flex flex-wrap items-end gap-3 text-sm">
          <label className="flex flex-col gap-1 text-muted-foreground">
            Реліз від
            <input
              type="date"
              value={filters.releaseFrom}
              onChange={(e) =>
                setFilters({ ...filters, releaseFrom: e.target.value })
              }
              className={field}
            />
          </label>
          <label className="flex flex-col gap-1 text-muted-foreground">
            до
            <input
              type="date"
              value={filters.releaseTo}
              onChange={(e) =>
                setFilters({ ...filters, releaseTo: e.target.value })
              }
              className={field}
            />
          </label>
          <label className="flex flex-col gap-1 text-muted-foreground">
            Сортувати за
            <select
              value={filters.sortBy}
              onChange={(e) =>
                setFilters({ ...filters, sortBy: e.target.value })
              }
              className={field}
            >
              <option value="createdAt">Датою додавання</option>
              <option value="title">Назвою</option>
              <option value="releaseDate">Датою релізу</option>
            </select>
          </label>
          <select
            value={filters.order}
            onChange={(e) => setFilters({ ...filters, order: e.target.value })}
            className={field}
            aria-label="Порядок"
          >
            <option value="desc">За спаданням</option>
            <option value="asc">За зростанням</option>
          </select>
          {hasFilters && (
            <button
              className="h-9 text-primary hover:underline"
              onClick={() => {
                setQuery("");
                setFilters({
                  releaseFrom: "",
                  releaseTo: "",
                  sortBy: "createdAt",
                  order: "desc",
                });
              }}
            >
              Скинути
            </button>
          )}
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

        {games !== null && games.length > 0 && (
          <div className="mt-8 flex flex-col items-center gap-3">
            <p className="text-sm text-muted-foreground">
              Показано {games.length} з {total}
            </p>
            {games.length < total && (
              <button
                onClick={loadMore}
                disabled={loadingMore}
                className={secondaryBtn}
              >
                {loadingMore ? "Завантаження…" : "Показати ще"}
              </button>
            )}
          </div>
        )}
      </section>

      <dialog ref={createDialog} className={dialog}>
        <form onSubmit={onCreate}>
          <h3 className="font-semibold">Нова гра</h3>
          <label className="mt-4 block text-sm">
            Назва
            <input
              required
              value={newGame.title}
              onChange={(e) =>
                setNewGame({ ...newGame, title: e.target.value })
              }
              className="mt-1 h-9 w-full rounded-md border bg-transparent px-2 text-sm"
            />
          </label>
          <label className="mt-3 block text-sm">
            Опис
            <textarea
              rows={3}
              value={newGame.description}
              onChange={(e) =>
                setNewGame({ ...newGame, description: e.target.value })
              }
              className="mt-1 w-full rounded-md border bg-transparent px-2 py-1 text-sm"
            />
          </label>
          <label className="mt-3 block text-sm">
            Дата релізу
            <input
              type="date"
              value={newGame.releaseDate}
              onChange={(e) =>
                setNewGame({ ...newGame, releaseDate: e.target.value })
              }
              className="mt-1 h-9 w-full rounded-md border bg-transparent px-2 text-sm"
            />
          </label>
          <p className="mt-3 min-h-5 text-sm text-red-600" role="alert">
            {createError}
          </p>
          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              className={secondaryBtn}
              onClick={() => createDialog.current?.close()}
            >
              Скасувати
            </button>
            <button type="submit" className={primaryBtn} disabled={creating}>
              Створити
            </button>
          </div>
        </form>
      </dialog>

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
