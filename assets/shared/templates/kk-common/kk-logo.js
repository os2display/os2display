// The logo's own fraction of the region's shorter side (matching .logo-size-* in
// kk-event.scss) plus its 1% margin and a hair. The horizontal layout reserves
// this much of the panel for the corner the seal occupies.
export const LOGO_RESERVE = {
  "logo-size-s": 0.11,
  "logo-size-m": 0.2,
  "logo-size-l": 0.29,
};

// Where and how large the logo is drawn when the slide sets neither.
export const LOGO_DEFAULTS = {
  logoSize: "logo-size-m",
  logoPosition: "logo-position-top-right",
};

/**
 * The theme's logo URL, or "" when the logo is off or the theme has none.
 *
 * @param {object} [logo] The theme's `logo` value.
 * @param {boolean} [showLogo] Whether the slide shows the logo.
 * @returns {string} The URL, or "".
 */
export const themeLogoUrl = (logo, showLogo) =>
  showLogo && logo?.assets?.uri ? logo.assets.uri : "";

/**
 * Build the class list of the logo image.
 *
 * @param {object} options Plain values read from the slide content.
 * @param {boolean} [options.logoMargin] Whether the logo has a margin.
 * @param {string} [options.logoSize] The `logo-size-*` class.
 * @param {string} [options.logoPosition] The `logo-position-*` class.
 * @returns {string[]} The class names.
 */
export const buildLogoClasses = ({ logoMargin, logoSize, logoPosition }) => {
  const logoClasses = ["logo"];
  if (logoMargin) {
    logoClasses.push("logo-margin");
  }
  if (logoSize) {
    logoClasses.push(logoSize);
  }
  if (logoPosition) {
    logoClasses.push(logoPosition);
  }
  return logoClasses;
};
