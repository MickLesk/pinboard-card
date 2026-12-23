// Time windows, countdowns and calendar agendas, bundled on the fly like the QR and time modules.
import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";

const load = async (file) => {
  const bundled = await build({
    entryPoints: [new URL(`../src/${file}`, import.meta.url).pathname],
    bundle: true,
    format: "esm",
    write: false,
    platform: "neutral",
    define: { __VERSION__: '"test"' },
  });
  return import(`data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString("base64")}`);
};
const { buildAgenda, countdown, nextYearly, normalizeWeekdays, parseClock, parseMoment, timeWindowHolds } = await load("schedule.ts");
const { conditionsHold, normalizeConfig } = await load("config.ts");

const at = (day, hours, minutes = 0) => new Date(2026, 11, day, hours, minutes); // December 2026, local time
// 23 December 2026 is a Wednesday.

test("clock times and weekdays are read leniently", () => {
  assert.equal(parseClock("07:30"), 450);
  assert.equal(parseClock("7:05"), 425);
  assert.equal(parseClock("07:30:00"), 450);
  assert.equal(parseClock("24:00"), 1440);
  assert.equal(parseClock("25:00"), null);
  assert.equal(parseClock("noon"), null);
  assert.deepEqual(normalizeWeekdays(["Monday", "TUE", "sat", "holiday", "mon"]), ["mon", "tue", "sat"]);
  assert.deepEqual(normalizeWeekdays("mon, fri"), ["mon", "fri"]);
});

test("time windows hold on their days and between their times, also over midnight", () => {
  const mornings = { weekdays: ["mon", "tue", "wed", "thu", "fri"], after: "06:30", before: "09:00" };
  assert.equal(timeWindowHolds(mornings, at(23, 7)), true);
  assert.equal(timeWindowHolds(mornings, at(23, 6, 29)), false);
  assert.equal(timeWindowHolds(mornings, at(23, 9, 0)), false); // before is exclusive
  assert.equal(timeWindowHolds(mornings, at(26, 7)), false); // Saturday
  const nights = { after: "22:00", before: "06:00" };
  assert.equal(timeWindowHolds(nights, at(23, 23)), true);
  assert.equal(timeWindowHolds(nights, at(24, 5, 59)), true);
  assert.equal(timeWindowHolds(nights, at(24, 12)), false);
  assert.equal(timeWindowHolds({ after: "18:00" }, at(23, 18)), true);
  assert.equal(timeWindowHolds({ before: "18:00" }, at(23, 18)), false);
  assert.equal(timeWindowHolds({ weekdays: ["wed"] }, at(23, 3)), true);
});

test("visibility conditions combine time windows with entity states", () => {
  const states = { "binary_sensor.home": { state: "on", attributes: {} } };
  const config = normalizeConfig({
    type: "custom:pinboard-card",
    slides: [
      { note: "a", visible: { weekdays: ["wed"], after: "07:00", before: "09:00" } },
      { note: "b", visible: [{ entity: "binary_sensor.home", state: "on", after: "18:00" }] },
      { note: "c", visible: { after: "not a time" } },
    ],
  });
  const [a, b, c] = config.slides;
  assert.deepEqual(a.visible, [{ weekdays: ["wed"], after: "07:00", before: "09:00" }]);
  assert.equal(conditionsHold(a.visible, undefined, at(23, 8)), true); // no states yet: the time still counts
  assert.equal(conditionsHold(a.visible, states, at(24, 8)), false);
  assert.equal(conditionsHold(b.visible, states, at(23, 19)), true);
  assert.equal(conditionsHold(b.visible, states, at(23, 17)), false);
  assert.equal(conditionsHold(b.visible, { "binary_sensor.home": { state: "off", attributes: {} } }, at(23, 19)), false);
  assert.deepEqual(c.visible, []); // a condition with nothing readable left is dropped, not "never"
});

test("moments are dates, local times or zoned timestamps", () => {
  assert.deepEqual(parseMoment("2026-12-24"), { date: new Date(2026, 11, 24), allDay: true });
  assert.deepEqual(parseMoment("2026-12-24 18:00"), { date: new Date(2026, 11, 24, 18), allDay: false });
  assert.deepEqual(parseMoment("2026-12-24 18:00:00"), { date: new Date(2026, 11, 24, 18), allDay: false });
  assert.equal(parseMoment("2026-12-24T17:00:00+00:00").date.getTime(), Date.UTC(2026, 11, 24, 17));
  assert.equal(parseMoment("07:00:00"), null); // an input_datetime with only a time
  assert.equal(parseMoment("unknown"), null);
  assert.equal(parseMoment(""), null);
});

