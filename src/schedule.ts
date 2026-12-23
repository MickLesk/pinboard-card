/** Time windows for page visibility, countdowns and calendar agendas: the date arithmetic behind them, without the DOM. */

export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

const DAY_MS = 24 * 3600 * 1000;
const HOUR_MS = 3600 * 1000;
const MINUTE_MS = 60 * 1000;
const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
const CLOCK = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/;

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function dayDiff(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_MS);
}

/** "07:00", "7:30" or "07:00:00" (as the time selector writes it) as minutes after midnight. */
export function parseClock(value: string | undefined): number | null {
  const match = CLOCK.exec(String(value ?? "").trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 24 || minutes > 59 || (hours === 24 && minutes > 0)) return null;
  return hours * 60 + minutes;
}

/** Day names in any case, and the full English names, become the short ids; anything else is dropped. */
export function normalizeWeekdays(value: unknown): Weekday[] {
  const list = Array.isArray(value) ? value : typeof value === "string" ? value.split(/[,\s]+/) : [];
  const out: Weekday[] = [];
  for (const raw of list) {
    const id = String(raw).trim().toLowerCase().slice(0, 3) as Weekday;
    if ((WEEKDAYS as readonly string[]).includes(id) && !out.includes(id)) out.push(id);
  }
  return out;
}

export function weekdayOf(date: Date): Weekday {
  return WEEKDAYS[(date.getDay() + 6) % 7];
}

export interface TimeWindow {
  weekdays?: Weekday[];
  after?: string;
  before?: string;
}

export function hasTimeWindow(window: TimeWindow): boolean {
  return Boolean(window.weekdays?.length) || parseClock(window.after) !== null || parseClock(window.before) !== null;
}

/**
 * True while `now` is on one of the weekdays and between `after` (inclusive) and `before` (exclusive).
 * A window whose `after` is later than its `before` runs over midnight: 22:00 to 06:00.
 */
export function timeWindowHolds(window: TimeWindow, now = new Date()): boolean {
  if (window.weekdays?.length && !window.weekdays.includes(weekdayOf(now))) return false;
  const after = parseClock(window.after);
  const before = parseClock(window.before);
  const minutes = now.getHours() * 60 + now.getMinutes();
  if (after !== null && before !== null) {
    if (after <= before) return minutes >= after && minutes < before;
    return minutes >= after || minutes < before;
  }
  if (after !== null) return minutes >= after;
  if (before !== null) return minutes < before;
  return true;
}

export interface Moment {
  date: Date;
  /** A bare day ("2026-12-24") rather than a point in time. */
  allDay: boolean;
}

/** "2026-12-24", "2026-12-24 07:00", "2026-12-24 07:00:00" (input_datetime) or ISO 8601 with a zone (timestamp sensors). */
export function parseMoment(value: string | undefined): Moment | null {
  const text = String(value ?? "").trim();
  if (!text) return null;
  const day = DATE_ONLY.exec(text);
  if (day) {
    const date = new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3]));
    return Number.isNaN(date.getTime()) ? null : { date, allDay: true };
  }
  if (!/^\d{4}-\d{2}-\d{2}[T ]\d{1,2}:\d{2}/.test(text)) return null;
  const date = new Date(text.replace(" ", "T"));
  return Number.isNaN(date.getTime()) ? null : { date, allDay: false };
}

/** The next time a yearly date comes round: today counts for days, a time already passed today does not. */
export function nextYearly(moment: Moment, now = new Date()): Moment {
  const { date, allDay } = moment;
  const at = (year: number) => {
    // 29 February falls back to 28 February in other years.
    const lastDay = new Date(year, date.getMonth() + 1, 0).getDate();
    return new Date(year, date.getMonth(), Math.min(date.getDate(), lastDay), date.getHours(), date.getMinutes(), date.getSeconds());
  };
  let next = at(now.getFullYear());
  const passed = allDay ? startOfDay(next).getTime() < startOfDay(now).getTime() : next.getTime() < now.getTime();
  if (passed) next = at(now.getFullYear() + 1);
  return { date: next, allDay };
}

