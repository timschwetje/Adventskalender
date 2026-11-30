import { cookies } from "next/headers";
import {
  getDayUnlockCookie,
  isAdventDay,
  verifyDayPassword,
} from "../../lib/dayUnlock";
import type { AdventDay } from "../../lib/dayPasswords";
import { getCurrentAdventDay } from "../../lib/adventCalendar";

function isUnlockRequest(
  body: unknown,
): body is { day: AdventDay; password: string } {
  return (
    typeof body === "object" &&
    body !== null &&
    !Array.isArray(body) &&
    "day" in body &&
    "password" in body &&
    isAdventDay(body.day) &&
    typeof body.password === "string" &&
    body.password.length > 0 &&
    body.password.length <= 512
  );
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > 4096) {
    return Response.json({ error: "Die Anfrage ist zu groß." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Ungültige JSON-Anfrage." }, { status: 400 });
  }

  if (!isUnlockRequest(body)) {
    return Response.json(
      { error: "Ungültige Türchen- oder Passworteingabe." },
      { status: 400 },
    );
  }

  if (getCurrentAdventDay() < body.day) {
    return Response.json(
      { error: "Dieses Türchen ist noch nicht verfügbar." },
      { status: 403 },
    );
  }

  if (!verifyDayPassword(body.day, body.password)) {
    return Response.json({ error: "Das Passwort ist falsch." }, { status: 401 });
  }

  const cookie = getDayUnlockCookie(body.day);
  if (!cookie) {
    return Response.json(
      { error: "Für dieses Türchen ist kein Passwort eingerichtet." },
      { status: 500 },
    );
  }

  const cookieStore = await cookies();
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();
  const secureCookie =
    new URL(request.url).protocol === "https:" || forwardedProto === "https";
  cookieStore.set(cookie.name, cookie.value, {
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 31,
    path: "/",
    sameSite: "lax",
    secure: secureCookie,
  });

  return Response.json({ unlocked: true });
}