test("countdowns count calendar days, then hours and minutes as a time comes close", () => {
  const now = at(23, 15, 30);
  assert.deepEqual(countdown(parseMoment("2026-12-24"), now), { value: 1, unit: "day", past: false });
  assert.deepEqual(countdown(parseMoment("2026-12-23"), now), { value: 0, unit: "day", past: false });
  assert.deepEqual(countdown(parseMoment("2026-12-20"), now), { value: 3, unit: "day", past: true });
  assert.deepEqual(countdown(parseMoment("2027-01-04"), now), { value: 12, unit: "day", past: false });
  assert.deepEqual(countdown(parseMoment("2026-12-25 09:00"), now), { value: 2, unit: "day", past: false });
  assert.deepEqual(countdown(parseMoment("2026-12-23 18:45"), now), { value: 3, unit: "hour", past: false });
  assert.deepEqual(countdown(parseMoment("2026-12-23 15:30"), new Date(2026, 11, 23, 15, 29, 10)), { value: 1, unit: "minute", past: false });
  assert.deepEqual(countdown(parseMoment("2026-12-23 15:30"), new Date(2026, 11, 23, 15, 30, 20)), { value: 0, unit: "minute", past: false });
  assert.deepEqual(countdown(parseMoment("2026-12-23 12:00"), now), { value: 3, unit: "hour", past: true });
});

test("yearly countdowns go to the next anniversary; today still counts", () => {
  const now = at(23, 15);
  assert.deepEqual(nextYearly(parseMoment("2015-12-27"), now).date, new Date(2026, 11, 27));
  assert.deepEqual(nextYearly(parseMoment("2015-12-23"), now).date, new Date(2026, 11, 23));
  assert.deepEqual(nextYearly(parseMoment("2015-03-01"), now).date, new Date(2027, 2, 1));
  assert.deepEqual(nextYearly(parseMoment("2016-02-29"), now).date, new Date(2027, 1, 28));
  assert.deepEqual(nextYearly(parseMoment("2015-12-23 09:00"), now).date, new Date(2027, 11, 23, 9));
});

test("the agenda groups coming events by day and drops finished ones", () => {
  const now = at(23, 12);
  const days = buildAgenda(
    [
      {
        calendar: "calendar.family",
        events: [
          { start: "2026-12-23T09:00:00", end: "2026-12-23T10:00:00", summary: "Over" },
          { start: "2026-12-23T11:30:00", end: "2026-12-23T13:00:00", summary: "Lunch" },
          { start: "2026-12-22", end: "2026-12-25", summary: "Visit" },
          { start: "2026-12-24T18:00:00", end: "2026-12-24T20:00:00", summary: "Dinner" },
          { start: "2026-12-31T20:00:00", end: "2027-01-01T01:00:00", summary: "Too far" },
          { start: "garbage", end: "", summary: "Broken" },
        ],
      },
      { calendar: "calendar.waste", events: [{ start: "2026-12-24", end: "2026-12-25", summary: "Paper" }] },
    ],
    7,
    now,
  );
  assert.equal(days.length, 2);
  assert.deepEqual(days[0].day, new Date(2026, 11, 23));
  assert.deepEqual(days[0].events.map((e) => [e.summary, e.allDay, e.continued]), [["Visit", true, true], ["Lunch", false, false]]);
  assert.deepEqual(days[1].events.map((e) => [e.summary, e.calendar]), [["Paper", "calendar.waste"], ["Dinner", "calendar.family"]]);
  assert.deepEqual(buildAgenda([{ calendar: "c", events: [] }], 7, now), []);
});

test("calendar, countdown and suggestion options are normalized and stay with the note slide", () => {
  const config = normalizeConfig({
    type: "custom:pinboard-card",
    image: "/local/a.jpg",
    calendar_entity: "calendar.family",
    calendar_days: 400,
    countdown: "2026-12-24",
    countdown_repeat: "monthly",
    todo_suggestions: "Milk, Bread,, Milk",
  });
  const [picture, note] = config.slides;
  assert.equal(config.slides.length, 2);
  assert.deepEqual(picture.calendar_entity, []);
  assert.equal(picture.countdown, "");
  assert.deepEqual(note.calendar_entity, ["calendar.family"]);
  assert.equal(note.calendar_days, 62);
  assert.equal(note.countdown_repeat, "none");
  assert.deepEqual(note.todo_suggestions, ["Milk", "Bread"]);
  const only = normalizeConfig({ type: "custom:pinboard-card", countdown_entity: "input_datetime.trip" });
  assert.deepEqual(only.slides.map((s) => s.kind), ["note"]);
});
