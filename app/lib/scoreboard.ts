import "server-only";

import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import path from "node:path";

export type MatchPlayerInput = {
  name: string;
  score: number;
  place: number;
};

export type MatchSubmission = {
  matchId: string;
  day: number;
  players: MatchPlayerInput[];
};

export type ScoreboardEntry = {
  name: string;
  points: number;
  matchesPlayed: number;
  wins: number;
  bestScore: number;
};

export type MatchHistoryEntry = {
  id: string;
  day: number;
  playedAt: string;
  players: MatchPlayerInput[];
};

export type ScoreboardData = {
  rankings: ScoreboardEntry[];
  recentMatches: MatchHistoryEntry[];
};

type GlobalWithScoreboardDatabase = typeof globalThis & {
  scoreboardDatabase?: Database.Database;
};

type MatchHistoryRow = {
  id: string;
  day: number;
  playedAt: string;
  name: string;
  score: number;
  place: number;
};

const globalForScoreboard =
  globalThis as GlobalWithScoreboardDatabase;

function getDatabase() {
  if (globalForScoreboard.scoreboardDatabase) {
    return globalForScoreboard.scoreboardDatabase;
  }

  const filename =
    process.env.SCOREBOARD_DB_PATH ||
    path.join(process.cwd(), "data", "scoreboard.sqlite");
  mkdirSync(path.dirname(filename), { recursive: true });

  const database = new Database(filename);
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");
  database.exec(`
    CREATE TABLE IF NOT EXISTS matches (
      id TEXT PRIMARY KEY,
      day INTEGER NOT NULL CHECK (day BETWEEN 1 AND 24),
      played_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS match_players (
      match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
      position INTEGER NOT NULL,
      name TEXT NOT NULL,
      name_key TEXT NOT NULL,
      score INTEGER NOT NULL CHECK (score >= 0),
      place INTEGER NOT NULL CHECK (place > 0),
      PRIMARY KEY (match_id, position)
    );

    CREATE INDEX IF NOT EXISTS match_players_name_key_idx
      ON match_players(name_key);
  `);

  globalForScoreboard.scoreboardDatabase = database;
  return database;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseMatchSubmission(
  value: unknown,
): MatchSubmission | null {
  if (!isRecord(value)) return null;

  const { matchId, day, players: rawPlayers } = value;
  if (
    typeof matchId !== "string" ||
    !/^[a-f0-9]{32}$/.test(matchId) ||
    typeof day !== "number" ||
    !Number.isInteger(day) ||
    day < 1 ||
    day > 24 ||
    !Array.isArray(rawPlayers) ||
    rawPlayers.length < 1 ||
    rawPlayers.length > 4
  ) {
    return null;
  }

  const players: MatchPlayerInput[] = [];
  for (const rawPlayer of rawPlayers) {
    if (!isRecord(rawPlayer)) return null;

    const { name, score, place } = rawPlayer;
    if (
      typeof name !== "string" ||
      name.trim().length < 1 ||
      name.trim().length > 24 ||
      /[\u0000-\u001f\u007f]/.test(name) ||
      typeof score !== "number" ||
      !Number.isInteger(score) ||
      score < 0 ||
      score > 4500 ||
      typeof place !== "number" ||
      !Number.isInteger(place) ||
      place < 1 ||
      place > rawPlayers.length
    ) {
      return null;
    }

    players.push({ name: name.trim(), score, place });
  }

  const nameKeys = players.map((player) =>
    player.name.normalize("NFKC").toLocaleLowerCase("de-DE"),
  );
  if (new Set(nameKeys).size !== players.length) return null;

  return { matchId, day, players };
}

export function saveMatch(submission: MatchSubmission) {
  const database = getDatabase();
  const insertMatch = database.prepare<[string, number]>(
    "INSERT OR IGNORE INTO matches (id, day) VALUES (?, ?)",
  );
  const insertPlayer = database.prepare<
    [string, number, string, string, number, number]
  >(`
    INSERT INTO match_players
      (match_id, position, name, name_key, score, place)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const save = database.transaction((match: MatchSubmission) => {
    if (insertMatch.run(match.matchId, match.day).changes === 0) {
      return false;
    }

    match.players.forEach((player, position) => {
      insertPlayer.run(
        match.matchId,
        position,
        player.name,
        player.name.normalize("NFKC").toLocaleLowerCase("de-DE"),
        player.score,
        player.place,
      );
    });

    return true;
  });

  return save(submission);
}

export function getScoreboardData(): ScoreboardData {
  const database = getDatabase();
  const rankings = database
    .prepare<[], ScoreboardEntry>(`
      SELECT
        MAX(name) AS name,
        SUM(score) AS points,
        COUNT(DISTINCT match_id) AS matchesPlayed,
        SUM(CASE WHEN place = 1 THEN 1 ELSE 0 END) AS wins,
        MAX(score) AS bestScore
      FROM match_players
      GROUP BY name_key
      ORDER BY points DESC, wins DESC, matchesPlayed DESC, name COLLATE NOCASE
      LIMIT 100
    `)
    .all();

  const historyRows = database
    .prepare<[], MatchHistoryRow>(`
      SELECT
        m.id,
        m.day,
        m.played_at AS playedAt,
        p.name,
        p.score,
        p.place
      FROM matches AS m
      INNER JOIN match_players AS p ON p.match_id = m.id
      WHERE m.id IN (
        SELECT id FROM matches ORDER BY played_at DESC, id DESC LIMIT 50
      )
      ORDER BY m.played_at DESC, m.id DESC, p.place, p.position
    `)
    .all();

  const matches = new Map<string, MatchHistoryEntry>();
  for (const row of historyRows) {
    let match = matches.get(row.id);
    if (!match) {
      match = {
        id: row.id,
        day: row.day,
        playedAt: row.playedAt,
        players: [],
      };
      matches.set(row.id, match);
    }
    match.players.push({
      name: row.name,
      score: row.score,
      place: row.place,
    });
  }

  return { rankings, recentMatches: [...matches.values()] };
}
