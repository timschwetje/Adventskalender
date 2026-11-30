"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { QuizCategory } from "../content/quizDays";
import { tieBreakerQuestions } from "../content/tieBreakerQuestions";
import { playWinnerFanfare } from "./holidayAudioEngine";

type Selection = {
  categoryIndex: number;
  questionIndex: number;
};

type PlayerResult = boolean | null;

type QuestionSession = {
  revealed: boolean;
  results: PlayerResult[];
};

type TieBreakerResult = {
  questionIndex: number;
  guesses: Array<{
    playerIndex: number;
    guess: number;
    distance: number;
  }>;
  closestPlayerIndices: number[];
};

type MatchSaveStatus = "pending" | "saved" | "error";

function createMatchId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

function createRandomQuestionOrder(questionCount: number) {
  const order = Array.from({ length: questionCount }, (_, index) => index);

  for (let index = order.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [order[index], order[swapIndex]] = [order[swapIndex], order[index]];
  }

  return order;
}

function calculatePlayerScores(
  categories: QuizCategory[],
  sessions: Record<string, QuestionSession>,
  playerCount: number,
) {
  return Array.from({ length: playerCount }, (_, playerIndex) =>
    categories.reduce(
      (score, category, categoryIndex) =>
        score +
        category.questions.reduce((categoryScore, item, questionIndex) => {
          const result =
            sessions[`${categoryIndex}-${questionIndex}`]?.results[playerIndex];
          return categoryScore + (result === true ? item.points : 0);
        }, 0),
      0,
    ),
  );
}

