import { useEffect, useState } from "react";

/**
 * A counter that is bumped once the fonts pending at the time have loaded.
 * Put it in the dependencies of a measurement that has to run again once the
 * text is in the font it will finally be shown in.
 *
 * A theme may load a web font at runtime, so the first measurement can be
 * taken on fallback metrics.
 *
 * Re-armed on the theme css because `document.fonts.ready` resolves against
 * the faces pending *at the time it is read*: read before the theme's style
 * element exists, it resolves immediately and promises nothing. Bumping the
 * counter cannot loop: the counter does not feed the theme css.
 *
 * @param {string | undefined} themeCss The slide theme's css.
 * @returns {number}
 */
export default function useFontEpoch(themeCss) {
  const [epoch, setEpoch] = useState(0);

  useEffect(() => {
    if (typeof document === "undefined" || !document.fonts?.ready) {
      return undefined;
    }
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) {
        setEpoch((current) => current + 1);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [themeCss]);

  return epoch;
}
