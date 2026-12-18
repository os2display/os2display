import React from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import kkEvent from "../../shared/templates/kk-event.jsx";

const slide = {
  executionId: "EXE-ID-0123456789abcdef0123456789abcdef",
  content: { showLogo: true },
  mediaData: {},
  theme: { cssStyles: "", logo: { assets: { uri: "/media/theme-logo.svg" } } },
  feedData: [{ title: "Første begivenhed" }],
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

describe("kk-event with showLogo and no logo position or size", () => {
  it("draws the logo top right at size m and reserves the corner", async () => {
    const view = render(kkEvent.renderSlide(slide, 1, vi.fn()));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });
    const logo = view.container.querySelector(".template-kk-event .logo");
    expect(logo).not.toBeNull();
    expect(logo.getAttribute("src")).toBe("/media/theme-logo.svg");
    expect(logo.classList.contains("logo-position-top-right")).toBe(true);
    expect(logo.classList.contains("logo-size-m")).toBe(true);
    expect(
      view.container.querySelector(".template-kk-event").classList,
    ).toContain("has-logo-top");
  });
});
