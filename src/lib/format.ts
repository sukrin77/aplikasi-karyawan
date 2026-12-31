export const WORK_START = "08:00";
export const WORK_END = "17:00";
export const LATE_AFTER = "08:15";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function dateKey(d: Date = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function monthKey(d: Date = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

export function timeKey(d: Date = new Date()) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function clockText(d: Date) {
  return d.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function todayLabel(d: Date = new Date()) {
  return d.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function shortDate(key: string) {
  const parts = key.split("-").map(Number);
  if (parts.length < 3 || parts.some(Number.isNaN)) return key;
  return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function weekdayOf(key: string) {
  const parts = key.split("-").map(Number);
  if (parts.length < 3 || parts.some(Number.isNaN)) return "";
  return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString("id-ID", {
    weekday: "long",
  });
}

export function monthLabel(key: string) {
  const parts = key.split("-").map(Number);
  if (parts.length < 2 || parts.some(Number.isNaN)) return key;
  return new Date(parts[0], parts[1] - 1, 1).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
}

/** Minutes between two "HH:MM" strings (end before start counts as 0). */
export function minutesBetween(start?: string | null, end?: string | null) {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) return 0;
  const diff = eh * 60 + em - (sh * 60 + sm);
  return diff > 0 ? diff : 0;
}

export function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} mnt`;
  return `${h} j ${pad(m)} mnt`;
}

export function initials(name?: string | null) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p.charAt(0).toUpperCase()).join("") || "?";
}

export function byDateDesc(a: { date?: string; created_at?: string }, b: { date?: string; created_at?: string }) {
  const ad = a.date || a.created_at || "";
  const bd = b.date || b.created_at || "";
  return bd.localeCompare(ad);
}
