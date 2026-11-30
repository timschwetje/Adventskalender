import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import {
  adventDays,
  dayPasswords,
  type AdventDay,
} from "./dayPasswords";

const cookieName = (day: AdventDay) => `advent-day-${day}-unlocked`;

export function isAdventDay(value: unknown): value is AdventDay {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 24
  );
}

export function verifyDayPassword(day: AdventDay, password: string): boolean {
  const configuredPassword = dayPasswords[day];
  if (!configuredPassword) return false;

  const submittedHash = createHash("sha256").update(password).digest();
  const configuredHash = createHash("sha256")
    .update(configuredPassword)
    .digest();
  return timingSafeEqual(submittedHash, configuredHash);
}

export function getDayUnlockCookie(day: AdventDay) {
  const password = dayPasswords[day];
  if (!password) return null;

  return {
    name: cookieName(day),
    value: createHmac("sha256", password)
      .update(`advent-day:${day}`)
      .digest("hex"),
  };
}

export async function getUnlockedDays(): Promise<AdventDay[]> {
  const cookieStore = await cookies();

  return adventDays.filter((day) => {
    const expectedCookie = getDayUnlockCookie(day);
    const savedValue = cookieStore.get(cookieName(day))?.value;
    if (
      !expectedCookie ||
      !savedValue ||
      !/^[a-f0-9]{64}$/i.test(savedValue)
    ) {
      return false;
    }

    return timingSafeEqual(
      Buffer.from(savedValue, "hex"),
      Buffer.from(expectedCookie.value, "hex"),
    );
  });
}

export async function isDayUnlocked(day: number): Promise<boolean> {
  if (!isAdventDay(day)) return false;
  return (await getUnlockedDays()).includes(day);
}
