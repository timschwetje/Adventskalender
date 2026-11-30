import { Suspense } from "react";
import Link from "next/link";
import { Mountains_of_Christmas } from "next/font/google";
import { connection } from "next/server";
import DoorGrid from "./components/DoorGrid";
import { quizDays } from "./content/quizDays";
import { getCurrentAdventDay } from "./lib/adventCalendar";
import { getUnlockedDays } from "./lib/dayUnlock";

const christmasScript = Mountains_of_Christmas({
  subsets: ["latin"],
  weight: "700",
  display: "swap",
  adjustFontFallback: false,
});

export default function Home() {
  return (
    <main className="relative min-h-screen bg-black/45 text-white flex flex-col items-center justify-center gap-10 px-4 pb-6 pt-24 sm:gap-14 sm:py-6">
      <h1
        className={`${christmasScript.className} text-center text-6xl leading-none text-amber-100 drop-shadow-lg sm:text-7xl md:text-8xl lg:text-9xl`}
      >
        Adventskalender
      </h1>
      <Link
        href="/scoreboard"
        aria-label="Gesamtwertung"
        title="Gesamtwertung"
        className="absolute right-4 top-4 z-10 flex size-11 items-center justify-center rounded-full border border-amber-100/25 bg-slate-950/65 text-amber-100 shadow-lg backdrop-blur-md transition hover:border-amber-100/45 hover:bg-slate-950/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-100 sm:right-6 sm:top-6"
      >
        <svg
          aria-hidden="true"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
          viewBox="0 0 24 24"
        >
          <path d="M4 5v14h16" />
          <path d="M9 19v-5m5 5V9m5 10V5" />
        </svg>
      </Link>
      <Suspense
        fallback={<p className="text-zinc-300">Kalender wird geladen …</p>}
      >
        <CalendarDoors />
      </Suspense>
    </main>
  );
}

async function CalendarDoors() {
  await connection();
  const today = getCurrentAdventDay();
  const unlockedDays = await getUnlockedDays();

  return (
    <DoorGrid
      days={quizDays}
      initialToday={today}
      initialUnlockedDays={unlockedDays}
    />
  );
}
