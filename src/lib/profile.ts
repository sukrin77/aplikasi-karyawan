import { db } from "./db";
import type { AuthUser } from "./auth";
import type { ProfileRow } from "./types";

/** Loads the signed-in employee's profile, creating an empty one on first visit. */
export async function ensureProfile(user: AuthUser): Promise<ProfileRow> {
  const existing = await db.list("profiles", { mine: true, limit: 1 });
  const first = (existing as ProfileRow[])[0];
  if (first) return first;

  const created = await db.add("profiles", {
    name: user.name || user.email.split("@")[0],
    email: user.email,
    position: "",
    department: "",
    employee_code: "",
  });
  return created as ProfileRow;
}
