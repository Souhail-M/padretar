import { expect, test } from "vitest";
import { weekNumber } from "./day";

test("weekNumber is the ISO week of a Monday", () => {
  expect(weekNumber("2026-08-03")).toBe(32);
  expect(weekNumber("2026-12-07")).toBe(50);
  expect(weekNumber("2026-12-28")).toBe(53);
  expect(weekNumber("2025-12-29")).toBe(1);
  expect(weekNumber("2027-01-04")).toBe(1);
});
