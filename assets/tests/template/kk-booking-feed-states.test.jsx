import React from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import kkBooking from "../../shared/templates/kk-booking.jsx";

// Sample text each template invents for a preview.
const TEMPLATES = [
  {
    name: "kk-booking",
    template: kkBooking,
    samples: ["Idrætspark", "Klub A"],
  },
];

const REAL_ID = "EXE-ID-0123456789abcdef0123456789abcdef";

// Build the slide with or without a feedData key. kk-booking's feed is { title, bookings }.
const makeSlide = (name, executionId, feed) => {
  const slide = {
    executionId,
    content: {},
    mediaData: {},
    theme: { cssStyles: "" },
  };
  if (feed !== undefined) {
    slide.feedData =
      feed === null || name !== "kk-booking" ? feed : { bookings: feed };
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
