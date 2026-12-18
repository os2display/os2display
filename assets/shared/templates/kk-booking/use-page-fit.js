import { useLayoutEffect } from "react";
import { rootSizePx } from "../kk-common/kk-fit.js";

/**
 * Paging instead of clipping.
 *
 * Pass one renders every upcoming row and counts how many end inside the
 * body; that is the page size. Pass two checks the real page and takes one
 * row off until nothing overflows (a sub-header or a wrapped line can cost a
 * row the first count did not see). Written from a layout effect so the
 * intermediate render is never painted.
 *
 * @param {object} args Arguments.
 * @param {object} args.bodyRef Ref of the body element.
 * @param {number} args.pagedLength The number of paged rows.
 * @param {string} args.layoutKey The key the measured size is valid for.
 * @param {number|null} args.measuredSize The measured page size.
 * @param {number} args.currentPage The current page.
 * @param {Function} args.setFit Stores the measured size.
 */
export function usePageFit({
  bodyRef,
  pagedLength,
  layoutKey,
  measuredSize,
  currentPage,
  setFit,
}) {
  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (!body || pagedLength === 0 || !(body.clientHeight > 0)) {
      return;
    }
    if (measuredSize === null) {
      const limit = body.getBoundingClientRect().bottom + 0.5;
      const fitting = [...body.querySelectorAll("[data-paged-row]")].filter(
        (row) => row.getBoundingClientRect().bottom <= limit,
      ).length;
      setFit({
        key: layoutKey,
        size: Math.min(Math.max(1, fitting), pagedLength),
      });
      return;
    }
    if (body.scrollHeight > body.clientHeight + 1 && measuredSize > 1) {
      setFit({ key: layoutKey, size: measuredSize - 1 });
    }
  }, [bodyRef, layoutKey, measuredSize, currentPage, pagedLength, setFit]);
}

/**
 * The CSS variables of the root element.
 *
 * @param {object} args Arguments.
 * @param {number} args.scale The region scale.
 * @param {string} args.fontSize The font size class.
 * @param {number} args.containerWidth The container width in px.
 * @param {number} args.containerHeight The container height in px.
 * @param {string} args.gridTemplate The column widths.
 * @returns {object} The style.
 */
export const rootStyle = ({
  scale,
  fontSize,
  containerWidth,
  containerHeight,
  gridTemplate,
}) => ({
  "--kk-booking-scale": `${scale}`,
  "--kk-booking-root-size": `${rootSizePx(scale, fontSize)}px`,
  "--kk-booking-cw": `${containerWidth}px`,
  "--kk-booking-ch": `${containerHeight}px`,
  "--kk-booking-cols": gridTemplate,
});
