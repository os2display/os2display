import React from "react";
import { formatClock } from "../kk-common/kk-time.js";

/**
 * Render one booking.
 *
 * @param {object} props Props.
 * @param {object} props.booking The booking.
 * @param {object[]} props.columns The visible columns.
 * @param {boolean} props.vertical Whether the layout is vertical.
 * @param {boolean} props.isPaged Whether the row belongs to the paged list.
 * @returns {JSX.Element} The row.
 */
export default function KkBookingRow({ booking, columns, vertical, isPaged }) {
  const cell = (column) => (
    <div
      key={column.key}
      className={`kk-booking-cell kk-booking-cell-${column.key}`}
    >
      {column.value(booking, { formatClock })}
    </div>
  );
  const primary = columns.filter((c) => c.group === "primary").map(cell);
  let secondary;
  if (vertical) {
    // Two-line card: the second line joins only the values that exist.
    secondary = columns
      .filter((c) => c.group === "secondary")
      .filter((c) => c.value(booking, { formatClock }))
      .flatMap((column, index) => [
        index > 0 ? (
          <span key={`sep-${column.key}`} className="kk-booking-separator">
            ·
          </span>
        ) : null,
        cell(column),
      ]);
  } else {
    secondary = columns.filter((c) => c.group === "secondary").map(cell);
  }
  return (
    <div data-paged-row={isPaged ? "" : undefined} className="kk-booking-row">
      <div className="kk-booking-primary">{primary}</div>
      {secondary.length > 0 && (
        <div className="kk-booking-secondary">{secondary}</div>
      )}
    </div>
  );
}
