"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { getCurrentAdventDay } from "../lib/adventCalendar";

export default function DoorGrid({
  days,
  initialToday,
  initialUnlockedDays,
}: {
  days: { day: number }[];
  initialToday: number;
  initialUnlockedDays: number[];
}) {
  const [today, setToday] = useState(initialToday);
  const [unlockedDays, setUnlockedDays] = useState(initialUnlockedDays);
  const [openingDay, setOpeningDay] = useState<number | null>(null);
  const [passwordDay, setPasswordDay] = useState<number | null>(null);
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);
  const availableDays = new Set(days.map(({ day }) => day));
  const unlockedDaySet = new Set(unlockedDays);
  const router = useRouter();
  const navigationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const passwordDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const updateToday = () => {
      const currentDay = getCurrentAdventDay();
      setToday((previousDay) =>
        previousDay === currentDay ? previousDay : currentDay,
      );
    };
    const interval = window.setInterval(updateToday, 60_000);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const dialog = passwordDialogRef.current;
    if (!dialog) return;

    if (passwordDay !== null && !dialog.open) {
      dialog.showModal();
    } else if (passwordDay === null && dialog.open) {
      dialog.close();
    }
  }, [passwordDay]);

  useEffect(
    () => () => {
      if (navigationTimer.current !== null) {
        clearTimeout(navigationTimer.current);
      }
    },
    [],
  );

  function openPasswordDialog(day: number) {
    setPasswordDay(day);
    setPassword("");
    setPasswordError(null);
  }

  function closePasswordDialog() {
    if (isSubmittingPassword) return;
    setPasswordDay(null);
    setPassword("");
    setPasswordError(null);
  }

  async function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (passwordDay === null || isSubmittingPassword) return;

    setIsSubmittingPassword(true);
    setPasswordError(null);

    try {
      const response = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ day: passwordDay, password }),
      });

      if (response.status === 401) {
        setPasswordError("Das Passwort ist falsch. Bitte versuche es erneut.");
        return;
      }

      if (!response.ok) {
        throw new Error(`Türchen konnte nicht entsperrt werden (${response.status}).`);
      }

      const unlockedDay = passwordDay;
      setUnlockedDays((current) =>
        current.includes(unlockedDay)
          ? current
          : [...current, unlockedDay].sort((left, right) => left - right),
      );
      setPasswordDay(null);
      setPassword("");
      router.push(`/day/${unlockedDay}`);
    } catch (error) {
      console.error("Could not unlock advent door:", error);
      setPasswordError(
        "Das Türchen konnte nicht entsperrt werden. Bitte versuche es erneut.",
      );
    } finally {
      setIsSubmittingPassword(false);
    }
  }

  return (
    <>
      <div className="calendar-grid grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
        {Array.from({ length: 24 }, (_, index) => index + 1).map((day) => {
          const dateAvailable = today >= day;
          const openable =
            availableDays.has(day) &&
            dateAvailable &&
            unlockedDaySet.has(day);
          const image = (
            <Image
              src={`/doors/day-${day}-upscaled.webp`}
              alt=""
              fill
              sizes="(max-width: 640px) 28vw, (max-width: 768px) 22vw, 15vw"
              quality={95}
              loading={day <= 6 ? "eager" : "lazy"}
              className={`door-cover object-cover${openingDay === day ? " door-opening" : " transition-transform duration-200 group-hover:scale-105"}`}
            />
          );
          const baseDoorClassName =
            "group relative aspect-square overflow-hidden rounded-lg border-2 border-transparent shadow-md transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
          const doorClassName = `${baseDoorClassName} ${
            dateAvailable
              ? "hover:border-white"
              : "cursor-not-allowed opacity-40 grayscale"
          }`;

          return openable ? (
            <Link
              key={day}
              href={`/day/${day}`}
              aria-label={`Türchen ${day} öffnen`}
              aria-busy={openingDay === day}
              data-audio="select"
              onClick={(event) => {
                if (
                  openingDay !== null ||
                  event.button !== 0 ||
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey
                ) {
                  if (openingDay !== null) event.preventDefault();
                  return;
                }

                event.preventDefault();
                setOpeningDay(day);
                const delay = window.matchMedia(
                  "(prefers-reduced-motion: reduce)",
                ).matches
                  ? 1
                  : 650;
                navigationTimer.current = setTimeout(() => {
                  navigationTimer.current = null;
                  setOpeningDay(null);
                  router.push(`/day/${day}`);
                }, delay);
              }}
              className={doorClassName}
            >
              <span className="door-interior absolute inset-0" aria-hidden="true" />
              {image}
            </Link>
          ) : (
            <button
              key={day}
              type="button"
              aria-label={
                dateAvailable
                  ? `Türchen ${day} mit Passwort entsperren`
                  : `Türchen ${day} ist noch nicht verfügbar`
              }
              disabled={!dateAvailable}
              data-audio={dateAvailable ? "select" : undefined}
              onClick={() => openPasswordDialog(day)}
              className={doorClassName}
            >
              {image}
            </button>
          );
        })}
      </div>

      <dialog
        ref={passwordDialogRef}
        aria-labelledby="door-password-title"
        onCancel={(event) => {
          event.preventDefault();
          closePasswordDialog();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closePasswordDialog();
        }}
        className="password-dialog max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-white/15 bg-slate-950/95 p-0 text-white shadow-2xl backdrop-blur-md"
      >
        <form onSubmit={submitPassword} className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-100/70">
                Türchen {String(passwordDay ?? "").padStart(2, "0")}
              </p>
              <h2
                id="door-password-title"
                className="mt-2 text-2xl font-bold text-white"
              >
                Passwort eingeben
              </h2>
            </div>
            <button
              type="button"
              aria-label="Schließen"
              onClick={closePasswordDialog}
              disabled={isSubmittingPassword}
              className="rounded-full border border-white/15 px-3 py-1 text-white/70 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50"
            >
              ×
            </button>
          </div>
          <label
            htmlFor="door-password"
            className="mt-6 block text-sm font-medium text-white/80"
          >
            Passwort
          </label>
          <input
            id="door-password"
            name="password"
            type="password"
            autoComplete="off"
            maxLength={512}
            required
            value={password}
            onChange={(event) => setPassword(event.currentTarget.value)}
            className="mt-2 w-full rounded-xl border border-white/15 bg-slate-900 px-4 py-3 text-white focus:border-amber-100/50 focus:outline-none"
          />
          {passwordError && (
            <p className="mt-3 text-sm text-rose-200" role="alert">
              {passwordError}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={closePasswordDialog}
              disabled={isSubmittingPassword}
              className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-white/80 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              disabled={isSubmittingPassword || password.length === 0}
              className="rounded-xl bg-amber-100 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmittingPassword ? "Prüfe …" : "Entsperren"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
