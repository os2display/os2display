/**
 * The price of an event as text.
 *
 * `price.free` is the authoritative flag and `price.text` the feed's own
 * display wording (the feed's mapper writes "Gratis" into it). The
 * editor's freeText wins when set; otherwise the feed's wording is used, and
 * the "free" translation (default "Gratis") is only the fallback for a feed
 * that ships no text.
 *
 * @param {object} [price] The event's price (`{ free, text }`).
 * @param {object} intl The react-intl object from `useIntl()`.
 * @param {string} [freeText] The editor's wording for a free event.
 * @returns {string} The price text, or "" when none.
 */
export const priceLabel = (price, intl, freeText) => {
  if (!price) {
    return "";
  }
  if (price.free) {
    return (
      freeText ||
      price.text ||
      intl.formatMessage({ id: "free", defaultMessage: "Gratis" })
    );
  }
  return price.text || "";
};
