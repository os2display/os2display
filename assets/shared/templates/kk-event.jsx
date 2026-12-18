import React, { useRef } from "react";
import { IntlProvider } from "react-intl";
import { ThemeStyles } from "../slide-utils/slide-util.jsx";
import "../slide-utils/global-styles.css";
import "./kk-event/kk-event.scss";
import templateConfig from "./kk-event.json";
import da from "./kk-event/lang/da.json";
import useKkEventModel from "./kk-event/useKkEventModel.js";
import KkEventRow, { buildRows } from "./kk-event/kk-event-row.jsx";
import { cssUrl, httpUrl } from "./kk-common/kk-url.js";
import { useQrDataUrl } from "./kk-common/kk-qr.js";
import useCrossFade from "./kk-common/useCrossFade.js";
import { regionScale, rootSizePx } from "./kk-common/kk-fit.js";
import useFitText from "./kk-event/useFitText.js";
import { LOGO_RESERVE, buildLogoClasses } from "./kk-common/kk-logo.js";
import useRegion from "./kk-common/useRegion.js";
import useFontEpoch from "./kk-common/useFontEpoch.js";

// Cross-fade duration between events.
const ANIMATION_DURATION = 500;
/**
 * Get the ULID of the template.
 * @returns {string} The ULID of the template.
 */
function id() {
  return templateConfig.id;
}

/**
 * Get the config object of the template.
 * @returns {{title: string, id: string, options: {}, adminForm: Array}} The config.
 */
function config() {
  return templateConfig;
}

/**
 * Render the slide.
 * @param {object} slide The slide data.
 * @param {number} run Run id. Changes each time the slide should run.
 * @param {Function} slideDone A function to invoke when the slide is done playing.
 * @returns {JSX.Element} The component.
 */
function renderSlide(slide, run, slideDone) {
  return (
    <KkEvent
      slide={slide}
      run={run}
      slideDone={slideDone}
      content={slide.content}
      executionId={slide.executionId}
    />
  );
}

/**
 * KkEvent component.
 *
 * @param {object} props Props.
 * @param {object} props.slide The slide.
 * @param {object} props.content The slide content.
 * @param {number} props.run Run id. Changes each time the slide should run.
 * @param {Function} props.slideDone Function to invoke when the slide is done playing.
 * @param {string} props.executionId Unique id for the instance.
 * @returns {JSX.Element} The component.
 */
