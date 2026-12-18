import React from "react";
import "./kk-status-badge.scss";

// The event statuses worth a badge: BrugByen's `events_status` terms.
const BADGE_STATUSES = ["Udsolgt", "Få billetter", "Venteliste"];

/**
 * A small badge for an event's ticket status.
 *
 * @param {object} props Component props.
 * @param {string | null} [props.status] The feed's status; only the three
 *   BADGE_STATUSES render, anything else renders nothing.
 * @returns {JSX.Element | null} The badge.
 */
function KkStatusBadge({ status }) {
  if (!BADGE_STATUSES.includes(status)) {
    return null;
  }
  return <span className="kk-status-badge">{status}</span>;
}

export default KkStatusBadge;
