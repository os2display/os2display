import { useEffect, useState } from "react";

const INITIAL = { width: 0, height: 0, orientation: "horizontal" };

/**
 * Measure the component's OWN element (not the screen) and keep the result
 * current as the region changes, without a reload.
 *
 * Returns `{ width, height, orientation }`. Orientation is "horizontal" until
 * the element has a height, then follows width / height >= 1.
 *
 * Default is getBoundingClientRect. `{ client: true }` reads clientWidth and
 * clientHeight instead: the layout size, so an ancestor that scales the
 * template with a transform (the admin preview) shrinks neither side of a
 * comparison against layout.
 *
 * @param {{ current: Element | null }} ref The element to measure.
 * @param {{ client?: boolean }} [options]
 * @returns {{ width: number, height: number, orientation: string }}
 */
export default function useRegion(ref, { client = false } = {}) {
  const [region, setRegion] = useState(INITIAL);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return undefined;
    }
    const update = () => {
      let width;
      let height;
      if (client) {
        width = el.clientWidth;
        height = el.clientHeight;
      } else {
        const rect = el.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
      }
      setRegion((prev) => {
        const orientation =
          height > 0
            ? width / height >= 1
              ? "horizontal"
              : "vertical"
            : prev.orientation;
        return prev.width === width &&
          prev.height === height &&
          prev.orientation === orientation
          ? prev
          : { width, height, orientation };
      });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, client]);

  return region;
}
