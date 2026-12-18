import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  dateLabel,
  formatClock,
  formatDateTime,
  inZone,
  timeRangeLabel,
} from "../../shared/templates/kk-common/kk-time.js";
import { priceLabel } from "../../shared/templates/kk-common/kk-price.js";
import {
  clampText,
  positiveIntOr,
  urlHost,
} from "../../shared/templates/kk-common/kk-text.js";
import {
  regionScale,
  rootSizePx,
} from "../../shared/templates/kk-common/kk-fit.js";
import { themeLogoUrl } from "../../shared/templates/kk-common/kk-logo.js";
import useKkEventModel from "../../shared/templates/kk-event/useKkEventModel.js";
import useKkEventListModel, {
  mergeEvents,
} from "../../shared/templates/kk-event-list/useKkEventListModel.js";
import slideFixtures from "../../template/fixtures/slide-fixtures.js";

describe("kk-time formatDateTime", () => {
  it("renders a same-day event in Europe/Copenhagen, not the device zone", () => {
    expect(
      formatDateTime({
        startDate: "2026-06-22T14:00:00Z",
        endDate: "2026-06-22T17:00:00Z",
      }),
    ).toEqual({
      date: "Mandag d. 22. juni",
      time: "16:00 – 19:00",
    });
  });

  it("renders a same-day event without an end", () => {
    expect(formatDateTime({ startDate: "2026-06-22T16:00:00+02:00" })).toEqual({
      date: "Mandag d. 22. juni",
      time: "16:00",
    });
  });

  it("renders a multi-day event with the year on the end date", () => {
    expect(
      formatDateTime({
        startDate: "2026-06-22T10:00:00+02:00",
        endDate: "2026-06-24T10:00:00+02:00",
      }),
    ).toEqual({ date: "22. juni – 24. juni 2026", time: "" });
  });

  it("renders an all-day event as the date only, with no time", () => {
    expect(
      formatDateTime({
        startDate: "2026-06-22T00:00:00+02:00",
        endDate: "2026-06-22T23:59:00+02:00",
        allDay: true,
      }),
    ).toEqual({ date: "Mandag d. 22. juni", time: "" });
  });

  it("returns empty parts without a start date", () => {
    expect(formatDateTime({})).toEqual({ date: "", time: "" });
  });

  it("returns empty parts for an invalid start date", () => {
    expect(formatDateTime({ startDate: "not a date" })).toEqual({
      date: "",
      time: "",
    });
  });

  it("treats an invalid end date as no end date", () => {
    expect(
      formatDateTime({
        startDate: "2026-06-22T16:00:00+02:00",
        endDate: "garbage",
      }),
    ).toEqual({
      date: "Mandag d. 22. juni",
      time: "16:00",
    });
  });

  it("renders the spring DST change day (2026-03-29)", () => {
    expect(
      formatDateTime({
        startDate: "2026-03-29T00:30:00+01:00",
        endDate: "2026-03-29T04:30:00+02:00",
      }),
    ).toEqual({
      date: "Søndag d. 29. marts",
      time: "00:30 – 04:30",
    });
  });

  it("renders the autumn DST change day (2026-10-25)", () => {
    expect(
      formatDateTime({
        startDate: "2026-10-25T12:00:00+01:00",
      }),
    ).toEqual({
      date: "Søndag d. 25. oktober",
      time: "12:00",
    });
  });

  it("renders a multi-day event that crosses a year end", () => {
    expect(
      formatDateTime({
        startDate: "2026-12-30T10:00:00+01:00",
        endDate: "2027-01-02T10:00:00+01:00",
      }),
    ).toEqual({ date: "30. december – 2. januar 2027", time: "" });
  });
});

