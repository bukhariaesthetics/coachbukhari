// Pakistan is UTC+5 all year (no daylight saving), so a fixed offset is exact.
const PKT = 5 * 3600_000;
const DAY = 86_400_000;
const MIN = 60_000;

export type Hours = { weekday: number; start_min: number; end_min: number };
export type Range = { starts_at: string; ends_at: string };
export type Day = { date: string; slots: string[] };

export function buildSlots(o: {
  now: number;
  hours: Hours[];
  blocked: string[];
  taken: Range[];
  callMinutes: number;
  noticeHours: number;
  daysAhead: number;
}): Day[] {
  const earliest = o.now + o.noticeHours * 3600_000;
  const today = Math.floor((o.now + PKT) / DAY) * DAY; // PKT midnight, expressed as if UTC
  const taken = o.taken.map((t) => [Date.parse(t.starts_at), Date.parse(t.ends_at)]);
  const len = o.callMinutes * MIN;
  const days: Day[] = [];

  for (let i = 0; i <= o.daysAhead; i++) {
    const local = today + i * DAY;
    const date = new Date(local).toISOString().slice(0, 10);
    const h = o.hours.find((x) => x.weekday === new Date(local).getUTCDay());
    if (!h || o.blocked.includes(date)) continue;
    const slots: string[] = [];
    const close = local - PKT + h.end_min * MIN;
    for (let s = local - PKT + h.start_min * MIN; s + len <= close; s += len) {
      if (s < earliest) continue;
      if (taken.some(([a, b]) => s < b && s + len > a)) continue;
      slots.push(new Date(s).toISOString());
    }
    if (slots.length) days.push({ date, slots });
  }
  return days;
}

/** Accepts 03001234567, +92 300 1234567, 00923001234567 and overseas numbers. Returns digits, or null. */
export function normalisePhone(raw: string): string | null {
  const plus = raw.trim().startsWith("+");
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  else if (!plus && /^03\d{9}$/.test(d)) d = "92" + d.slice(1);
  else if (!plus && /^3\d{9}$/.test(d)) d = "92" + d;
  if (d.startsWith("92")) return /^923\d{9}$/.test(d) ? d : null;
  return /^[1-9]\d{9,14}$/.test(d) ? d : null;
}

const fmt = (o: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", ...o });
  return (iso: string) => f.format(new Date(iso));
};
export const fmtTime = fmt({ hour: "numeric", minute: "2-digit", hour12: true });
export const fmtDay = fmt({ weekday: "long", day: "numeric", month: "long" });
export const fmtPkr = (n: number) => `Rs ${n.toLocaleString("en-US")}`;
