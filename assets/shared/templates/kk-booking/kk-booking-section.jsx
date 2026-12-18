import React from "react";
import { FormattedMessage } from "react-intl";
import KkBookingRow from "./kk-booking-row.jsx";

/**
 * The heading text of a section.
 *
 * @param {object} props Props.
 * @param {string} props.section The section id.
 * @returns {JSX.Element} The translated section name.
 */
function SectionTitle({ section }) {
  switch (section) {
    case "now":
      return <FormattedMessage id="sectionNow" defaultMessage="Nu" />;
    case "later":
      return (
        <FormattedMessage id="sectionLater" defaultMessage="Senere i dag" />
      );
    case "finished":
      return (
        <FormattedMessage id="sectionFinished" defaultMessage="Afsluttet" />
      );
    default:
      return <FormattedMessage id="sectionToday" defaultMessage="I dag" />;
  }
}

/**
 * Render consecutive rows of one section, with a sub-header per complex when
 * the slide spans several.
 *
 * @param {object} props Props.
 * @param {string} props.section The section id.
 * @param {object[]} props.rows The section's rows, already sorted.
 * @param {boolean} props.isPaged Whether the rows belong to the paged list.
 * @param {boolean} props.byComplex Whether to show a sub-header per complex.
 * @param {object[]} props.columns The visible columns.
 * @param {boolean} props.vertical Whether the layout is vertical.
 * @returns {JSX.Element} The section.
 */
export default function KkBookingSection({
  section,
  rows,
  isPaged,
  byComplex,
  columns,
  vertical,
}) {
  let lastComplex = null;
  return (
    <section className={`kk-booking-section kk-booking-section-${section}`}>
      <h2 className="kk-booking-section-heading">
        <SectionTitle section={section} />
      </h2>
      {rows.map((booking) => {
        const header =
          byComplex && booking.complex !== lastComplex ? (
            <div
              key={`complex-${booking.bookingcode}`}
              className="kk-booking-complex"
            >
              {booking.complex}
            </div>
          ) : null;
        lastComplex = booking.complex;
        return (
          <React.Fragment key={booking.bookingcode}>
            {header}
            <KkBookingRow
              booking={booking}
              columns={columns}
              vertical={vertical}
              isPaged={isPaged}
            />
          </React.Fragment>
        );
      })}
    </section>
  );
}
