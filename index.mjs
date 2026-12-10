/** Offline demo only. Event fields are trusted mock inputs, not credentials. */
const complete = new Set(["complete", "expired", "cancelled"]);
const exampleOrigin = "https://handoff.example.invalid";

export function parseDemoRoute(raw) {
  try {
    const u = new URL(raw);
    if (u.origin !== exampleOrigin || u.pathname !== "/demo" || u.username ||
        u.password || u.hash || [...u.searchParams].length !== 1) return null;
    const token = u.searchParams.get("ticket");
    return /^demo-[a-z0-9]{3,20}$/.test(token ?? "") ? token : null;
  } catch { return null; }
}

export function beginDemo({ ticket, expectedProfile, expiresAt }, now) {
  if (!/^demo-[a-z0-9]{3,20}$/.test(ticket) ||
      !/^profile-[a-z0-9]{1,20}$/.test(expectedProfile) ||
      !Number.isSafeInteger(now) || now < 0 ||
      !Number.isSafeInteger(expiresAt) || expiresAt <= now) {
    throw new TypeError("invalid demo request");
  }
  return { ticket, expectedProfile, expiresAt, phase: "pending", effect: null };
}

/** Return a new snapshot; no I/O, launch, login, storage, or device pairing. */
export function updateDemo(state, event, now) {
  if (!Number.isSafeInteger(now) || now < 0) throw new TypeError("invalid clock");
  if (complete.has(state.phase)) return { ...state, effect: null };
  const done = phase => ({ ticket: null, expectedProfile: null, expiresAt: null, phase, effect: null });
  if (now >= state.expiresAt) return done("expired");
  if (event.type === "cancel") return done("cancelled");
  if (event.type !== "resume" && event.type !== "confirm") throw new TypeError("unknown event");
  if (event.appAvailable !== true) return { ...state, effect: "show-install-option" };
  if (!event.profile) return { ...state, effect: "ask-to-sign-in" };
  if (event.profile !== state.expectedProfile) return { ...state, effect: "ask-to-switch-profile" };
  if (event.type !== "confirm") return { ...state, effect: "ask-to-confirm" };
  return done("complete");
}