describe("kk-time labels", () => {
  it("dateLabel gives the day with d.", () => {
    expect(dateLabel("2025-06-22T16:00:00+02:00")).toBe("Søndag d. 22. juni");
  });

  it("dateLabel without d. gives the booking header form", () => {
    expect(dateLabel("2026-09-30T10:00:00+02:00", { withD: false })).toBe(
      "Onsdag 30. september",
    );
  });

  it("dateLabel is empty for an invalid value", () => {
    expect(dateLabel("nope")).toBe("");
  });

  it("timeRangeLabel gives the range", () => {
    expect(
      timeRangeLabel("2025-06-22T10:00:00+02:00", "2025-06-22T12:00:00+02:00"),
    ).toBe("10:00 – 12:00");
  });

  it("timeRangeLabel without an end gives the start only", () => {
    expect(timeRangeLabel("2025-06-22T10:00:00+02:00")).toBe("10:00");
  });
});

describe("kk-time zone helpers", () => {
  it("inZone reads an instant in Europe/Copenhagen", () => {
    const d = inZone("2026-06-22T14:00:00Z");
    expect(d.format("YYYY-MM-DD HH:mm")).toBe("2026-06-22 16:00");
  });

  it("inZone gives Danish day names", () => {
    expect(inZone("2026-06-22T14:00:00Z").format("dddd")).toBe("mandag");
  });

  it("inZone is null for an absent or invalid value", () => {
    expect(inZone(undefined)).toBeNull();
    expect(inZone("")).toBeNull();
    expect(inZone("not a date")).toBeNull();
  });

  it("formatClock gives HH:mm in Europe/Copenhagen", () => {
    expect(formatClock(Date.parse("2026-01-15T07:05:00Z"))).toBe("08:05");
    expect(formatClock(Date.parse("2026-07-15T07:05:00Z"))).toBe("09:05");
  });
});

describe("kk-price priceLabel", () => {
  const intl = { formatMessage: ({ defaultMessage }) => defaultMessage };

  it("falls back to Gratis for a free event without text", () => {
    expect(priceLabel({ free: true }, intl)).toBe("Gratis");
  });

  it("prefers the editor's wording, then the feed's text", () => {
    expect(
      priceLabel({ free: true, text: "Fri" }, intl, "Gratis for alle"),
    ).toBe("Gratis for alle");
    expect(priceLabel({ free: true, text: "Fri" }, intl)).toBe("Fri");
  });

  it("gives the text of a paid event and empty without a price", () => {
    expect(priceLabel({ free: false, text: "50 kr." }, intl)).toBe("50 kr.");
    expect(priceLabel(undefined, intl)).toBe("");
  });
});

describe("kk-text", () => {
  it("clamps at a word boundary with an ellipsis", () => {
    expect(clampText("one two three", 8)).toBe("one two…");
    expect(clampText("short", 10)).toBe("short");
  });

  it("keeps the whole text when the length is cleared", () => {
    expect(clampText("one two three", null)).toBe("one two three");
    expect(clampText("one two three", "")).toBe("one two three");
    expect(clampText("one two three", 0)).toBe("one two three");
  });

  it("falls back unless the value is a positive number", () => {
    expect(positiveIntOr(null, 220)).toBe(220);
    expect(positiveIntOr("", 220)).toBe(220);
    expect(positiveIntOr("abc", 220)).toBe(220);
    expect(positiveIntOr(0, 220)).toBe(220);
    expect(positiveIntOr(-3, 220)).toBe(220);
    expect(positiveIntOr("40", 220)).toBe(40);
    expect(positiveIntOr(7.9, 220)).toBe(7);
  });

  it("extracts the host of a url", () => {
    expect(urlHost("https://www.brugbyen.kk.dk/x")).toBe("brugbyen.kk.dk");
  });
});

describe("preview fixtures", () => {
  it("still lists the core fixtures", () => {
    expect(Array.isArray(slideFixtures)).toBe(true);
    expect(slideFixtures.map((f) => f.id)).toContain("book-review-0");
  });
});

