import { expect, it, vi } from "vitest";
import { formatDate, formatMoment } from "./ui";

it("reuses UTC formatters across catalog and activity rows", ({
  onTestFinished,
}) => {
  const formatter = vi.spyOn(Intl, "DateTimeFormat");
  onTestFinished(() => formatter.mockRestore());
  for (let day = 10; day < 30; day++) {
    const value = `2030-03-${day}`;
    expect(formatDate(value)).toBe(`Mar ${day}, 2030`);
    expect(formatMoment(Date.parse(value))).toBe(
      `Mar ${day}, 2030, 12:00 AM UTC`,
    );
  }
  expect(formatter.mock.calls.length).toBeLessThanOrEqual(2);
});
