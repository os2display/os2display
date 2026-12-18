import React from "react";
import { FormattedMessage } from "react-intl";
import { dateLabel, formatClock } from "../kk-common/kk-time.js";

/**
 * The slide's logo, when it sits in the given slot.
 *
 * @param {object} props Props.
 * @param {string} props.slot The slot id.
 * @param {string} props.logoUrl The logo url, empty for none.
 * @param {string} props.logoPosition The configured position.
 * @param {string[]} props.logoClasses The logo classes.
 * @returns {JSX.Element|null} The logo.
 */
export function Logo({ slot, logoUrl, logoPosition, logoClasses }) {
  return logoUrl && logoPosition === slot ? (
    <img className={logoClasses.join(" ")} src={logoUrl} alt="" />
  ) : null;
}

/**
 * The column heading row.
 *
 * @param {object} props Props.
 * @param {object[]} props.columns The visible columns.
 * @param {object} props.settings The slide settings, which may relabel columns.
 * @returns {JSX.Element} The heading row.
 */
export function KkBookingColumnHeads({ columns, settings }) {
  return (
    <div className="kk-booking-colheads">
      {columns.map((column) => (
        <div
          key={column.key}
          className={`kk-booking-colhead kk-booking-colhead-${column.key}`}
        >
          {settings[column.labelKey] || (
            <FormattedMessage
              id={column.labelKey}
              defaultMessage={column.defaultLabel}
            />
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * The header: logos, title, date and clock.
 *
 * @param {object} props Props.
 * @param {string} props.title The title.
 * @param {number} props.now The current time, in ms.
 * @param {boolean} props.hideClock Whether the clock is hidden.
 * @param {Function} props.renderLogo Renders the logo of a slot.
 * @returns {JSX.Element} The header.
 */
export function KkBookingHeader({ title, now, hideClock, renderLogo }) {
  return (
    <header className="kk-booking-header">
      {renderLogo("logo-position-top-left")}
      <div className="kk-booking-heading">
        <h1 className="kk-booking-title">{title}</h1>
        <div className="kk-booking-date">
          {dateLabel(now, { withD: false })}
        </div>
      </div>
      {!hideClock && <div className="kk-booking-clock">{formatClock(now)}</div>}
      {renderLogo("logo-position-top-right")}
    </header>
  );
}
