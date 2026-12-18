import React, { useRef } from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import useRegion from "../../shared/templates/kk-common/useRegion.js";
import useCrossFade from "../../shared/templates/kk-common/useCrossFade.js";
import { useQrDataUrl } from "../../shared/templates/kk-common/kk-qr.js";
import useFontEpoch from "../../shared/templates/kk-common/useFontEpoch.js";

let observers;
let fontsResolve;

beforeEach(() => {
  observers = [];
  globalThis.ResizeObserver = class {
    constructor(cb) {
      this.cb = cb;
      observers.push(this);
    }
    observe() {}
    disconnect() {}
  };
  const ready = new Promise((resolve) => {
    fontsResolve = resolve;
  });
  Object.defineProperty(document, "fonts", {
    value: { ready },
    configurable: true,
  });
});

afterEach(() => {
  cleanup();
  delete document.fonts;
});

function Region({ options, box }) {
  const ref = useRef(null);
  const region = useRegion(ref, options);
  return (
    <div
      ref={(el) => {
        ref.current = el;
        if (el) {
          el.getBoundingClientRect = () => ({
            width: box.rect[0],
            height: box.rect[1],
          });
          Object.defineProperty(el, "clientWidth", {
            value: box.client[0],
            configurable: true,
          });
          Object.defineProperty(el, "clientHeight", {
            value: box.client[1],
            configurable: true,
          });
        }
      }}
      data-out={JSON.stringify(region)}
    />
  );
}

const out = (container) => JSON.parse(container.firstChild.dataset.out);

describe("useRegion", () => {
  it("reports the bounding rect size and a horizontal orientation", () => {
    const box = { rect: [800, 400], client: [10, 10] };
    const { container } = render(<Region box={box} />);
    // The ref callback runs before the effect, so the first effect reads the box.
    expect(out(container)).toEqual({
      width: 800,
      height: 400,
      orientation: "horizontal",
    });
  });

  it("reports vertical for a tall region and follows a resize", () => {
    const box = { rect: [300, 600], client: [10, 10] };
    const { container } = render(<Region box={box} />);
    expect(out(container).orientation).toBe("vertical");
    box.rect = [900, 450];
    act(() => observers[0].cb());
    expect(out(container)).toEqual({
      width: 900,
      height: 450,
      orientation: "horizontal",
    });
  });

  it("reads clientWidth and clientHeight with client: true", () => {
    const box = { rect: [10, 10], client: [320, 640] };
    const { container } = render(
      <Region box={box} options={{ client: true }} />,
    );
    expect(out(container)).toEqual({
      width: 320,
      height: 640,
      orientation: "vertical",
    });
  });
});

function Epoch({ css }) {
  return <div data-epoch={useFontEpoch(css)} />;
}

describe("useFontEpoch", () => {
  it("starts at 0 and bumps once the fonts are ready", async () => {
    const { container } = render(<Epoch css="a" />);
    expect(container.firstChild.dataset.epoch).toBe("0");
    await act(async () => {
      fontsResolve();
    });
    expect(container.firstChild.dataset.epoch).toBe("1");
  });

  it("does not bump after unmount", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container, unmount } = render(<Epoch css="a" />);
    unmount();
    await act(async () => {
      fontsResolve();
    });
    expect(container.firstChild).toBeNull();
    expect(spy).not.toHaveBeenCalled();
  });
});

function Fade(props) {
  return <div data-show={String(useCrossFade(props))} />;
}
const shown = (container) => container.firstChild.dataset.show;

describe("useCrossFade", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("fades out fadeMs before the entry ends", () => {
    const { container } = render(
      <Fade entryIndex={0} entryCount={3} entryDuration={5000} fadeMs={500} />,
    );
    expect(shown(container)).toBe("true");
    act(() => {
      vi.advanceTimersByTime(4400);
    });
    expect(shown(container)).toBe("true");
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(shown(container)).toBe("false");
  });

  it("does not fade out the last entry", () => {
    const { container } = render(
      <Fade entryIndex={2} entryCount={3} entryDuration={5000} fadeMs={500} />,
    );
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(shown(container)).toBe("true");
  });
});

function Qr({ target }) {
  return <div data-qr={useQrDataUrl(target) || ""} />;
}

describe("useQrDataUrl", () => {
  it("gives null for a javascript: target", async () => {
    const { container } = render(<Qr target="javascript:alert(1)" />);
    await act(async () => {
      await Promise.resolve();
    });
    expect(container.firstChild.dataset.qr).toBe("");
  });

  it("gives a data url for an https target", async () => {
    const { container } = render(<Qr target="https://example.com/a" />);
    await vi.waitFor(() =>
      expect(container.firstChild.dataset.qr).toMatch(/^data:image\//),
    );
  });
});