function KkEvent({ slide, content, run, slideDone, executionId }) {
  const {
    settings,
    logoUrl,
    event,
    entryIndex,
    entryCount,
    entryDuration,
    fallbackUrl,
  } = useKkEventModel({ slide, content, run, slideDone });
  const {
    splitHorizontal,
    splitVertical,
    reversed,
    fontSize,
    mediaContain,
    hideIcons,
    hideLabels,
    hideSeparators,
    overrideUrl,
    showQrCode,
    logoSize,
    logoPosition,
    logoMargin,
  } = settings;

  const logoClasses = buildLogoClasses({ logoMargin, logoSize, logoPosition });

  const rowsRef = useRef(null);
  const stackRef = useRef(null);
  const rootRef = useRef(null);

  // The fit measures text, so it has to run again once the text is in the font
  // it will finally be shown in (see kk-common/useFontEpoch.js).
  const fontEpoch = useFontEpoch(slide?.theme?.cssStyles);

  // Measure the component's OWN container (not the screen) and re-evaluate
  // orientation on region change without a reload.
  const {
    width: containerWidth,
    height: containerHeight,
    orientation,
  } = useRegion(rootRef);

  // The QR code for the effective url when showQrCode is on. See
  // kk-common/kk-qr.js.
  const qrData =
    useQrDataUrl(showQrCode ? overrideUrl || event?.url : null) || "";

  // Cross-fade between events. The model swaps the event at the
  // per-event duration; the frame fades out shortly before that and back in
  // when the next event arrives. The last event is not faded out: the slide
  // ends with it.
  const show = useCrossFade({
    entryIndex,
    entryCount,
    entryDuration,
    fadeMs: ANIMATION_DURATION,
  });

  const rows = buildRows(settings, { event, qrData });

  // Fit the panel type to the panel (see kk-event/useFitText.js).
  useFitText(
    rootRef,
    rowsRef,
    stackRef,
    [event, rows.length, showQrCode, qrData, fontEpoch],
    { width: containerWidth, height: containerHeight },
  );

  const scale = regionScale(containerWidth, containerHeight);
  const split = orientation === "horizontal" ? splitHorizontal : splitVertical;
  const rootClasses = [
    "template-kk-event",
    `orientation-${orientation}`,
    fontSize,
    `split-${split}`,
  ];
  if (reversed) {
    rootClasses.push("reversed");
  }
  // The logo is absolutely positioned against the root, so in horizontal
  // orientation a top-corner logo lands on the content panel and the title
  // runs underneath it. The panel needs to know, so it can reserve the corner.
  // (In vertical the same logo sits over the image and needs no allowance.)
  if (logoUrl && logoPosition) {
    rootClasses.push(
      logoPosition.startsWith("logo-position-top-")
        ? "has-logo-top"
        : "has-logo-bottom",
    );
  }

  // JSON.stringify quotes and escapes the url, so a `"` in it cannot terminate
  // the CSS string and silently leave the slide with no image.
  const imageStyle = {};
  const eventImage = httpUrl(event?.image);
  if (eventImage) {
    imageStyle.backgroundImage = cssUrl(eventImage);
  } else if (fallbackUrl) {
    imageStyle.backgroundImage = cssUrl(fallbackUrl);
  }

  return (
    <>
      <IntlProvider messages={da} locale="da" defaultLocale="da">
        <div
          ref={rootRef}
          // The content is Danish: `lang` is what lets the browser hyphenate
          // long compounds at a real hyphenation point (kk-event.scss .value).
          lang="da"
          className={rootClasses.join(" ")}
          style={{
            // The region, and everything this component derives from it. These
            // are the only sizing inputs it has: --font-size-base and --spacer
            // are host-owned in the admin's preview (see the note at the top of
            // kk-event.scss) and are not read anywhere.
            "--kk-event-scale": `${scale}`,
            "--kk-event-root-size": `${rootSizePx(scale, fontSize)}px`,
            "--kk-event-cw": `${containerWidth}px`,
            "--kk-event-ch": `${containerHeight}px`,
            // How much of the horizontal panel the seal takes out of the fit's
            // budget (kk-event.scss, .has-logo-top / .has-logo-bottom). Derived
            // from logoSize rather than hard-coded in the SCSS so the allowance
            // tracks the size the editor actually chose.
            "--kk-event-logo-reserve": `${
              LOGO_RESERVE[logoSize] || LOGO_RESERVE["logo-size-m"]
            }`,
          }}
        >
          {event && (
            <div
              className={`kk-event-frame ${
                show ? "kk-event-fade-in" : "kk-event-fade-out"
              }`}
              style={{ animationDuration: `${ANIMATION_DURATION}ms` }}
            >
              <div
                className={`kk-event-image-area${
                  mediaContain ? " kk-event-media-contain" : ""
                }`}
                style={imageStyle}
              />
              <div className="kk-event-panel">
                {/* `.rows` fills the panel, `.rows-stack` is what the fit
                    measures -- see the layout effect. */}
                <div className="kk-event-rows" ref={rowsRef}>
                  <div className="kk-event-rows-stack" ref={stackRef}>
                    {rows.map((row, index) => (
                      <KkEventRow
                        key={row.key}
                        row={row}
                        separator={!hideSeparators && index > 0}
                        hideIcons={hideIcons}
                        hideLabels={hideLabels}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {logoUrl && (
            <img className={logoClasses.join(" ")} src={logoUrl} alt="" />
          )}
        </div>
      </IntlProvider>

      {slide?.theme?.cssStyles && (
        <ThemeStyles id={executionId} css={slide.theme.cssStyles} />
      )}
    </>
  );
}

export default { id, config, renderSlide };
