import React from "react";
import { FormattedMessage } from "react-intl";
import { formatClock } from "../kk-common/kk-time.js";

// More pages than this draw no dots: only the `side x/y` text.
const MAX_PAGER_DOTS = 10;

/**
 * The footer: house bookings, pager and logo slots.
 *
 * @param {object} props Props.
 * @param {boolean} props.isEmpty Whether there is nothing to show.
 * @param {object[]} props.house The house bookings.
 * @param {string} props.houseLabel The label of the house bookings.
 * @param {number} props.pageCount The number of pages.
 * @param {number} props.currentPage The current page, zero based.
 * @param {Function} props.renderLogo Renders the logo of a slot.
 * @returns {JSX.Element} The footer.
 */
export default function KkBookingFooter({
  isEmpty,
  house,
  houseLabel,
  pageCount,
  currentPage,
  renderLogo,
}) {
  return (
    <footer className="kk-booking-footer">
      {renderLogo("logo-position-bottom-left")}
      <div className="kk-booking-footer-main">
        {!isEmpty && house.length > 0 && (
          <div className="kk-booking-footer-house">
            <span className="kk-booking-house-label">{houseLabel}:</span>{" "}
            {house.map((booking, index) => (
              <React.Fragment key={booking.bookingcode}>
                {index > 0 && " · "}
                <span className="kk-booking-house-item">
                  {booking.facility} {formatClock(booking.startMs)}–
                  {formatClock(booking.endMs)}
                </span>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
      {!isEmpty && pageCount > 1 && (
        <div className="kk-booking-pager">
          {pageCount <= MAX_PAGER_DOTS && (
            <span className="kk-booking-dots">
              {Array.from({ length: pageCount }, (unused, index) => (
                <span
                  // eslint-disable-next-line react/no-array-index-key
                  key={index}
                  data-active={index === currentPage ? "true" : "false"}
                  className="kk-booking-dot"
                />
              ))}
            </span>
          )}
          <span className="kk-booking-page">
            <FormattedMessage id="page" defaultMessage="side" />{" "}
            {currentPage + 1}/{pageCount}
          </span>
        </div>
      )}
      {renderLogo("logo-position-bottom-right")}
    </footer>
  );
}
