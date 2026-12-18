// Execution ids of the two previews: the admin slide preview
// (assets/admin/components/slide/preview/slide-preview.jsx sets
// "EXE-ID-PREVIEW") and the template dev preview (assets/template/index.jsx
// sets "SLIDE_ID").
// A real screen uses "EXE-ID-" plus an md5, so it never matches.
export const PREVIEW_EXECUTION_IDS = ["EXE-ID-PREVIEW", "SLIDE_ID"];

/**
 * Whether the execution id belongs to a preview rather than a real screen.
 *
 * @param {string} executionId The slide's execution id.
 * @returns {boolean} True for a preview.
 */
export function isPreview(executionId) {
  return PREVIEW_EXECUTION_IDS.includes(executionId);
}

/**
 * Decide what a template shows. A failed fetch (null) or an empty feed is always "empty"; the
 * sample shows only in a preview of a slide whose feed data was never loaded (undefined).
 *
 * @param {*} feedData The slide's feed data (an array of entries).
 * @param {string} executionId The slide's execution id.
 * @returns {"events"|"preview"|"empty"} What to render.
 */
export function feedState(feedData, executionId) {
  if (Array.isArray(feedData) && feedData.length > 0) return "events";
  if (feedData === undefined && isPreview(executionId)) return "preview";
  return "empty";
}
