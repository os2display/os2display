import React, { useEffect, useRef, useState } from "react";
import { IntlProvider } from "react-intl";
import templateConfig from "./kk-booking.json";
import useMultipleEntrySlideExecution from "../slide-utils/useMultipleEntrySlideExecution.js";
import { ThemeStyles } from "../slide-utils/slide-util.jsx";
import "../slide-utils/global-styles.css";
import "./kk-booking/kk-booking.scss";
import da from "./kk-booking/lang/da.json";

import { regionScale } from "./kk-common/kk-fit.js";
import { buildLogoClasses, themeLogoUrl } from "./kk-common/kk-logo.js";
import useRegion from "./kk-common/useRegion.js";
import useFontEpoch from "./kk-common/useFontEpoch.js";
import useKkBookingModel, {
  SECTION_ORDER,
  visibleColumns,
} from "./kk-booking/useKkBookingModel.js";
import KkBookingSection from "./kk-booking/kk-booking-section.jsx";
import {
  KkBookingColumnHeads,
  KkBookingHeader,
  Logo,
} from "./kk-booking/kk-booking-header.jsx";
import KkBookingFooter from "./kk-booking/kk-booking-footer.jsx";
import { rootStyle, usePageFit } from "./kk-booking/use-page-fit.js";

const MINUTE = 60000;

/**
 * Get the ULID of the template.
 * @returns {string} The ULID of the template.
 */
function id() {
  return templateConfig.id;
}

/**
 * Get the config object of the template.
 * @returns {{title: string, id: string, options: {}, adminForm: object[]}} The config.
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
    <KkBooking
      slide={slide}
      run={run}
      slideDone={slideDone}
      content={slide.content}
      executionId={slide.executionId}
    />
  );
}

/**
 * KkBooking component.
 *
 * @param {object} props Props.
 * @param {object} props.slide The slide.
 * @param {object} props.content The slide content.
 * @param {number} props.run Run id. Changes each time the slide should run.
 * @param {Function} props.slideDone Function to invoke when the slide is done playing.
 * @param {string} props.executionId Unique id for the instance.
 * @returns {JSX.Element} The component.
 */
function KkBooking({ slide, content, run, slideDone, executionId }) {
  // The client clock, re-read on every minute boundary: the board moves
  // through the day without a refetch.
  const [now, setNow] = useState(() => Date.now());
  // How many upcoming rows a page holds, measured. Tied to the layout it was
  // measured for, so a change of rows, region or font discards it.
  const [fit, setFit] = useState({ key: "", size: null });

  const rootRef = useRef(null);
  const bodyRef = useRef(null);

  const model = useKkBookingModel({ slide, content, executionId, now });
  const { settings, nowList, house, byComplex, isEmpty } = model;
  // Ongoing rows are paged together with the later ones.
  const paged = [...nowList, ...model.paged];
  const {
    duration,
    hideClock,
    fontSize,
    showLogo,
    logoSize,
    logoPosition,
    logoMargin,
  } = settings;

  const logo = slide?.theme?.logo;
  const logoUrl = themeLogoUrl(logo, showLogo);
  const logoClasses = buildLogoClasses({ logoMargin, logoSize, logoPosition });

  // The measurement below runs again once the theme's font has loaded: a theme
  // may load a web font at runtime, so the first measurement can be taken on
  // fallback metrics.
  const fontEpoch = useFontEpoch(slide?.theme?.cssStyles);

  // Measure the component's OWN container (not the screen) so a region change
  // re-evaluates orientation without a reload.
  const {
    width: containerWidth,
    height: containerHeight,
    orientation,
  } = useRegion(rootRef);

  const scale = regionScale(containerWidth, containerHeight);

  // The key the measured page size is valid for.
  const layoutKey = [
    paged.map((b) => b.bookingcode).join(","),
    house.length,
    orientation,
    fontSize,
    Math.round(containerWidth),
    Math.round(containerHeight),
    fontEpoch,
    JSON.stringify(settings),
  ].join("|");

  const measuredSize = fit.key === layoutKey ? fit.size : null;
  const pageCount =
    measuredSize && paged.length > 0
      ? Math.ceil(paged.length / measuredSize)
      : 1;

  // The pages are the entries of the hook: it advances one page per `duration`, calls
  // slideDone after the last and, for an empty feed, one second after the start.
  const { entryIndex } = useMultipleEntrySlideExecution({
    entries: isEmpty ? [] : Array.from({ length: pageCount }, (_, i) => i),
    run,
    slide,
    slideDone,
    entryDuration: duration,
  });
  const currentPage = Math.min(entryIndex ?? 0, pageCount - 1);
  const pageItems =
    measuredSize === null
      ? paged
      : paged.slice(
          currentPage * measuredSize,
          currentPage * measuredSize + measuredSize,
        );

  const columns = visibleColumns(settings, pageItems, model.severalAreas);

  // Re-evaluate on the next minute boundary.
  useEffect(() => {
    const timer = setTimeout(
      () => setNow(Date.now()),
      MINUTE - (now % MINUTE) || MINUTE,
    );
    return () => clearTimeout(timer);
  }, [now]);

  usePageFit({
    bodyRef,
    pagedLength: paged.length,
    layoutKey,
    measuredSize,
    currentPage,
    setFit,
  });

  const gridTemplate = columns.map((column) => column.width).join(" ");
  const vertical = orientation === "vertical";

  const renderSection = (section, rows, isPaged) => (
    <KkBookingSection
      key={section}
      section={section}
      rows={rows}
      isPaged={isPaged}
      byComplex={byComplex}
      columns={columns}
      vertical={vertical}
    />
  );

  const pagedSections = SECTION_ORDER.filter((section) =>
    pageItems.some((b) => b.section === section),
  ).map((section) =>
    renderSection(
      section,
      pageItems.filter((b) => b.section === section),
      true,
    ),
  );

  const renderLogo = (slot) => (
    <Logo
      slot={slot}
      logoUrl={logoUrl}
      logoPosition={logoPosition}
      logoClasses={logoClasses}
    />
  );

  const rootClasses = [
    "template-kk-booking",
    `orientation-${orientation}`,
    fontSize,
  ];

  return (
    <>
      <IntlProvider messages={da} locale="da" defaultLocale="da">
        <div
          ref={rootRef}
          lang="da"
          className={rootClasses.join(" ")}
          style={rootStyle({
            scale,
            fontSize,
            containerWidth,
            containerHeight,
            gridTemplate,
          })}
        >
          {!isEmpty && (
            <>
              <KkBookingHeader
                title={model.displayTitle}
                now={now}
                hideClock={hideClock}
                renderLogo={renderLogo}
              />

              <div ref={bodyRef} className="kk-booking-body">
                {!vertical && (
                  <KkBookingColumnHeads columns={columns} settings={settings} />
                )}
                {pagedSections}
              </div>
            </>
          )}

          <KkBookingFooter
            isEmpty={isEmpty}
            house={house}
            houseLabel={model.houseLabel}
            pageCount={pageCount}
            currentPage={currentPage}
            renderLogo={renderLogo}
          />
        </div>
      </IntlProvider>

      {slide?.theme?.cssStyles && (
        <ThemeStyles id={executionId} css={slide.theme.cssStyles} />
      )}
    </>
  );
}

export default { id, config, renderSlide };