describe("rootSizePx", () => {
  it("is 18px at the reference region and medium text", () => {
    expect(rootSizePx(1, "font-size-m")).toBe(18);
  });

  it("scales with the region and the editor's text size", () => {
    expect(rootSizePx(0.5, "font-size-xl")).toBe(13.5);
    expect(rootSizePx(2, "font-size-xs")).toBe(18);
  });

  it("treats an unknown or absent size as medium", () => {
    expect(rootSizePx(1, undefined)).toBe(18);
    expect(rootSizePx(1, "font-size-huge")).toBe(18);
  });
});

describe("regionScale", () => {
  it("is 1 for a 1080p screen in either orientation", () => {
    expect(regionScale(1920, 1080)).toBe(1);
    expect(regionScale(1080, 1920)).toBe(1);
  });

  it("follows the shorter side", () => {
    expect(regionScale(540, 2000)).toBe(0.5);
  });

  it("is 1 for an unmeasured region", () => {
    expect(regionScale(0, 0)).toBe(1);
    expect(regionScale(800, 0)).toBe(1);
  });
});

describe("themeLogoUrl", () => {
  const logo = { assets: { uri: "/media/logo.svg" } };

  it("returns the uri when the logo is shown", () => {
    expect(themeLogoUrl(logo, true)).toBe("/media/logo.svg");
  });

  it("returns an empty string when the logo is off", () => {
    expect(themeLogoUrl(logo, false)).toBe("");
  });

  it("returns an empty string when the theme has no logo uri", () => {
    expect(themeLogoUrl(undefined, true)).toBe("");
    expect(themeLogoUrl({ assets: {} }, true)).toBe("");
  });
});

describe("mergeEvents", () => {
  const ev = (id, startDate) => ({ id, startDate });
  const day22 = "2026-06-22T10:00:00+02:00";
  const day23 = "2026-06-23T10:00:00+02:00";
  const day24 = "2026-06-24T10:00:00+02:00";

  it("flattens one list per feed, de-duplicates by id and sorts by start", () => {
    const merged = mergeEvents([
      [ev("b", day23), ev("a", day22)],
      [ev("a", day22), ev("c", day24)],
    ]);
    expect(merged.map((e) => e.id)).toEqual(["a", "b", "c"]);
  });

  it("sorts an event without a start last", () => {
    const merged = mergeEvents([ev("x"), ev("a", day22)]);
    expect(merged.map((e) => e.id)).toEqual(["a", "x"]);
  });

  it("keeps the feed's order when asked", () => {
    const merged = mergeEvents([ev("b", day23), ev("a", day22)], 0, true);
    expect(merged.map((e) => e.id)).toEqual(["b", "a"]);
  });

  it("caps at maxEvents and ignores non-objects", () => {
    const merged = mergeEvents([null, "x", ev("a", day22), ev("b", day23)], 1);
    expect(merged.map((e) => e.id)).toEqual(["a"]);
  });
});

describe("useKkEventListModel", () => {
  const model = (content) =>
    renderHook(() =>
      useKkEventListModel({
        slide: { executionId: "EXE-ID-0123", feedData: [] },
        content,
        run: 0,
        slideDone: () => {},
      }),
    ).result.current;

  it("maxEvents null keeps 12", () => {
    expect(model({ maxEvents: null }).settings.maxEvents).toBe(12);
  });

  it("keeps an editor's maxEvents", () => {
    expect(model({ maxEvents: 5 }).settings.maxEvents).toBe(5);
  });
});

describe("useKkEventModel", () => {
  const model = (content) =>
    renderHook(() =>
      useKkEventModel({
        slide: { executionId: "EXE-ID-0123", feedData: [] },
        content,
        run: 0,
        slideDone: () => {},
      }),
    ).result.current;

  it("descriptionMaxLength null keeps 220", () => {
    expect(
      model({ descriptionMaxLength: null }).settings.descriptionMaxLength,
    ).toBe(220);
  });
});
