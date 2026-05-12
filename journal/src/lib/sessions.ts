import type { NewSessionInput, Session } from "./types";

const todayISO = (): string => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

export const createSession = (input: NewSessionInput): Session => ({
  id: crypto.randomUUID(),
  date: input.date ?? todayISO(),
  game: input.game,
  rank: input.rank ?? "",
  sessionMinutes: input.sessionMinutes,
  mood: input.mood ?? "Solid",
  focusAreas: input.focusAreas ?? [],
  notes: input.notes,
});

export const listSessions = (sessions: Session[]): Session[] =>
  [...sessions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

export const seedSessions = (): Session[] => [
  createSession({
    date: "2026-05-10",
    game: "Valorant",
    rank: "Immortal 1",
    sessionMinutes: 120,
    mood: "Locked in",
    focusAreas: ["Aim", "Comms"],
    notes:
      "Aim trainer 15m, then 4 comp games. Comms were sharp — keep calling enemy economy after each round.",
  }),
  createSession({
    date: "2026-05-11",
    game: "League of Legends",
    rank: "Diamond 2",
    sessionMinutes: 90,
    mood: "Flat",
    focusAreas: ["Macro", "VOD review"],
    notes:
      "Watched 2 VODs of jungle pathing. Solo queue felt slow — need to ping objectives 10s earlier.",
  }),
  createSession({
    date: "2026-05-12",
    game: "CS2",
    rank: "Faceit 9",
    sessionMinutes: 75,
    mood: "Tilted",
    focusAreas: ["Mental", "Positioning"],
    notes:
      "Lost 3 in a row on Mirage. Forcing entry too often — slow it down, hold for utility.",
  }),
];
