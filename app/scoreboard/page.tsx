import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { getScoreboardData } from "../lib/scoreboard";

function formatPlayedAt(value: string) {
  return new Intl.DateTimeFormat("de-DE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Berlin",
  }).format(new Date(value));
}

export default function ScoreboardPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-black/45 px-4 py-8 text-white">
          <p className="rounded-full border border-white/10 bg-black/40 px-4 py-2 text-sm text-white/70 backdrop-blur-md">
            Gesamtwertung wird geladen …
          </p>
        </main>
      }
    >
      <ScoreboardContent />
    </Suspense>
  );
}

async function ScoreboardContent() {
  await connection();
  const { rankings, recentMatches } = getScoreboardData();

  return (
    <main className="min-h-screen bg-black/45 px-4 py-8 text-white sm:py-12">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 text-center sm:mb-10">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/25 px-5 py-2.5 text-sm font-medium text-white/80 transition hover:border-white/30 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span aria-hidden="true">←</span>
            Zurück zum Kalender
          </Link>
          <h1 className="text-4xl font-semibold tracking-tight text-amber-100 sm:text-5xl">
            Gesamtwertung
          </h1>
          <p className="mt-3 text-white/70">
            Punkte und Ergebnisse aller gespeicherten Quizrunden.
          </p>
        </header>

        <section
          aria-labelledby="overall-rankings-title"
          className="rounded-2xl border border-white/15 bg-slate-950/75 p-5 shadow-xl backdrop-blur-md sm:p-7"
        >
          <h2
            id="overall-rankings-title"
            className="text-xl font-semibold text-white"
          >
            Gesamtwertung nach Spieler
          </h2>
          {rankings.length === 0 ? (
            <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-6 text-center text-white/65">
              Noch keine abgeschlossenen Spiele gespeichert. Spielt ein
              Türchen bis zum Ende, um hier zu erscheinen.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-white/50">
                    <th scope="col" className="px-3 py-3">Platz</th>
                    <th scope="col" className="px-3 py-3">Spieler</th>
                    <th scope="col" className="px-3 py-3 text-right">Punkte</th>
                    <th scope="col" className="px-3 py-3 text-right">Spiele</th>
                    <th scope="col" className="px-3 py-3 text-right">Siege</th>
                    <th scope="col" className="px-3 py-3 text-right">Bestwert</th>
                  </tr>
                </thead>
                <tbody>
                  {rankings.map((player, index) => (
                    <tr
                      key={player.name}
                      className="border-b border-white/5 last:border-0"
                    >
                      <td className="px-3 py-3 font-semibold text-amber-100">
                        {index + 1}.
                      </td>
                      <th
                        scope="row"
                        className="px-3 py-3 font-medium text-white"
                      >
                        {player.name}
                      </th>
                      <td className="px-3 py-3 text-right tabular-nums">
                        {player.points}
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums">
                        {player.matchesPlayed}
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums">
                        {player.wins}
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums">
                        {player.bestScore}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section
          aria-labelledby="recent-matches-title"
          className="mt-6 rounded-2xl border border-white/15 bg-slate-950/75 p-5 shadow-xl backdrop-blur-md sm:p-7"
        >
          <h2
            id="recent-matches-title"
            className="text-xl font-semibold text-white"
          >
            Letzte Spiele
          </h2>
          {recentMatches.length === 0 ? (
            <p className="mt-4 text-white/60">
              Abgeschlossene Spiele werden hier ebenfalls angezeigt.
            </p>
          ) : (
            <ol className="mt-4 space-y-3">
              {recentMatches.map((match) => (
                <li
                  key={match.id}
                  className="rounded-xl border border-white/10 bg-white/[0.04] p-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-semibold text-amber-100">
                      Türchen {String(match.day).padStart(2, "0")}
                    </h3>
                    <time
                      dateTime={match.playedAt}
                      className="text-xs text-white/50"
                    >
                      {formatPlayedAt(match.playedAt)}
                    </time>
                  </div>
                  <ol className="mt-3 grid gap-2 sm:grid-cols-2">
                    {match.players.map((player, index) => (
                      <li
                        key={`${match.id}-${index}`}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <span className="truncate text-white/80">
                          <span className="mr-2 text-amber-100/70">
                            {player.place}.
                          </span>
                          {player.name}
                        </span>
                        <span className="shrink-0 tabular-nums text-white/60">
                          {player.score} Punkte
                        </span>
                      </li>
                    ))}
                  </ol>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </main>
  );
}
