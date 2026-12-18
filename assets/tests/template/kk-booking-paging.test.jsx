import React from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import kkBooking from "../../shared/templates/kk-booking.jsx";

const ROWS_PER_PAGE = 9;
const ROW_HEIGHT = 100;
const BODY_BOTTOM = ROWS_PER_PAGE * ROW_HEIGHT;

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(1000);
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1600);
  // jsdom has no layout: the body ends after 9 rows of 100px.
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    function rect() {
      if (this.matches("[data-paged-row]")) {
        const rows = [...document.querySelectorAll("[data-paged-row]")];
        const bottom = (rows.indexOf(this) + 1) * ROW_HEIGHT;
        return { top: bottom - ROW_HEIGHT, bottom, height: ROW_HEIGHT };
      }
      return { top: 0, bottom: BODY_BOTTOM, height: BODY_BOTTOM };
    },
  );
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const makeSlide = () => {
  const nowSec = Math.floor(Date.now() / 1000);
  const booking = (index, start, end) => ({
    bookingcode: `B${index}`,
    startTime: start,
    endTime: end,
    facility: `Hal ${index}X`,
    activity: "Aktivitet",
    bookingBy: "Forening",
  });
  const ongoing = Array.from({ length: 30 }, (_, i) =>
    booking(i, nowSec - 3600, nowSec + 7200),
  );
  const later = Array.from({ length: 195 }, (_, i) =>
    booking(30 + i, nowSec + 3600, nowSec + 7200),
  );
  return {
    executionId: "EXE-ID-0123456789abcdef0123456789abcdef",
    content: { duration: 1000 },
    mediaData: {},
    theme: { cssStyles: "" },
    feedData: { bookings: [...ongoing, ...later] },
  };
};

describe("kk-booking paging of ongoing and later rows", () => {
  it("pages 30 ongoing and 195 later rows into 25 pages, each row once", async () => {
    const { container } = render(
      kkBooking.renderSlide(makeSlide(), 1, vi.fn()),
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    const pageText = () =>
      container.querySelector(".kk-booking-page").textContent;
    expect(pageText()).toContain("1/25");

    const seen = [];
    for (let page = 0; page < 25; page += 1) {
      const rows = [...container.querySelectorAll(".kk-booking-row")];
      expect(rows.length).toBeLessThanOrEqual(ROWS_PER_PAGE);
      rows.forEach((row) => seen.push(row.textContent.match(/Hal (\d+)X/)[1]));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(1000);
      });
    }
    expect(seen).toHaveLength(225);
    expect(new Set(seen).size).toBe(225);
  });
});
