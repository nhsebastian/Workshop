export const GAMES = [
  "Valorant",
  "League of Legends",
  "CS2",
  "Dota 2",
  "Rocket League",
  "Other",
] as const;
export type Game = (typeof GAMES)[number];

export const MOODS = ["Locked in", "Solid", "Flat", "Tilted"] as const;
export type Mood = (typeof MOODS)[number];

export const FOCUS_AREAS = [
  "Aim",
  "Positioning",
  "Comms",
  "Macro",
  "Mental",
  "VOD review",
  "Warmup",
  "Other",
] as const;
export type FocusArea = (typeof FOCUS_AREAS)[number];

export type Session = {
  id: string;
  date: string; // YYYY-MM-DD
  game: Game;
  rank: string;
  sessionMinutes: number;
  mood: Mood;
  focusAreas: FocusArea[];
  notes: string;
};

export type NewSessionInput = {
  date?: string;
  game: Game;
  rank?: string;
  sessionMinutes: number;
  mood?: Mood;
  focusAreas?: FocusArea[];
  notes: string;
};