export default function QuizBoard({
  day,
  categories,
}: {
  day: number;
  categories: QuizCategory[];
}) {
  const [selected, setSelected] = useState<Selection | null>(null);
  const [playerCount, setPlayerCount] = useState(2);
  const [playerNames, setPlayerNames] = useState([
    "Spieler 1",
    "Spieler 2",
    "Spieler 3",
    "Spieler 4",
  ]);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [chooserIndex, setChooserIndex] = useState(0);
  const [selectedBy, setSelectedBy] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [setupComplete, setSetupComplete] = useState(false);
  const [winnerPreview, setWinnerPreview] = useState(false);
  const [tieBreakerPreview, setTieBreakerPreview] = useState(false);
  const [winnerDismissed, setWinnerDismissed] = useState(false);
  const [tieBreakerOrder, setTieBreakerOrder] = useState<number[]>([]);
  const [tieBreakerRound, setTieBreakerRound] = useState(0);
  const [tieBreakerParticipants, setTieBreakerParticipants] = useState<
    number[]
  >([]);
  const [tieBreakerGuesses, setTieBreakerGuesses] = useState<
    Record<number, string>
  >({});
  const [tieBreakerResult, setTieBreakerResult] =
    useState<TieBreakerResult | null>(null);
  const [tieBreakerWinners, setTieBreakerWinners] = useState<number[] | null>(
    null,
  );
  const [questionSessions, setQuestionSessions] = useState<
    Record<string, QuestionSession>
  >({});
  const [matchSaveStatus, setMatchSaveStatus] =
    useState<MatchSaveStatus>("pending");
  const [matchSaveAttempt, setMatchSaveAttempt] = useState(0);
  const [matchSaveError, setMatchSaveError] = useState<string | null>(null);
  const [matchId, setMatchId] = useState<string | null>(null);
  const setupDialogRef = useRef<HTMLDialogElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const winnerDialogRef = useRef<HTMLDialogElement>(null);
  const winnerMusicPlayedRef = useRef(false);

  const questionKey = selected
    ? `${selected.categoryIndex}-${selected.questionIndex}`
    : null;
  const question = selected
    ? categories[selected.categoryIndex].questions[selected.questionIndex]
    : null;
  const currentSession = questionKey
    ? questionSessions[questionKey]
    : undefined;
  const currentResults =
    currentSession?.results ??
    Array.from({ length: playerCount }, () => null);
  const allPlayersScored = currentResults.every((result) => result !== null);
  const answered = new Set(
    Object.entries(questionSessions)
      .filter(
        ([, session]) =>
          session.results.length === playerCount &&
          session.results.every((result) => result !== null),
      )
      .map(([key]) => key),
  );
  const totalQuestions = categories.reduce(
    (total, category) => total + category.questions.length,
    0,
  );
  const progress = totalQuestions
    ? (answered.size / totalQuestions) * 100
    : 0;
  const gameComplete =
    totalQuestions > 0 && answered.size === totalQuestions;
  const playerScores = calculatePlayerScores(
    categories,
    questionSessions,
    playerCount,
  );
  const sortedPlayers = playerScores
    .map((score, playerIndex) => ({
      playerIndex,
      name: playerNames[playerIndex].trim() || `Spieler ${playerIndex + 1}`,
      score,
    }))
    .sort(
      (left, right) =>
        right.score - left.score || left.playerIndex - right.playerIndex,
    );
  const topScore = sortedPlayers[0]?.score;
  const initialTiedPlayers = sortedPlayers.filter(
    (player) => player.score === topScore,
  );
  const leaderboard = sortedPlayers.map((player) => ({
    ...player,
    place: gameComplete &&
      tieBreakerWinners !== null &&
      player.score === topScore
      ? tieBreakerWinners.includes(player.playerIndex)
        ? 1
        : tieBreakerWinners.length + 1
      : sortedPlayers.findIndex(
        (otherPlayer) => otherPlayer.score === player.score,
      ) + 1,
  }));
  const winners = leaderboard.filter((player) => player.place === 1);
  const tieBreakerQuestionIndex = tieBreakerOrder[tieBreakerRound];
  const tieBreakerQuestion =
    tieBreakerQuestionIndex === undefined
      ? null
      : tieBreakerQuestions[tieBreakerQuestionIndex];
  const tieBreakerActive =
    (tieBreakerPreview || (gameComplete && initialTiedPlayers.length > 1)) &&
    tieBreakerWinners === null &&
    tieBreakerQuestion !== null;
  const winnerDialogVisible =
    (winnerPreview ||
      tieBreakerPreview ||
      (gameComplete &&
        (initialTiedPlayers.length < 2 || tieBreakerOrder.length > 0))) &&
    !winnerDismissed;
  const displayWinners =
    tieBreakerPreview && tieBreakerWinners !== null
      ? leaderboard.filter((player) =>
          tieBreakerWinners.includes(player.playerIndex),
        )
      : winners;
  const matchReadyToSave =
    gameComplete &&
    !tieBreakerPreview &&
    (initialTiedPlayers.length < 2 || tieBreakerWinners !== null);
  const matchSaveBody =
    matchReadyToSave && matchId
      ? JSON.stringify({
          matchId,
          day,
          players: leaderboard.map(({ name, score, place }) => ({
            name,
            score,
            place,
          })),
        })
      : null;

  function getPlayerName(playerIndex: number) {
    return playerNames[playerIndex].trim() || `Spieler ${playerIndex + 1}`;
  }

  function formatNumber(value: number) {
    return value.toLocaleString("de-DE", { maximumFractionDigits: 3 });
  }

  useEffect(() => {
    const dialog = setupDialogRef.current;
    if (!dialog) return;

    if (!setupComplete && !dialog.open) {
      dialog.showModal();
    } else if (setupComplete && dialog.open) {
      dialog.close();
    }
  }, [setupComplete]);

  useEffect(() => {
    const dialog = setupDialogRef.current;
    if (!dialog) return;

    function preventCancel(event: Event) {
      event.preventDefault();
    }

    dialog.addEventListener("cancel", preventCancel);
    return () => dialog.removeEventListener("cancel", preventCancel);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selected && !gameComplete && !dialog.open) {
      dialog.showModal();
    } else if ((!selected || gameComplete) && dialog.open) {
      dialog.close();
    }
  }, [selected, gameComplete]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    function handleCancel(event: Event) {
      event.preventDefault();
      setSelected(null);
    }

    dialog.addEventListener("cancel", handleCancel);
    return () => dialog.removeEventListener("cancel", handleCancel);
  }, []);

  useEffect(() => {
    const dialog = winnerDialogRef.current;
    if (!dialog) return;

    if (winnerDialogVisible && !dialog.open) {
      dialog.showModal();
    } else if (!winnerDialogVisible && dialog.open) {
      dialog.close();
    }

    if (winnerDialogVisible && !winnerMusicPlayedRef.current) {
      winnerMusicPlayedRef.current = true;
      playWinnerFanfare();
    } else if (!winnerDialogVisible) {
      winnerMusicPlayedRef.current = false;
    }
  }, [winnerDialogVisible]);

  useEffect(() => {
    const dialog = winnerDialogRef.current;
    if (!dialog) return;

    function preventCancel(event: Event) {
      event.preventDefault();
    }

    dialog.addEventListener("cancel", preventCancel);
    return () => dialog.removeEventListener("cancel", preventCancel);
  }, []);

  function chooseQuestion(selection: Selection) {
    setGameStarted(true);
    setSelectedBy(chooserIndex);
    setSelected(selection);
  }

  function revealAnswer() {
    if (!questionKey) return;

    setQuestionSessions((current) => {
      const session = current[questionKey] ?? {
        revealed: false,
        results: Array.from({ length: playerCount }, () => null),
      };

      return {
        ...current,
        [questionKey]: { ...session, revealed: true },
      };
    });
  }

  function recordPlayerResult(playerIndex: number, correct: boolean) {
    if (
      !questionKey ||
      !currentSession?.revealed ||
      currentResults[playerIndex] !== null
    ) {
      return;
    }

    const results = [...currentResults];
    results[playerIndex] = correct;
    const nextQuestionSessions = {
      ...questionSessions,
      [questionKey]: { revealed: true, results },
    };
    setQuestionSessions(nextQuestionSessions);

    if (results.every((result) => result !== null)) {
      setChooserIndex((current) => (current + 1) % playerCount);

      if (answered.size + 1 === totalQuestions) {
        const finalScores = calculatePlayerScores(
          categories,
          nextQuestionSessions,
          playerCount,
        );
        const highestScore = Math.max(...finalScores);
        const tiedPlayers = finalScores.flatMap((score, index) =>
          score === highestScore ? [index] : [],
        );

        if (tiedPlayers.length > 1) {
          setTieBreakerOrder(
            createRandomQuestionOrder(tieBreakerQuestions.length),
          );
          setTieBreakerParticipants(tiedPlayers);
        }
      }
    }
  }

  function closeQuestion() {
    setSelected(null);
  }

  function closeWinner() {
    if (gameComplete && !tieBreakerPreview) {
      setWinnerDismissed(true);
    }
    setWinnerPreview(false);
    if (tieBreakerPreview) {
      setTieBreakerPreview(false);
      setTieBreakerOrder([]);
      setTieBreakerRound(0);
      setTieBreakerParticipants([]);
      setTieBreakerGuesses({});
      setTieBreakerResult(null);
      setTieBreakerWinners(null);
    }
  }

  function startGame() {
    const uniqueNames = new Set(
      Array.from({ length: playerCount }, (_, playerIndex) =>
        (playerNames[playerIndex].trim() || `Spieler ${playerIndex + 1}`)
          .normalize("NFKC")
          .toLocaleLowerCase("de-DE"),
      ),
    );
    if (uniqueNames.size !== playerCount) {
      setSetupError("Bitte verwendet für alle Mitspielenden unterschiedliche Namen.");
      return;
    }

    setSetupError(null);
    setMatchId(createMatchId());
    setMatchSaveStatus("pending");
    setMatchSaveError(null);
    setSetupComplete(true);
  }

  function startTieBreakerPreview() {
    if (playerCount < 2) return;

    setWinnerPreview(false);
    setTieBreakerPreview(true);
    setWinnerDismissed(false);
    setTieBreakerOrder(
      createRandomQuestionOrder(tieBreakerQuestions.length),
    );
    setTieBreakerRound(0);
    setTieBreakerParticipants(
      Array.from({ length: playerCount }, (_, playerIndex) => playerIndex),
    );
    setTieBreakerGuesses({});
    setTieBreakerResult(null);
    setTieBreakerWinners(null);
  }

  function submitTieBreakerGuess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !tieBreakerQuestion ||
      tieBreakerResult ||
      tieBreakerWinners ||
      tieBreakerParticipants.some(
        (playerIndex) => tieBreakerGuesses[playerIndex]?.trim() === undefined ||
          tieBreakerGuesses[playerIndex].trim() === "",
      )
    ) {
      return;
    }

    const guesses = tieBreakerParticipants.map((playerIndex) => {
      const guess = Number(tieBreakerGuesses[playerIndex]);
      return {
        playerIndex,
        guess,
        distance: Math.abs(guess - tieBreakerQuestion.answer),
      };
    });
    const closestDistance = Math.min(
      ...guesses.map((entry) => entry.distance),
    );
    const closestPlayerIndices = guesses
      .filter((entry) => entry.distance === closestDistance)
      .map((entry) => entry.playerIndex);

    setTieBreakerResult({
      questionIndex: tieBreakerQuestionIndex,
      guesses,
      closestPlayerIndices,
    });

    if (
      closestPlayerIndices.length === 1 ||
      tieBreakerRound + 1 >= tieBreakerOrder.length
    ) {
      setTieBreakerWinners(closestPlayerIndices);
    }
  }

  function askNextTieBreakerQuestion() {
    if (!tieBreakerResult || tieBreakerWinners) return;

    setTieBreakerParticipants(tieBreakerResult.closestPlayerIndices);
    setTieBreakerRound((current) => current + 1);
    setTieBreakerGuesses({});
    setTieBreakerResult(null);
  }

  useEffect(() => {
    if (!matchSaveBody) return;

    let active = true;
    void fetch("/api/matches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: matchSaveBody,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Der Spielstand konnte nicht gespeichert werden.");
        }
        if (active) {
          setMatchSaveStatus("saved");
          setMatchSaveError(null);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setMatchSaveStatus("error");
          setMatchSaveError(
            error instanceof Error
              ? error.message
              : "Der Spielstand konnte nicht gespeichert werden.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [matchSaveBody, matchSaveAttempt]);

  return (
    <section className="w-full space-y-5" aria-label="Quizbrett">
      <section className="grid gap-3 lg:grid-cols-2" aria-label="Spielstand">
        <section
          aria-label="Bestenliste"
          className="rounded-2xl border border-white/15 bg-slate-950/70 px-5 py-4 shadow-lg backdrop-blur-md"
        >
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/55">
            Bestenliste
          </h2>
          <ol className="mt-3 space-y-2">
            {leaderboard.map((player) => (
              <li
                key={player.playerIndex}
                className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5"
              >
                <span className="text-sm font-semibold text-amber-100">
                  {player.place}.
                </span>
                <span className="truncate font-medium text-white">
                  {player.name}
                </span>
                <span className="text-sm font-semibold tabular-nums text-white/80">
                  {player.score} Punkte
                </span>
              </li>
            ))}
          </ol>
        </section>

        <div className="rounded-2xl border border-white/15 bg-slate-950/70 px-5 py-4 shadow-lg backdrop-blur-md">
          <p className="mb-4 text-sm font-medium text-amber-100" aria-live="polite">
            {gameComplete
              ? "Alle Fragen sind erledigt!"
              : `${getPlayerName(chooserIndex)} wählt ${
                  gameStarted ? "die nächste" : "die erste"
                } Frage.`}
          </p>
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/55">
              Fortschritt
            </p>
            <p className="text-sm font-medium text-white/80 tabular-nums">
              {answered.size}
              <span className="text-white/45"> / {totalQuestions}</span>
            </p>
          </div>
          <div
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-label="Beantwortete Fragen"
            aria-valuemin={0}
            aria-valuemax={totalQuestions}
            aria-valuenow={answered.size}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-200 to-emerald-300 transition-[width] duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          {matchSaveBody && (
            <p
              className="mt-4 text-sm text-white/70"
              role={matchSaveStatus === "error" ? "alert" : "status"}
            >
              {matchSaveStatus === "pending" ? (
                "Spielstand wird gespeichert …"
              ) : matchSaveStatus === "saved" ? (
                <>
                  Spielstand gespeichert.{" "}
                  <Link
                    href="/scoreboard"
                    className="font-semibold text-amber-100 underline underline-offset-4 hover:text-amber-50"
                  >
                    Gesamtwertung ansehen
                  </Link>
                </>
              ) : (
                <>
                  {matchSaveError}{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMatchSaveStatus("pending");
                      setMatchSaveAttempt((attempt) => attempt + 1);
                    }}
                    className="font-semibold text-amber-100 underline underline-offset-4 hover:text-amber-50"
                  >
                    Erneut versuchen
                  </button>
                </>
              )}
            </p>
          )}
          {!gameComplete && (
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
              <button
                type="button"
                onClick={() => {
                  setWinnerPreview(true);
                  setWinnerDismissed(false);
                }}
                className="text-xs font-medium text-white/50 underline decoration-white/25 underline-offset-4 transition hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-100"
              >
                Gewinneranzeige testen
              </button>
              <button
                type="button"
                disabled={playerCount < 2}
                onClick={startTieBreakerPreview}
                title={
                  playerCount < 2
                    ? "Für ein Stechen müssen mindestens zwei Spieler mitspielen."
                    : undefined
                }
                className="text-xs font-medium text-white/50 underline decoration-white/25 underline-offset-4 transition hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Stechen testen
              </button>
            </div>
          )}
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        {categories.map((category, categoryIndex) => (
          <section
            key={category.id}
            className="rounded-2xl border border-white/15 bg-slate-950/75 p-4 shadow-xl backdrop-blur-md"
            aria-label={category.title}
          >
            <div className="mb-4 flex min-h-14 items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-200/70">
                  Kategorie
                </p>
                <h2 className="text-[clamp(1.125rem,1.3vw,1.5rem)] font-semibold tracking-tight text-white">
                  {category.title}
                </h2>
              </div>
              <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-white/55">
                {category.questions.length} Fragen
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              {category.questions.map((item, questionIndex) => {
                const key = `${categoryIndex}-${questionIndex}`;
                const isAnswered = answered.has(key);

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={isAnswered}
                    data-audio="select"
                    aria-label={`${category.title}: ${item.points} Punkte`}
                    onClick={() =>
                      chooseQuestion({ categoryIndex, questionIndex })
                    }
                    className={`group flex min-h-[clamp(3rem,4vw,4.5rem)] w-full items-center justify-between rounded-xl border px-4 py-2 text-left transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-100 ${
                      isAnswered
                        ? "cursor-default border-emerald-200/10 bg-emerald-300/5 text-white/45"
                        : "border-white/10 bg-white/[0.04] text-white hover:-translate-y-0.5 hover:border-amber-100/35 hover:bg-amber-100/[0.08] hover:shadow-lg hover:shadow-black/20"
                    }`}
                  >
                    <span
                      className={`text-[clamp(0.875rem,0.95vw,1.125rem)] ${isAnswered ? "text-white/40" : "text-white/55"}`}
                    >
                      Frage {questionIndex + 1}
                    </span>
                    {isAnswered ? (
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-200/70">
                        <span aria-hidden="true">✓</span>
                        Erledigt
                      </span>
                    ) : (
                      <span className="flex items-baseline gap-1.5">
                        <span className="text-[clamp(1rem,1.2vw,1.25rem)] font-semibold tabular-nums text-amber-100">
                          {item.points}
                        </span>
                        <span className="text-xs text-white/45">Pkt.</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <dialog
        ref={setupDialogRef}
        aria-labelledby="player-setup-title"
        className="quiz-dialog overflow-y-auto rounded-3xl border border-amber-100/20 bg-slate-950/95 p-6 text-center text-white shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8"
      >
        <div>
          <p className="mb-3 inline-flex rounded-full border border-amber-100/20 bg-amber-100/5 px-3 py-1.5 text-xs font-semibold tracking-wide text-amber-100">
            Spielvorbereitung
          </p>
          <h2
            id="player-setup-title"
            className="mx-auto max-w-3xl text-2xl font-semibold leading-snug tracking-tight text-white sm:text-3xl"
          >
            Wer spielt mit?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/65">
            Wählt die Spieleranzahl und gebt eure Namen ein. Alle schreiben
            ihre Antworten auf Papier.
          </p>

          <div className="mx-auto mt-6 max-w-2xl text-left">
            <label className="mb-4 block space-y-2 text-sm font-medium text-white/80">
              Spieleranzahl
              <select
                aria-label="Anzahl der Spieler"
                value={playerCount}
                onChange={(event) => {
                  setPlayerCount(Number(event.currentTarget.value));
                  setChooserIndex(0);
                }}
                className="w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2.5 text-white focus:border-amber-100/50 focus:outline-none"
              >
                {[1, 2, 3, 4].map((count) => (
                  <option key={count} value={count}>
                    {count} Spieler
                  </option>
                ))}
              </select>
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              {Array.from({ length: playerCount }, (_, playerIndex) => (
                <label key={playerIndex} className="space-y-1.5">
                  <span className="block text-xs font-medium text-white/60">
                    Name für Spieler {playerIndex + 1}
                  </span>
                  <input
                    type="text"
                    value={playerNames[playerIndex]}
                    maxLength={24}
                    aria-label={`Name für Spieler ${playerIndex + 1}`}
                    onChange={(event) => {
                      const name = event.currentTarget.value;
                      setSetupError(null);
                      setPlayerNames((current) =>
                        current.map((playerName, index) =>
                          index === playerIndex ? name : playerName,
                        ),
                      );
                    }}
                    className="w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-amber-100/50 focus:outline-none"
                  />
                </label>
              ))}
            </div>
            {setupError && (
              <p className="mt-3 text-sm text-rose-200" role="alert">
                {setupError}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={startGame}
            className="mt-7 rounded-xl bg-amber-100 px-6 py-3 font-semibold text-slate-950 shadow-lg shadow-amber-950/20 transition hover:-translate-y-0.5 hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Spiel starten
          </button>
        </div>
      </dialog>

      <dialog
        ref={dialogRef}
        aria-labelledby="quiz-question-title"
        className="quiz-dialog overflow-y-auto rounded-3xl border border-amber-100/20 bg-slate-950/95 p-6 text-center text-white shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8"
      >
        {question && selected && questionKey && (
          <div aria-live="polite">
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={closeQuestion}
                aria-label="Frage schließen"
                className="inline-flex size-9 items-center justify-center rounded-full border border-white/10 text-white/70 transition hover:border-white/25 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span aria-hidden="true" className="text-xl leading-none">
                  ×
                </span>
              </button>
            </div>
            <p className="mb-4 inline-flex rounded-full border border-amber-100/20 bg-amber-100/5 px-3 py-1.5 text-xs font-semibold tracking-wide text-amber-100">
              {categories[selected.categoryIndex].title} · {question.points}{" "}
              Punkte
            </p>
            <p className="mb-3 text-xs font-medium text-white/55">
              Ausgewählt von {getPlayerName(selectedBy)}
            </p>
            {question.flagImage && (
              <Image
                src={question.flagImage}
                alt="Flagge als Quizhinweis"
                width={300}
                height={180}
                unoptimized
                className="mx-auto mb-5 h-auto w-full max-w-xs rounded-lg border border-white/15 bg-white p-2 shadow-lg"
              />
            )}
            <h2
              id="quiz-question-title"
              className="mx-auto max-w-3xl text-2xl font-semibold leading-snug tracking-tight text-white sm:text-3xl"
            >
              {question.prompt}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/65">
              {currentSession?.revealed
                ? "Vergleicht eure Notizen mit der richtigen Antwort und bewertet anschließend jeden Spieler."
                : `Alle ${playerCount} Spieler schreiben ihre Antwort auf Papier. Deckt die Lösung erst auf, wenn alle fertig sind.`}
            </p>

            {!currentSession?.revealed && (
              <button
                type="button"
                onClick={revealAnswer}
                className="mt-7 rounded-xl bg-amber-100 px-6 py-3 font-semibold text-slate-950 shadow-lg shadow-amber-950/20 transition hover:-translate-y-0.5 hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Antwort aufdecken
              </button>
            )}

            {currentSession?.revealed && (
              <div className="mx-auto mt-7 max-w-3xl rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">
                  Richtige Antwort
                </p>
                <p className="mt-2 text-lg leading-relaxed text-white sm:text-xl">
                  {question.answer}
                </p>

                <div
                  className={`mt-6 grid gap-3 ${playerCount > 1 ? "sm:grid-cols-2" : ""}`}
                >
                  {currentResults.map((result, playerIndex) => (
                    <div
                      key={playerIndex}
                      aria-label={`Bewertung ${getPlayerName(playerIndex)}`}
                      className="rounded-xl border border-white/10 bg-black/20 p-4 text-left"
                    >
                      <p className="mb-3 font-semibold text-white">
                        {getPlayerName(playerIndex)}
                      </p>
                      {result === null ? (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            data-audio="correct"
                            aria-label={`${getPlayerName(playerIndex)}: richtig`}
                            onClick={() =>
                              recordPlayerResult(playerIndex, true)
                            }
                            className="rounded-lg bg-emerald-400 px-4 py-2 font-semibold text-emerald-950 transition hover:bg-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                          >
                            Richtig
                          </button>
                          <button
                            type="button"
                            data-audio="incorrect"
                            aria-label={`${getPlayerName(playerIndex)}: falsch`}
                            onClick={() =>
                              recordPlayerResult(playerIndex, false)
                            }
                            className="rounded-lg border border-rose-300/20 bg-rose-400/10 px-4 py-2 font-semibold text-rose-100 transition hover:bg-rose-400/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                          >
                            Falsch
                          </button>
                        </div>
                      ) : (
                        <p
                          className={`text-sm font-medium ${
                            result ? "text-emerald-200" : "text-amber-100"
                          }`}
                        >
                          {result
                            ? `Richtig · +${question.points} Punkte`
                            : "Falsch · 0 Punkte"}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {allPlayersScored && (
                  <div className="mt-6 flex flex-col items-center gap-6">
                    <p className="rounded-full bg-amber-100/10 px-4 py-2 text-sm font-semibold text-amber-100">
                      {getPlayerName(chooserIndex)} wählt die nächste Frage.
                    </p>
                    <button
                      type="button"
                      onClick={closeQuestion}
                      className="rounded-xl border border-white/15 px-5 py-3 font-semibold text-white/80 transition hover:border-white/30 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      Zurück zum Spielbrett
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </dialog>

      <dialog
        ref={winnerDialogRef}
        aria-labelledby="winner-dialog-title"
        className="quiz-dialog overflow-y-auto rounded-3xl border border-amber-100/25 bg-slate-950/95 p-5 text-center text-white shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-8"
      >
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-amber-100/10 via-white/[0.03] to-emerald-300/10 px-4 py-8 sm:px-8 sm:py-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full bg-amber-200/10 blur-3xl"
          />
          <p className="relative text-4xl" aria-hidden="true">
            🎉
          </p>
          <p className="relative mt-3 text-xs font-semibold uppercase tracking-[0.22em] text-amber-100/70">
            {winnerPreview || tieBreakerPreview
              ? "Vorschau"
              : "Quiz abgeschlossen"}
          </p>
          <h2
            id="winner-dialog-title"
            className="relative mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl"
          >
            {winnerPreview
              ? displayWinners.length > 1
                ? "Ein großartiger Gleichstand!"
                : "Geschafft!"
              : tieBreakerPreview && tieBreakerWinners
                ? "Stechen getestet!"
                : tieBreakerActive
                ? "Gleichstand! Schätzfrage"
                : tieBreakerWinners && tieBreakerWinners.length > 1
                  ? "Ein fairer Gleichstand!"
                  : displayWinners.length > 1
                    ? "Ein großartiger Gleichstand!"
                    : "Geschafft!"}
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
            {winnerPreview
              ? "So sieht eure Gewinneranzeige aus. Der Spielstand bleibt unverändert."
              : tieBreakerPreview && tieBreakerWinners
                ? "Test abgeschlossen – Punktestand und Rangliste bleiben unverändert."
                : tieBreakerActive
                ? "Die punktgleichen Spieler schätzen dieselbe Zahl. Wer am nächsten liegt, gewinnt. Bleibt es gleich, folgt die nächste zufällige Frage."
                : tieBreakerWinners && tieBreakerWinners.length > 1
                  ? "Auch nach 50 Schätzfragen ist es unentschieden. Ihr teilt euch den ersten Platz!"
                  : tieBreakerWinners
                    ? "Das Stechen hat den Gleichstand gebrochen. Glückwunsch!"
                    : "Alle Fragen sind beantwortet – Zeit, den Sieg zu feiern!"}
          </p>

          {tieBreakerActive && tieBreakerQuestion && (
            <section className="relative mx-auto mt-7 max-w-2xl rounded-2xl border border-amber-100/20 bg-slate-950/55 p-5 text-left sm:p-6">
              {tieBreakerResult ? (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">
                    Richtige Schätzung
                  </p>
                  <p className="mt-2 text-2xl font-bold text-amber-100">
                    {formatNumber(tieBreakerQuestion.answer)}{" "}
                    {tieBreakerQuestion.unit}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {tieBreakerResult.guesses.map((entry) => (
                      <li
                        key={entry.playerIndex}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm"
                      >
                        <span className="font-medium text-white">
                          {getPlayerName(entry.playerIndex)}:{" "}
                          {formatNumber(entry.guess)} {tieBreakerQuestion.unit}
                        </span>
                        <span className="text-white/60">
                          Abstand: {formatNumber(entry.distance)}{" "}
                          {tieBreakerQuestion.unit}
                          {tieBreakerResult.closestPlayerIndices.includes(
                            entry.playerIndex,
                          ) && (
                            <span className="ml-2 font-semibold text-emerald-200">
                              Am nächsten
                            </span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {tieBreakerWinners === null && (
                    <div className="mt-5 flex flex-col items-center gap-3 text-center">
                      <p className="text-sm text-white/65">
                        Weiter geht es mit{" "}
                        {tieBreakerResult.closestPlayerIndices
                          .map(getPlayerName)
                          .join(" und ")}.
                      </p>
                      <button
                        type="button"
                        onClick={askNextTieBreakerQuestion}
                        className="rounded-xl bg-amber-100 px-5 py-3 font-semibold text-slate-950 transition hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        Nächste Schätzfrage
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={submitTieBreakerGuess}>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-100/70">
                    Schätzfrage {tieBreakerRound + 1} von{" "}
                    {tieBreakerOrder.length}
                  </p>
                  <h3 className="mt-2 text-xl font-semibold text-white sm:text-2xl">
                    {tieBreakerQuestion.prompt}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/60">
                    Alle schreiben ihre Schätzung zuerst auf. Tragt danach
                    jede Schätzung ein und vergleicht sie gemeinsam.
                  </p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {tieBreakerParticipants.map((playerIndex) => (
                      <label
                        key={playerIndex}
                        className="block rounded-xl border border-white/10 bg-white/[0.04] p-4"
                      >
                        <span className="mb-2 block text-sm font-semibold text-white">
                          {getPlayerName(playerIndex)}
                        </span>
                        <span className="flex items-center gap-2">
                          <input
                            type="number"
                            step="any"
                            required
                            value={tieBreakerGuesses[playerIndex] ?? ""}
                            aria-label={`Schätzung von ${getPlayerName(playerIndex)}`}
                            onChange={(event) => {
                              const guess = event.currentTarget.value;
                              setTieBreakerGuesses((current) => ({
                                ...current,
                                [playerIndex]: guess,
                              }));
                            }}
                            className="min-w-0 flex-1 rounded-lg border border-white/15 bg-slate-900 px-3 py-2.5 text-white focus:border-amber-100/50 focus:outline-none"
                          />
                          <span className="shrink-0 text-sm text-white/55">
                            {tieBreakerQuestion.unit}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="mt-5 w-full rounded-xl bg-amber-100 px-5 py-3 font-semibold text-slate-950 transition hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto"
                  >
                    Schätzungen vergleichen
                  </button>
                </form>
              )}
            </section>
          )}

          {!tieBreakerActive && (
            <ol
              aria-label={displayWinners.length > 1 ? "Gewinner" : "Gewinnerin oder Gewinner"}
              className={`relative mx-auto mt-7 grid max-w-xl gap-3 ${
                displayWinners.length > 1 ? "sm:grid-cols-2" : "max-w-sm"
              }`}
            >
              {displayWinners.map((player) => (
                <li
                  key={player.playerIndex}
                  className="rounded-2xl border border-amber-100/25 bg-slate-950/50 px-5 py-5 shadow-lg shadow-black/20"
                >
                  <span className="text-3xl" aria-hidden="true">
                    🏆
                  </span>
                  <p className="mt-2 truncate text-lg font-bold text-amber-100">
                    {player.name}
                  </p>
                  <p className="mt-1 text-sm text-white/65">
                    {player.score} Punkte
                  </p>
                </li>
              ))}
            </ol>
          )}

          {matchSaveBody && matchSaveStatus === "saved" && (
            <Link
              href="/scoreboard"
              className="relative mt-5 inline-flex rounded-full border border-amber-100/25 bg-amber-100/10 px-4 py-2 text-sm font-semibold text-amber-100 transition hover:bg-amber-100/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Gesamtwertung ansehen
            </Link>
          )}

          {(gameComplete || tieBreakerPreview) &&
            tieBreakerWinners !== null &&
            tieBreakerResult && (
            <p className="relative mx-auto mt-5 max-w-xl text-sm text-white/65">
              Schätzfrage: {formatNumber(tieBreakerQuestions[tieBreakerResult.questionIndex].answer)}{" "}
              {tieBreakerQuestions[tieBreakerResult.questionIndex].unit}
            </p>
          )}

          {!tieBreakerActive && (
            <button
              type="button"
              onClick={closeWinner}
              className="relative mt-7 rounded-xl bg-amber-100 px-6 py-3 font-semibold text-slate-950 shadow-lg shadow-amber-950/20 transition hover:-translate-y-0.5 hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Zur Bestenliste
            </button>
          )}
        </div>
      </dialog>
    </section>
  );
}
