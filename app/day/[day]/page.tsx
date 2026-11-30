import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import QuizBoard from "../../components/QuizBoard";
import { quizDays, type QuizDay } from "../../content/quizDays";

type Props = { params: Promise<{ day: string }> };

export const instant = false;

export function generateStaticParams() {
  return quizDays.map((entry) => ({ day: String(entry.day) }));
}

export default async function DayPage({ params }: Props) {
  const { day } = await params; // Next.js 16: params is async
  const num = Number(day);
  const entry = quizDays.find((d) => d.day === num);

  if (!entry) notFound();

  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-black/45 px-4 py-8 text-white">
          <p className="rounded-full border border-white/10 bg-black/40 px-4 py-2 text-sm text-white/70 backdrop-blur-md">
            Quiz wird geladen …
          </p>
        </main>
      }
    >
      <UnlockedQuiz entry={entry} />
    </Suspense>
  );
}

async function UnlockedQuiz({ entry }: { entry: QuizDay }) {
  await connection();

  const now = new Date();
  const unlockAll = process.env.UNLOCK_ALL === "true";
  const allowed =
    unlockAll || (now.getMonth() === 11 && now.getDate() >= entry.day);
  if (!allowed) notFound(); // blocked even if you type the URL directly

  return (
    <main className="flex min-h-screen flex-col items-center bg-black/40 px-4 py-8 text-white sm:py-12">
      <div className="quiz-content flex flex-col items-center">
        <header className="mb-8 w-full text-center sm:mb-10">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-100/20 bg-black/35 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-amber-100 shadow-sm backdrop-blur-md">
            Adventskalender
            <span className="text-white/35" aria-hidden="true">
              ·
            </span>
            Türchen {String(entry.day).padStart(2, "0")}
          </p>
          <h1 className="text-[clamp(2rem,3.2vw,3.75rem)] font-semibold tracking-tight text-white">
            {entry.title}
          </h1>
          <p className="mt-3 text-[clamp(0.875rem,1.1vw,1.125rem)] text-white/70">
            Wähle eine Kategorie und einen Punktwert.
          </p>
        </header>

        <QuizBoard day={entry.day} categories={entry.categories} />

        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/25 px-5 py-2.5 text-sm font-medium text-white/80 transition hover:border-white/30 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span aria-hidden="true">←</span>
          Zurück zum Kalender
        </Link>
      </div>
    </main>
  );
}
