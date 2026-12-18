import DOMPurify from "dompurify";

/**
 * Reduce feed HTML to plain text: block tags become spaces, entities are
 * decoded, no markup survives and whitespace is collapsed.
 *
 * @param {string} html The untrusted HTML.
 * @returns {string} The plain text, "" when there is none.
 */
export const htmlToText = (html) => {
  if (!html) {
    return "";
  }
  const spaced = html
    .replace(/<br\b/gi, " <br")
    .replace(/<\/(p|li|h[1-6]|div)>/gi, " $&");
  const dom = DOMPurify.sanitize(spaced, {
    ALLOWED_TAGS: [],
    KEEP_CONTENT: true,
    RETURN_DOM: true,
  });
  return dom.textContent.replace(/[\s\u00a0]+/g, " ").trim();
};

/**
 * A positive whole number, or the fallback. An editor who clears a number
 * field saves null or "", which must not replace the default.
 *
 * @param {*} value The value to read.
 * @param {number} fallback Returned for null, "", NaN, 0 and negatives.
 * @returns {number} The value rounded down, or the fallback.
 */
export const positiveIntOr = (value, fallback) =>
  Number.isFinite(Number(value)) && Number(value) > 0
    ? Math.floor(Number(value))
    : fallback;

/**
 * Truncate a plain-text value at a word boundary with an ellipsis.
 *
 * @param {string} text The text to clamp.
 * @param {number} max The maximum number of characters; text is returned
 *   unchanged when it is not a positive number.
 * @returns {string} The clamped text.
 */
export const clampText = (text, max) => {
  if (!text) {
    return "";
  }
  if (!(Number(max) > 0) || text.length <= max) {
    return text;
  }
  const sliced = text.slice(0, max);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${lastSpace > 0 ? sliced.slice(0, lastSpace) : sliced}…`;
};

/**
 * Extract the host from a url, e.g. `https://brugbyen.kk.dk/x` -> `brugbyen.kk.dk`.
 *
 * @param {string} urlString The url to extract the host from.
 * @returns {string} The host part of the url.
 */
export const urlHost = (urlString) => {
  if (!urlString) {
    return "";
  }
  return urlString
    .replace(/^[^:]*:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "");
};
