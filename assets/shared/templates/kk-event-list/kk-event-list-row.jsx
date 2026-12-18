import React from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { MapPinIcon } from "../kk-common/kk-icons.jsx";
import { dateLabel, inZone, timeRangeLabel } from "../kk-common/kk-time.js";
import { priceLabel } from "../kk-common/kk-price.js";
import { clampText } from "../kk-common/kk-text.js";
import { cssUrl, httpUrl } from "../kk-common/kk-url.js";
import KkStatusBadge from "../kk-common/kk-status-badge.jsx";
import { placeLabel } from "./useKkEventListModel.js";

// Longest title handed to the row; the stylesheet's ellipsis does the rest.
const TITLE_MAX_LENGTH = 90;

/**
 * The time of an event: `kl. 16:00 – 19:00`. All-day events say so; events
 * spanning several days show their start only.
 *
 * @param {object} ev The event.
 * @returns {JSX.Element | null} The label, or null when there is none.
 */
const timeLabel = (ev) => {
  const start = inZone(ev.startDate);
  if (!start) {
    return null;
  }
  if (ev.allDay === true) {
    return <FormattedMessage id="allDay" defaultMessage="Hele dagen" />;
  }
  const end = inZone(ev.endDate);
  const time = timeRangeLabel(
    start,
    end && end.isSame(start, "day") ? end : null,
  );
  return (
    <FormattedMessage
      id="timeAt"
      defaultMessage="kl. {time}"
      values={{ time }}
    />
  );
};

const imageStyle = (ev, fallbackUrl) => {
  const src = httpUrl(ev.image) || fallbackUrl;
  return src ? { backgroundImage: cssUrl(src) } : {};
};

const qrFor = (ev, settings, qrMap) =>
  settings.showQrCode && httpUrl(ev.url) ? qrMap[httpUrl(ev.url)] : "";

/**
 * The place and time line of a row.
 *
 * @param {object} props Props.
 * @param {object} props.ev The event.
 * @param {object} props.settings The slide settings.
 * @returns {JSX.Element | null} The line, or null when there is nothing to say.
 */
function KkEventListMeta({ ev, settings }) {
  const place = settings.hidePlace ? "" : placeLabel(ev);
  const time = settings.hideTime ? null : timeLabel(ev);
  if (!place && !time) {
    return null;
  }
  return (
    <div className="kk-event-list-meta">
      {place && (
        <span className="kk-event-list-place">
          <MapPinIcon className="kk-event-list-pin" />
          <span className="kk-event-list-ellipsis">{place}</span>
        </span>
      )}
      {place && time && (
        <span className="kk-event-list-sep" aria-hidden="true">
          ·
        </span>
      )}
      {time && <span className="kk-event-list-time">{time}</span>}
    </div>
  );
}

/**
 * One event row.
 *
 * @param {object} props Props.
 * @param {object} props.ev The event.
 * @param {object} props.settings The slide settings.
 * @param {object} props.qrMap QR data urls by event url.
 * @param {string} props.fallbackUrl The fallback image url, or "".
 * @returns {JSX.Element} The row.
 */
export function KkEventListRow({ ev, settings, qrMap, fallbackUrl }) {
  const intl = useIntl();
  const { hideImages, hideStatus, hidePrice, freeText } = settings;
  const price = hidePrice ? "" : priceLabel(ev.price, intl, freeText);
  const qr = qrFor(ev, settings, qrMap);
  return (
    <div className="kk-event-list-row">
      {!hideImages && (
        <div
          className="kk-event-list-thumb"
          style={imageStyle(ev, fallbackUrl)}
        />
      )}
      <div className="kk-event-list-text">
        <div className="kk-event-list-title-line">
          <div className="kk-event-list-row-title kk-event-list-ellipsis">
            {clampText(ev.title, TITLE_MAX_LENGTH)}
          </div>
          {!hideStatus && <KkStatusBadge status={ev.status} />}
        </div>
        <KkEventListMeta ev={ev} settings={settings} />
      </div>
      {(price || qr) && (
        <div className="kk-event-list-side">
          {price && <span className="kk-event-list-price">{price}</span>}
          {qr && <img className="kk-event-list-qr" src={qr} alt={ev.url} />}
        </div>
      )}
    </div>
  );
}

/**
 * The day/number/month block of a date group.
 *
 * @param {object} props Props.
 * @param {object} props.start The group's start as a dayjs object.
 * @returns {JSX.Element} The block.
 */
export function KkEventListDateBlock({ start }) {
  return (
    <div className="kk-event-list-block">
      <span className="kk-event-list-block-day">
        {start.format("dddd").slice(0, 3).toUpperCase()}
      </span>
      <span className="kk-event-list-block-number">{start.format("D")}</span>
      <span className="kk-event-list-block-month">
        {start.format("MMMM").slice(0, 3).toUpperCase()}
      </span>
    </div>
  );
}

/**
 * The featured card of the first page.
 *
 * @param {object} props Props.
 * @param {object} props.ev The event.
 * @param {object} props.settings The slide settings.
 * @param {object} props.qrMap QR data urls by event url.
 * @param {string} props.fallbackUrl The fallback image url, or "".
 * @param {number} props.cardHeight The card height in px.
 * @returns {JSX.Element} The card.
 */
export function KkEventListFeatured({
  ev,
  settings,
  qrMap,
  fallbackUrl,
  cardHeight,
}) {
  const intl = useIntl();
  const { hideImages, hideStatus, hidePlace, hideTime, hidePrice, freeText } =
    settings;
  const place = hidePlace ? "" : placeLabel(ev);
  const time = hideTime ? null : timeLabel(ev);
  const price = hidePrice ? "" : priceLabel(ev.price, intl, freeText);
  const qr = qrFor(ev, settings, qrMap);
  const lineParts = [dateLabel(ev.startDate), time, place, price].filter(
    Boolean,
  );
  return (
    <div
      className="kk-event-list-featured"
      style={{ height: `${cardHeight}px` }}
    >
      {!hideImages && (
        <div
          className="kk-event-list-featured-image"
          style={imageStyle(ev, fallbackUrl)}
        />
      )}
      <div className="kk-event-list-featured-text">
        <div className="kk-event-list-title-line">
          <div className="kk-event-list-featured-title">
            {clampText(ev.title, TITLE_MAX_LENGTH)}
          </div>
          {!hideStatus && <KkStatusBadge status={ev.status} />}
        </div>
        <div className="kk-event-list-featured-line">
          {lineParts.map((part, i) => (
            <React.Fragment key={i}>
              {i > 0 && " · "}
              {part}
            </React.Fragment>
          ))}
        </div>
      </div>
      {qr && <img className="kk-event-list-qr" src={qr} alt={ev.url} />}
    </div>
  );
}
