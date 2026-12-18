import { useLayoutEffect } from "react";
import {
  FIT_MAX_OF_COLUMN,
  FIT_MAX_OF_PANEL,
  FIT_MIN_OF_PANEL,
  FIT_MIN_PX,
  FIT_PASSES,
  regionScale,
} from "../kk-common/kk-fit.js";

// Last-resort image squeeze, in percentage points of the frame. When the row
// stack will not fit even at the smallest readable type, the image track gives
// up height and the content track takes it -- the image is decoration, the
// text is the information. Capped so the image never stops being an image.
const IMAGE_SQUEEZE_STEP = 5;
// Parked at 0 until the customer answers. Raising this trades an
// acceptance criterion for a guarantee, and that is not our trade to make:
// the landscape layout pins 60/40 and the portrait layout pins 40/60, but an event long enough
// to overflow the panel can only be shown in full by moving the split. At 0 the
// splits stay exact and nothing is truncated at the content lengths BrugByen
// actually returns -- the type simply scales down to the readable floor. Set it
// to 15 to let the image yield instead, and expect the kk-event-full landscape
// test to need rewriting when you do.
const IMAGE_SQUEEZE_MAX = 0;

/**
 * Fit the panel type to the panel.
 *
 * The rule comes straight off the mockup: in BOTH orientations the row stack
 * occupies the whole available panel height, to within 1%. So the size is a
 * consequence of the panel, and the fit has to GROW as well as shrink.
 *
 * Searched rather than computed, because height is not linear in font size --
 * growing the type re-wraps lines. Each step is measured, so the wrapping is
 * accounted for by construction.
 *
 * Two elements, not one. The fill element fills the panel; the stack is plain
 * flow inside it and can never be stretched, so its rect is always the natural
 * height of the content. Measuring the filling element would make a clipped
 * stack look like it "fits".
 *
 * Written straight to the DOM, never to state: a measurement that feeds a
 * render is a loop ("Maximum update depth exceeded"). For the same reason the
 * region observer observes the ROOT, whose size nothing written here can
 * change.
 *
 * Writes `--kk-event-size` (and `--kk-event-image-squeeze`) on the root.
 *
 * @param {{current: HTMLElement|null}} rootRef The component root.
 * @param {{current: HTMLElement|null}} fillRef The element filling the panel.
 * @param {{current: HTMLElement|null}} stackRef The natural-height row stack.
 * @param {Array} deps When any changes, the fit runs again.
 * @param {{width: number, height: number}} region The measured root region.
 */
export default function useFitText(rootRef, fillRef, stackRef, deps, region) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    const fill = fillRef.current;
    const stack = stackRef.current;
    if (!root || !fill || !stack) {
      return;
    }

    // Start from a clean slate: both properties are this effect's own output,
    // and a stale value from the previous event would bias the first measure.
    root.style.removeProperty("--kk-event-size");

    // The budget is the content box of the filling element. Re-read on every
    // probe rather than cached: reading it is cheap and a cached budget is
    // exactly the assumption that let the logo allowance go unsubtracted.
    const budget = () => {
      const cs = window.getComputedStyle(fill);
      return (
        fill.clientHeight -
        parseFloat(cs.paddingTop) -
        parseFloat(cs.paddingBottom)
      );
    };
    const needed = () => stack.getBoundingClientRect().height;

    // Start from the configured split every time; the squeeze below is a
    // last resort for this content at this size, not a sticky state.
    root.style.removeProperty("--kk-event-image-squeeze");

    const available = budget();
    if (!(available > 0)) {
      return;
    }

    const floor = Math.max(
      FIT_MIN_PX * regionScale(region.width, region.height),
      available * FIT_MIN_OF_PANEL,
    );
    const cap = Math.max(
      floor,
      Math.min(
        available * FIT_MAX_OF_PANEL,
        fill.clientWidth * FIT_MAX_OF_COLUMN,
      ),
    );

    // Half a pixel of slack: `needed` is sub-pixel and a stack that lands
    // exactly on the budget should count as fitting.
    const apply = (px) => {
      root.style.setProperty("--kk-event-size", `${px}px`);
      return needed() <= budget() + 0.5;
    };

    let lo = floor;
    if (apply(cap)) {
      lo = cap;
    } else {
      let hi = cap;
      for (let i = 0; i < FIT_PASSES; i += 1) {
        const mid = (lo + hi) / 2;
        if (apply(mid)) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
    }
    const fits = apply(Math.round(lo * 10) / 10);

    // If it still does not fit at the floor, the image gives up height -- not
    // the text. The image is decoration and the text is the information.
    // `--kk-event-image-squeeze` narrows the image track by up to
    // IMAGE_SQUEEZE_MAX of the frame in IMAGE_SQUEEZE_STEP increments; the
    // content track takes exactly what the image gives up. The editor's own
    // `descriptionMaxLength` is untouched.
    if (!fits) {
      for (
        let squeeze = IMAGE_SQUEEZE_STEP;
        squeeze <= IMAGE_SQUEEZE_MAX;
        squeeze += IMAGE_SQUEEZE_STEP
      ) {
        root.style.setProperty("--kk-event-image-squeeze", `${squeeze}%`);
        // The panel grew, so re-run the size search against the new budget.
        if (apply(Math.round(lo * 10) / 10)) {
          break;
        }
      }
    }
    // The refs are stable; the caller's deps say when the content changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, region.width, region.height]);
}
