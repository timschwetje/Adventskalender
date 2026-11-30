import { connection } from "next/server";
import {
  getScoreboardData,
  parseMatchSubmission,
  saveMatch,
} from "../../lib/scoreboard";

export async function GET() {
  await connection();
  return Response.json(getScoreboardData(), {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > 8192) {
    return Response.json({ error: "Die Anfrage ist zu groß." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Ungültige JSON-Anfrage." }, { status: 400 });
  }

  const submission = parseMatchSubmission(body);
  if (!submission) {
    return Response.json(
      { error: "Der Spielstand enthält ungültige Daten." },
      { status: 400 },
    );
  }

  try {
    const created = saveMatch(submission);
    return Response.json(
      { saved: true, duplicate: !created },
      { status: created ? 201 : 200 },
    );
  } catch (error) {
    console.error("Could not save completed match:", error);
    return Response.json(
      { error: "Der Spielstand konnte nicht gespeichert werden." },
      { status: 500 },
    );
  }
}
