import { useEffect, useState } from "react";

/**
 * Cross-fade timer between entries. The execution hook swaps the
 * entry at the entry duration; this fades the frame out `fadeMs` before that
 * and back in when the next entry arrives.
 *
 * @param {object} options Options.
 * @param {number | null} options.entryIndex The current entry index, or null
 *   before the slide has started.
 * @param {number} options.entryCount The number of entries. The last entry is
 *   not faded out: the slide ends with it.
 * @param {number} options.entryDuration The duration the execution hook uses
 *   for an entry, in ms.
 * @param {number} options.fadeMs The fade duration, in ms.
 * @param {boolean} [options.active] When false, never fade out.
 * @returns {boolean} True while the frame is shown (fading in), false once it
 *   should fade out.
 */
export default function useCrossFade({
  entryIndex,
  entryCount,
  entryDuration,
  fadeMs,
  active = true,
}) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    setShow(true);
    if (!active || entryIndex === null || entryIndex >= entryCount - 1) {
      return undefined;
    }
    const timer = setTimeout(
      () => setShow(false),
      Math.max(0, entryDuration - fadeMs),
    );
    return () => clearTimeout(timer);
  }, [active, entryIndex, entryCount, entryDuration, fadeMs]);

  return show;
}