export type CountdownUnit = "day" | "hour" | "minute";

export interface Countdown {
  /** Whole days, hours or minutes between now and the date. 0 means today (or now, for a time). */
  value: number;
  unit: CountdownUnit;
  past: boolean;
}

/**
 * Days for a bare date and for anything a day or more away; hours, then minutes as a time comes close.
 * Days count calendar days, so tomorrow morning is "1 day" even when it is only ten hours away.
 */
export function countdown(moment: Moment, now = new Date()): Countdown {
  if (moment.allDay) {
    const days = dayDiff(now, moment.date);
    return { value: Math.abs(days), unit: "day", past: days < 0 };
  }
  const diff = moment.date.getTime() - now.getTime();
  const abs = Math.abs(diff);
  const past = diff < 0;
  if (abs >= DAY_MS) return { value: Math.abs(dayDiff(now, moment.date)), unit: "day", past };
  if (abs >= HOUR_MS) return { value: Math.floor(abs / HOUR_MS), unit: "hour", past };
  // Counting down, the last minute still reads "1 minute"; "now" only once the time has come.
  const minutes = past ? Math.floor(abs / MINUTE_MS) : Math.ceil(abs / MINUTE_MS);
  return { value: minutes, unit: "minute", past: past && minutes > 0 };
}

export interface CalendarEvent {
  start: string;
  end: string;
  summary: string;
  description?: string;
  location?: string;
}

export interface AgendaEntry {
  summary: string;
  location: string;
  /** Which calendar the event comes from. */
  calendar: string;
  start: Date;
  end: Date;
  allDay: boolean;
  /** Began on an earlier day and is still going. */
  continued: boolean;
}

export interface AgendaDay {
  day: Date;
  events: AgendaEntry[];
}

/**
 * Events from one or more calendars, grouped by day from today, at most `days` days. Finished events drop out;
 * one that started before today is listed today. All-day events come first on their day, then by start time.
 */
export function buildAgenda(
  calendars: Array<{ calendar: string; events: CalendarEvent[] }>,
  days: number,
  now = new Date(),
): AgendaDay[] {
  const today = startOfDay(now);
  const limit = new Date(today.getFullYear(), today.getMonth(), today.getDate() + Math.max(1, days));
  const entries: Array<AgendaEntry & { day: Date }> = [];
  for (const { calendar, events } of calendars) {
    for (const event of events) {
      const start = parseMoment(event.start);
      if (!start) continue;
      const end = parseMoment(event.end) ?? start;
      const allDay = start.allDay;
      // All-day events end on the day after their last day.
      const endTime = end.date.getTime();
      if (allDay ? endTime <= today.getTime() : endTime <= now.getTime()) continue;
      if (start.date.getTime() >= limit.getTime()) continue;
      const continued = start.date.getTime() < today.getTime();
      entries.push({
        summary: event.summary ?? "",
        location: event.location ?? "",
        calendar,
        start: start.date,
        end: end.date,
        allDay,
        continued,
        day: continued ? today : startOfDay(start.date),
      });
    }
  }
  entries.sort(
    (a, b) =>
      a.day.getTime() - b.day.getTime() ||
      Number(b.allDay) - Number(a.allDay) ||
      a.start.getTime() - b.start.getTime() ||
      a.summary.localeCompare(b.summary),
  );
  const out: AgendaDay[] = [];
  for (const { day, ...entry } of entries) {
    const last = out[out.length - 1];
    if (last && last.day.getTime() === day.getTime()) last.events.push(entry);
    else out.push({ day, events: [entry] });
  }
  return out;
}

const pad = (value: number) => String(value).padStart(2, "0");

/** A local date and time with its UTC offset, as Home Assistant's datetime fields accept it. */
export function localIso(date: Date): string {
  const offset = -date.getTimezoneOffset();
  const sign = offset >= 0 ? "+" : "-";
  const abs = Math.abs(offset);
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}` +
    `${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`
  );
}
