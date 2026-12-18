import React from "react";
import { FormattedMessage, IntlProvider } from "react-intl";
import { ThemeStyles } from "../slide-utils/slide-util.jsx";
import "../slide-utils/global-styles.css";
import "./kk-event-list/kk-event-list.scss";
import da from "./kk-event-list/lang/da.json";
import templateConfig from "./kk-event-list.json";
import useKkEventListModel, {
  ROW_EM,
  ANIMATION_DURATION,
} from "./kk-event-list/useKkEventListModel.js";
import {
  KkEventListDateBlock,
  KkEventListFeatured,
  KkEventListRow,
} from "./kk-event-list/kk-event-list-row.jsx";

/**
 * Get the ULID of the template.
 *
 * @returns {string} The ULID of the template.
 */
function id() {
  return templateConfig.id;
}

/**
 * Get the config object of the template.
 *
 * @returns {{title: string, id: string, options: object, adminForm: object[]}} The config.
 */
function config() {
  return templateConfig;
}

/**
 * Render the slide.
 *
 * @param {object} slide The slide data.
 * @param {number} run Run id. Changes each time the slide should run.
 * @param {Function} slideDone A function to invoke when the slide is done playing.
 * @returns {JSX.Element} The component.
 */
function renderSlide(slide, run, slideDone) {
  return (
    <KkEventList
      slide={slide}
      run={run}
      slideDone={slideDone}
      content={slide.content}
      executionId={slide.executionId}
    />
  );
}

/**
 * KkEventList component.
 *
 * @param {object} props Props.
 * @param {object} props.slide The slide.
 * @param {object} props.content The slide content.
 * @param {number} props.run Run id. Changes each time the slide should run.
 * @param {Function} props.slideDone Function to invoke when the slide is done playing.
 * @param {string} props.executionId Unique id for the instance.
 * @returns {JSX.Element} The component.
 */
function KkEventList({ slide, content, run, slideDone, executionId }) {
  const model = useKkEventListModel({ slide, content, run, slideDone });
  const { settings, qrMap, fallbackUrl } = model;
  const { hideHeader, hideHeaderDate, title, fontSize } = settings;
  const { logoTop, logoBottom, logoLeft, pageCount, currentPage } = model;
  const rowProps = { settings, qrMap, fallbackUrl };

  const rootClasses = [
    "template-kk-event-list",
    `orientation-${model.orientation}`,
    fontSize,
  ];

  const logoNode = model.logoUrl ? (
    <img className={model.logoClasses.join(" ")} src={model.logoUrl} alt="" />
  ) : null;

  return (
    <>
      <IntlProvider messages={da} locale="da" defaultLocale="da">
        <div
          ref={model.rootRef}
          lang="da"
          className={rootClasses.join(" ")}
          style={{
            "--kk-event-list-size": `${model.listSize}px`,
            "--kk-event-list-row-em": `${ROW_EM}`,
            "--kk-event-list-cw": `${model.containerWidth}px`,
            "--kk-event-list-ch": `${model.containerHeight}px`,
          }}
        >
          {(!hideHeader || logoTop) && (
            <div
              className={`kk-event-list-header${
                logoTop && logoLeft ? " logo-left" : ""
              }`}
            >
              {!hideHeader && (
                <div className="kk-event-list-title">
                  {title || (
                    <FormattedMessage
                      id="defaultTitle"
                      defaultMessage="Det sker"
                    />
                  )}
                </div>
              )}
              {!hideHeader && !hideHeaderDate && (
                <div className="kk-event-list-today">{model.todayLabel}</div>
              )}
              {logoTop && logoNode}
            </div>
          )}

          <div ref={model.bodyRef} className="kk-event-list-body">
            <div
              ref={model.probeRef}
              aria-hidden="true"
              className="kk-event-list-row kk-event-list-probe"
            />
            {pageCount > 0 && (
              <div
                className={`kk-event-list-page ${
                  model.show
                    ? "kk-event-list-fade-in"
                    : "kk-event-list-fade-out"
                }`}
                style={{ animationDuration: `${ANIMATION_DURATION}ms` }}
              >
                {model.featured && currentPage === 0 && (
                  <KkEventListFeatured
                    ev={model.featuredEvent}
                    cardHeight={model.cardHeight}
                    {...rowProps}
                  />
                )}
                {model.groups.map((group) => (
                  <div key={group.key} className="kk-event-list-group">
                    <div className="kk-event-list-block-cell">
                      {group.start && (
                        <KkEventListDateBlock start={group.start} />
                      )}
                    </div>
                    <div className="kk-event-list-group-rows">
                      {group.events.map((ev, index) => (
                        <KkEventListRow
                          // eslint-disable-next-line react/no-array-index-key
                          key={`${ev.id || "event"}-${index}`}
                          ev={ev}
                          {...rowProps}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {(pageCount > 1 || logoBottom) && (
            <div
              className={`kk-event-list-footer${
                logoBottom && logoLeft ? " logo-left" : ""
              }`}
            >
              {pageCount > 1 && (
                <div className="kk-event-list-dots">
                  {model.pages.map((_, index) => (
                    <span
                      // eslint-disable-next-line react/no-array-index-key
                      key={index}
                      data-active={index === currentPage ? "true" : "false"}
                      className="kk-event-list-dot"
                    />
                  ))}
                </div>
              )}
              {logoBottom && logoNode}
            </div>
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
