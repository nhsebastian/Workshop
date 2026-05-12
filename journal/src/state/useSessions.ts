import { useState } from "react";
import type { NewSessionInput, Session } from "../lib/types";
import { createSession, listSessions, seedSessions } from "../lib/sessions";

export const useSessions = () => {
  const [sessions, setSessions] = useState<Session[]>(() => seedSessions());

  const addSession = (input: NewSessionInput) => {
    setSessions((prev) => [createSession(input), ...prev]);
  };

  return { sessions: listSessions(sessions), addSession };
};
