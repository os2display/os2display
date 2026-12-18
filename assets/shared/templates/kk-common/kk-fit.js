// Panel type fitting, shared by the KK templates.
//
// An absolute floor, in CSS px, that the fit may never go under: an info screen
// is read from several metres, and text that has stopped being legible is worth
// less than text that has stopped being complete. When the floor is not enough
// the fit sheds description lines instead of going below it.
//
// 12, not a more comfortable 14, because this constant only ever binds on a
// region under ~670px of panel height -- a quarter-screen preview tile, not a
// screen -- where the alternative is not larger text but a clipped last row,
// and the layout must not clip in a half-width region. On anything
// screen-sized the proportional floor below is what governs.
export const FIT_MIN_PX = 12;
// ...at the reference region. FIT_MIN_PX is multiplied by regionScale() below,
// which is the one change that makes the admin's small preview box a scale
// model of the screen instead of a different layout. Measured, before it: a
// 1280x720 region fitted the panel at 15.4px and a 476x268 preview box at 12px
// -- 2.1x too large for its box, with the rows then overflowing it. The floor
// is a legibility floor for a REAL screen at the reference size; in a region a
// quarter of that size the design's own answer is a quarter of the type, and
// holding the absolute number instead does not make the text readable, it makes
// it not fit.
//
// The reference is the short side of a 1080p screen, in either orientation:
// 1920x1080 and 1080x1920 both scale to 1.
export const REFERENCE_SHORT_SIDE_PX = 1080;
// The root font-size at that reference region.
// assets/shared/slide-utils/global-styles.css
// puts the document root at 1.125rem = 18px and defines --font-size-base as
// 1rem of it, so 18px is what this component's root resolved to on a real
// screen before it stopped reading --font-size-base. Reproduced from the
// measured region instead, it is the same number where it used to be right and
// a correct one where the host used to overwrite it.
export const ROOT_SIZE_REFERENCE_PX = 18;
// The editor's "Tekststørrelse", as the numbers the --font-size-multiplier-*
// scale uses. A copy of the .font-size-* multipliers in
// assets/shared/slide-utils/global-styles.css: change both together. Read
// from the class the admin sets rather than from --font-size-base, because
// the admin's preview wrapper rewrites --font-size-base and this component
// would inherit the rewrite.
export const FONT_SIZE_MULTIPLIER = {
  "font-size-xs": 0.5,
  "font-size-s": 0.75,
  "font-size-m": 1,
  "font-size-lg": 1.25,
  "font-size-xl": 1.5,
};

// The floor also rises with the panel, so a large screen is not fitted at a size
// only a small one could justify.
export const FIT_MIN_OF_PANEL = 0.018;
// Caps, so a title-only slide grows to fill a panel without becoming a poster:
// a share of the panel's height, and of the text column's width.
export const FIT_MAX_OF_PANEL = 0.05;
export const FIT_MAX_OF_COLUMN = 0.07;
// Passes of the search. Ten halvings of the floor..cap range settle to well
// under a tenth of a pixel.
export const FIT_PASSES = 10;

/**
 * The component's region, relative to the reference screen it was drawn for.
 *
 * Every absolute px constant here is multiplied by this, so the layout is the
 * same drawing at every region size — which is what a preview has to be to be
 * worth looking at.
 *
 * @param {number} width Measured region width in px.
 * @param {number} height Measured region height in px.
 * @returns {number} Unitless scale; 1 at the reference, never 0.
 */
export const regionScale = (width, height) => {
  const short = Math.min(width, height);
  return short > 0 ? short / REFERENCE_SHORT_SIDE_PX : 1;
};

/**
 * The component's root font-size in px: the reference size, scaled to the
 * region and by the editor's text size.
 *
 * @param {number} scale The `regionScale()` of the measured region.
 * @param {string} [fontSize] The `font-size-*` class; unknown means medium.
 * @returns {number} The root size in px.
 */
export const rootSizePx = (scale, fontSize) =>
  ROOT_SIZE_REFERENCE_PX * scale * (FONT_SIZE_MULTIPLIER[fontSize] || 1);
