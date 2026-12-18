import React from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import kkEvent from "../../shared/templates/kk-event.jsx";
import kkEventList from "../../shared/templates/kk-event-list.jsx";

// Sample text each template invents for a preview.
const TEMPLATES = [
  { name: "kk-event", template: kkEvent, samples: ["Repair Café Brønshøj"] },
  {
    name: "kk-event-list",
    template: kkEventList,
    samples: ["Repair Café Brønshøj"],
  },
];

const REAL_ID = "EXE-ID-0123456789abcdef0123456789abcdef";

// Build the slide with or without a feedData key.
const makeSlide = (name, executionId, feed) => {
  const slide = {
    executionId,
    content: {},
    mediaData: {},
    theme: { cssStyles: "" },
  };
  if (feed !== undefined) {
    slide.feedData = feed;
  }
  return slide;
};

beforeEach(() => {
  vi.useFakeTimers();
  // jsdom has no layout: give every element a size so the list has room for rows.
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(1000);
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1600);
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

const mount = (template, slide) => {
  const slideDone = vi.fn();
  const view = render(template.renderSlide(slide, 1, slideDone));
  return { slideDone, view };
};

describe.each(TEMPLATES)("$name", ({ name, template, samples }) => {
  it.each([
    ["null", null],
    ["[]", []],
  ])(
    "shows no sample and finishes once for feedData %s on a real screen",
    async (_label, feed) => {
      const { slideDone, view } = mount(
        template,
        makeSlide(name, REAL_ID, feed),
      );
      await act(async () => {
        await vi.advanceTimersByTimeAsync(5000);
      });
      for (const sample of samples) {
        expect(view.container.textContent).not.toContain(sample);
      }
      expect(slideDone).toHaveBeenCalledTimes(1);
    },
  );

  it("shows no sample for undefined feedData on a real screen", async () => {
    const { slideDone, view } = mount(
      template,
      makeSlide(name, REAL_ID, undefined),
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    for (const sample of samples) {
      expect(view.container.textContent).not.toContain(sample);
    }
    expect(slideDone).toHaveBeenCalledTimes(1);
  });

  it.each(["EXE-ID-PREVIEW", "SLIDE_ID"])(
    "shows the sample for undefined feedData with id %s",
    async (id) => {
      const { view } = mount(template, makeSlide(name, id, undefined));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(100);
      });
      for (const sample of samples) {
        expect(view.container.textContent).toContain(sample);
      }
    },
  );

  it("shows the free wording for a free event without price text", async () => {
    const { view } = mount(
      template,
      makeSlide(name, REAL_ID, [
        {
          id: "free-1",
          title: "Koncert",
          startDate: "2026-06-22T16:00:00+02:00",
          price: { free: true },
        },
      ]),
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });
    expect(view.container.textContent).toContain("Gratis");
  });

  it("shows the time of day after kl.", async () => {
    const { view } = mount(
      template,
      makeSlide(name, REAL_ID, [
        {
          id: "time-1",
          title: "Koncert",
          startDate: "2026-06-22T16:00:00+02:00",
          endDate: "2026-06-22T19:00:00+02:00",
        },
      ]),
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });
    expect(view.container.textContent).toContain("kl. 16:00 – 19:00");
  });

  it("shows no sample for null feedData in a preview", async () => {
    const { view } = mount(template, makeSlide(name, "EXE-ID-PREVIEW", null));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });
    for (const sample of samples) {
      expect(view.container.textContent).not.toContain(sample);
    }
  });
});

describe("kk-event-list title", () => {
  it("shows Det sker when the slide sets no title", async () => {
    const { view } = mount(
      kkEventList,
      makeSlide("kk-event-list", REAL_ID, []),
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });
    expect(
      view.container.querySelector(".kk-event-list-title").textContent,
    ).toBe("Det sker");
  });
});

describe("kk-event price row", () => {
  it("renders no price row for an event without a price", async () => {
    const { view } = mount(
      kkEvent,
      makeSlide("kk-event", REAL_ID, [
        {
          id: "p-1",
          title: "Foredrag",
          startDate: "2026-06-22T16:00:00+02:00",
        },
      ]),
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });
    expect(view.container.textContent).toContain("Foredrag");
    expect(view.container.querySelector(".kk-event-row-price")).toBeNull();
  });
});
