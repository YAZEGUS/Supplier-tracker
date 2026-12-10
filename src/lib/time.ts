export const WEEKDAYS_SHORT = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
export const WEEKDAYS_LONG = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"];
const WD_MAP: Record<string, number> = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };

export interface ZonedParts { year: number; month: number; day: number; hour: number; minute: number; second: number; weekday: number }

export function getParts(date: Date, tz: string): ZonedParts {
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric",
    hour: "numeric", minute: "numeric", second: "numeric", weekday: "short",
  });
  const p: Record<string, string> = {};
  for (const x of f.formatToParts(date)) p[x.type] = x.value;
  return {
    year: +p.year, month: +p.month, day: +p.day, hour: +p.hour % 24, minute: +p.minute, second: +p.second,
    weekday: WD_MAP[p.weekday],
  };
}
export const minutesOfDay = (d: Date, tz: string) => { const p = getParts(d, tz); return p.hour * 60 + p.minute; };
export const dateKey = (d: Date, tz: string) => { const p = getParts(d, tz); return `${p.year}-${p.month}-${p.day}`; };
export const formatMinutes = (m: number) => {
  const v = Math.max(0, Math.round(m));
  return `${String(Math.floor(v / 60) % 24).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`;
};

function offsetMs(date: Date, tz: string) {
  const p = getParts(date, tz);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(date.getTime() / 1000) * 1000;
}
/** "2026-03-02T10:25" (локальное время в tz) → Date (UTC) */
export function zonedLocalToDate(local: string, tz: string): Date {
  const [d, t] = local.split("T");
  const [y, m, da] = d.split("-").map(Number);
  const [h, mi] = t.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, da, h, mi);
  const first = guess - offsetMs(new Date(guess), tz);
  return new Date(guess - offsetMs(new Date(first), tz));
}
/** Date → значение для <input type="datetime-local"> в tz */
export function toLocalInputValue(date: Date, tz: string): string {
  const p = getParts(date, tz);
  const z = (n: number) => String(n).padStart(2, "0");
  return `${p.year}-${z(p.month)}-${z(p.day)}T${z(p.hour)}:${z(p.minute)}`;
}
export function formatDateTime(iso: string, tz: string): string {
  return new Date(iso).toLocaleString("ru-RU", {
    timeZone: tz, weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
  });
}
export const APP_TZ = process.env.NEXT_PUBLIC_APP_TIMEZONE || "UTC";
