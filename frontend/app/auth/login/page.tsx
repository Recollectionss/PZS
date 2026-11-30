"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Header from "@/components/Header";
import { googleLoginUrl, signIn, signUp } from "@/lib/api";

type Mode = "sign-in" | "sign-up";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await (mode === "sign-in" ? signIn : signUp)(email, password);
      router.push("/cabinet");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Помилка");
      setLoading(false);
    }
  }

  const tab = (m: Mode, label: string) => (
    <button
      type="button"
      onClick={() => {
        setMode(m);
        setError("");
      }}
      className={`flex-1 rounded-md px-3 py-2 text-sm ${
        mode === m ? "bg-primary text-primary-foreground" : "bg-muted"
      }`}
    >
      {label}
    </button>
  );

  const input =
    "mt-1 h-10 w-full rounded-md border bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-sm px-4 py-16">
        <div className="rounded-lg border p-6">
          <h1 className="mb-4 text-xl font-semibold">Game Library</h1>
          <div className="mb-4 flex gap-2">
            {tab("sign-in", "Вхід")}
            {tab("sign-up", "Реєстрація")}
          </div>

          <form onSubmit={onSubmit} className="space-y-3">
            <label className="block text-sm">
              Email
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={input}
              />
            </label>
            <label className="block text-sm">
              Пароль
              <input
                type="password"
                required
                minLength={6}
                maxLength={20}
                autoComplete={
                  mode === "sign-in" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={input}
              />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="h-10 w-full rounded-md bg-primary text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
            >
              {mode === "sign-in" ? "Увійти" : "Зареєструватися"}
            </button>
            <p className="min-h-5 text-sm text-red-600" role="alert">
              {error}
            </p>
          </form>

          <p className="my-3 text-center text-xs text-muted-foreground">або</p>
          <a
            href={googleLoginUrl}
            className="flex h-10 w-full items-center justify-center rounded-md border text-sm font-semibold hover:bg-accent"
          >
            Увійти через Google
          </a>
          <Link
            href="/"
            className="mt-4 block text-center text-sm text-primary"
          >
            На головну
          </Link>
        </div>
      </main>
    </div>
  );
}
