import test from "node:test";
import assert from "node:assert/strict";
import { buildSlots, normalisePhone, fmtTime } from "../lib/slots.ts";

// Monday 4 Jan 2027, 00:30 in Pakistan (still Sunday in UTC).
const now = Date.parse("2027-01-03T19:30:00Z");
const base = {
  now, blocked: [], taken: [], callMinutes: 30, noticeHours: 0, daysAhead: 0,
  hours: [{ weekday: 1, start_min: 18 * 60, end_min: 20 * 60 }],
};

test("uses the Pakistan weekday and clock, not UTC", () => {
  const [d] = buildSlots(base);
  assert.equal(d.date, "2027-01-04");
  assert.equal(d.slots.length, 4);
  assert.equal(d.slots[0], "2027-01-04T13:00:00.000Z");
  assert.match(fmtTime(d.slots[0]), /6:00\s?pm/i);
});
test("removes anything overlapping an existing booking", () => {
  const taken = [{ starts_at: "2027-01-04T13:15:00Z", ends_at: "2027-01-04T13:45:00Z" }];
  assert.deepEqual(buildSlots({ ...base, taken })[0].slots,
    ["2027-01-04T14:00:00.000Z", "2027-01-04T14:30:00.000Z"]);
});
test("respects notice, blocked dates and closing time", () => {
  assert.equal(buildSlots({ ...base, noticeHours: 18 })[0].slots.length, 3);
  assert.deepEqual(buildSlots({ ...base, blocked: ["2027-01-04"] }), []);
  assert.equal(buildSlots({ ...base, callMinutes: 50 })[0].slots.length, 2);
});
test("normalises phone numbers", () => {
  for (const p of ["03001234567", "+92 300 1234567", "0092-300-1234567", "3001234567"])
    assert.equal(normalisePhone(p), "923001234567");
  assert.equal(normalisePhone("+44 7700 900123"), "447700900123");
  for (const p of ["0300123", "+92 21 1234567", "hello", ""]) assert.equal(normalisePhone(p), null);
});
