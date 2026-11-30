import Link from "next/link";
import Header from "@/components/Header";

const features = [
  "Каталог ігор з описом і датою релізу",
  "Персональна бібліотека зі статусами: заплановано, граю, пройдено, закинуто",
  "Реєстрація та вхід, у тому числі через Google",
  "Адміністратори керують каталогом ігор",
];

export default function MainPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <main className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Game Library</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Game Library — це сервіс для обліку відеоігор. Переглядайте каталог
          ігор та ведіть власну бібліотеку.
        </p>

        <ul className="mx-auto mt-6 inline-block space-y-2 text-left text-sm">
          {features.map((feature) => (
            <li key={feature} className="flex gap-2">
              <span aria-hidden>•</span>
              {feature}
            </li>
          ))}
        </ul>

        <div className="mt-10 flex justify-center gap-4">
          <Link
            href="/games"
            className="rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Перейти до ігор
          </Link>
          <Link
            href="/auth/login"
            className="rounded-md border-2 border-primary px-6 py-3 text-sm font-semibold text-primary hover:bg-accent"
          >
            Увійти
          </Link>
        </div>
      </main>
    </div>
  );
}
