import React from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import kkEvent from "../../shared/templates/kk-event.jsx";

const REAL_ID = "EXE-ID-0123456789abcdef0123456789abcdef";

const slide = {
  executionId: REAL_ID,
  content: {},
  mediaData: {},
  theme: { cssStyles: "" },
  feedData: [{ title: "Første begivenhed" }, { title: "Anden begivenhed" }],
};

beforeEach(() => {
  vi.useFakeTimers();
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

describe("kk-event with no duration set", () => {
  it("keeps the first event until 15 s and then shows the second", async () => {
    const view = render(kkEvent.renderSlide(slide, 1, vi.fn()));
    const text = () => view.container.textContent;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });
    expect(text()).toContain("Første begivenhed");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(12000);
    });
    expect(text()).toContain("Første begivenhed");
    expect(text()).not.toContain("Anden begivenhed");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3500);
    });
    expect(text()).toContain("Anden begivenhed");
  });
});
