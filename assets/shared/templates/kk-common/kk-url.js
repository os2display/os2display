/**
 * Url scheme guard for feed data (images, QR targets).
 */

/**
 * Return the trimmed url when it is an http(s) url or a root-relative path
 * (which inherits the page's own http(s) scheme), otherwise null.
 *
 * @param {unknown} value The candidate url.
 * @returns {string | null} The trimmed url, or null for any other scheme,
 *   a parse error or a non-string.
 */
export const httpUrl = (value) => {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  if (trimmed.startsWith("/")) {
    return trimmed;
  }
  try {
    const { protocol } = new URL(trimmed);
    return protocol === "https:" || protocol === "http:" ? trimmed : null;
  } catch {
    return null;
  }
};

/**
 * A css `url()` for an already validated url or root-relative path.
 *
 * JSON.stringify quotes and escapes the value, so a quote or backslash in it
 * cannot end the css string; parentheses are safe inside the quotes.
 *
 * @param {string} src The url, from httpUrl() or the media helpers.
 * @returns {string} The css value, for example `url("https://a.b/c.jpg")`.
 */
export const cssUrl = (src) => `url(${JSON.stringify(src)})`;
