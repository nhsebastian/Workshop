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
