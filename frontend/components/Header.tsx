import Link from "next/link";

export default function Header() {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="font-semibold">
          Game Library
        </Link>

        <nav className="flex items-center gap-5 text-sm">
          <Link href="/games" className="hover:text-foreground">
            Ігри
          </Link>
          <Link
            href="/cabinet"
            className="text-muted-foreground hover:text-foreground"
          >
            Мій кабінет
          </Link>
          <Link
            href="/auth/login"
            className="rounded-md border px-3 py-1.5 hover:bg-accent"
          >
            Увійти
          </Link>
        </nav>
      </div>
    </header>
  );
}
