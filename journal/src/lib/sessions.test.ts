import { describe, it, expect } from "vitest";
import { createSession } from "./sessions";

describe("createSession", () => {
  it("returns a well-formed Session with provided fields", () => {
    const s = createSession({
      date: "2026-05-12",
      game: "Valorant",
      rank: "Diamond 2",
      sessionMinutes: 90,
      mood: "Locked in",
      focusAreas: ["Aim", "Comms"],
      notes: "Warmed up with aim trainer, then comp.",
    });

    expect(s.id).toMatch(/.+/);
    expect(s.date).toBe("2026-05-12");
    expect(s.game).toBe("Valorant");
    expect(s.rank).toBe("Diamond 2");
    expect(s.sessionMinutes).toBe(90);
    expect(s.mood).toBe("Locked in");
    expect(s.focusAreas).toEqual(["Aim", "Comms"]);
    expect(s.notes).toContain("aim trainer");
  });

  it("fills defaults when optional fields are omitted", () => {
    const s = createSession({
      game: "CS2",
      sessionMinutes: 45,
      notes: "Quick session.",
    });

    expect(s.id).toMatch(/.+/);
    expect(s.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(s.rank).toBe("");
    expect(s.mood).toBe("Solid");
    expect(s.focusAreas).toEqual([]);
  });
});
