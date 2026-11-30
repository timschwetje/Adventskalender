"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function DoorGrid({
  days,
  unlockAll,
}: {
  days: { day: number }[];
  unlockAll: boolean;
}) {
  const [today, setToday] = useState(0);
  const [openingDay, setOpeningDay] = useState<number | null>(null);
  const availableDays = new Set(days.map(({ day }) => day));
  const pathname = usePathname();
  const router = useRouter();
  const navigationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const now = new Date();
    setToday(unlockAll ? 24 : now.getMonth() === 11 ? now.getDate() : 0);
  }, [unlockAll]);

  useEffect(
    () => () => {
      if (navigationTimer.current !== null) {
        clearTimeout(navigationTimer.current);
      }
    },
    [],
  );

  useEffect(() => {
    if (navigationTimer.current !== null) {
      clearTimeout(navigationTimer.current);
      navigationTimer.current = null;
    }
    setOpeningDay(null);
  }, [pathname]);

  return (
    <div className="calendar-grid grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
      {Array.from({ length: 24 }, (_, index) => index + 1).map((day) => {
        const openable = availableDays.has(day) && today >= day;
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

        return openable ? (
          <Link
            key={day}
            href={`/day/${day}`}
            aria-label={`Open day ${day}`}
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
            className="group relative aspect-square overflow-hidden rounded-lg border-2 border-transparent shadow-md transition-colors duration-200 hover:border-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span className="door-interior absolute inset-0" aria-hidden="true" />
            {image}
          </Link>
        ) : (
          <div
            key={day}
            role="img"
            aria-label={`Day ${day}`}
            className="group relative aspect-square overflow-hidden rounded-lg border-2 border-transparent shadow-md transition-colors duration-200 hover:border-white"
          >
            {image}
          </div>
        );
      })}
    </div>
  );
}
