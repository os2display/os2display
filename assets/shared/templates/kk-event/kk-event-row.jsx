import React from "react";
import { FormattedMessage, useIntl } from "react-intl";
import {
  CalendarIcon,
  DocumentIcon,
  GlobeIcon,
  MapPinIcon,
  TagIcon,
} from "../kk-common/kk-icons.jsx";
import { formatDateTime } from "../kk-common/kk-time.js";
import { priceLabel } from "../kk-common/kk-price.js";
import { clampText, htmlToText, urlHost } from "../kk-common/kk-text.js";
import KkStatusBadge from "../kk-common/kk-status-badge.jsx";

/**
 * Wrap a row value in its value span, or return null when there is nothing to
 * show — a row with no value renders nothing at all.
 *
 * @param {string} className The class on the value wrapper.
 * @param {string | JSX.Element | Array} value The value to wrap.
 * @returns {JSX.Element | null} The wrapped value.
 */
const textValue = (className, value) =>
  value ? <span className={className}>{value}</span> : null;

/**
 * The price text of an event, translated through the template's IntlProvider.
 *
 * @param {object} props Props.
 * @param {object} props.price The event's price (`{ free, text }`).
 * @param {string} [props.freeText] The editor's wording for a free event.
 * @returns {string} The price text.
 */
function KkEventPrice({ price, freeText }) {
  const intl = useIntl();
  return priceLabel(price, intl, freeText);
}

/**
 * Build the location block: venue, address and the formatted date-time.
 *
 * @param {object} event The current event.
 * @param {boolean} hideTime Suppress the date-time line, keeping venue and address.
 * @returns {Array<string | JSX.Element>} The non-empty lines of the location block.
 */
const locationLines = (event, hideTime) => {
  if (!event) {
    return [];
  }
  const lines = [];
  if (event.place?.name) {
    lines.push(event.place.name);
  }
  const city = [event.place?.postalCode, event.place?.city]
    .filter(Boolean)
    .join(" ");
  const address = [event.place?.streetAddress, city].filter(Boolean).join(", ");
  if (address) {
    lines.push(address);
  }
  if (!hideTime) {
    const { date, time } = formatDateTime(event);
    if (date && time) {
      lines.push(
        <>
          {date}{" "}
          <FormattedMessage
            id="timeAt"
            defaultMessage="kl. {time}"
            values={{ time }}
          />
        </>,
      );
    } else if (date) {
      lines.push(date);
    }
  }
  return lines;
};

/**
 * Resolve the url row: the QR code once it is generated, otherwise the text.
 *
 * @param {string} display The text to show (the host, or the override).
 * @param {string} target The url the QR code encodes.
 * @param {object} settings The slide content with defaults applied.
 * @param {object} ctx Render context.
 * @param {string} ctx.qrData The generated QR data url, when ready.
 * @returns {JSX.Element | null} The url value.
 */
const urlValue = (display, target, settings, { qrData }) => {
  if (settings.showQrCode && qrData) {
    return <img className="kk-event-qr-code" src={qrData} alt={target || ""} />;
  }
  // No QR code, or it is still generating: show the text until it is ready.
  return textValue("url-text", display);
};

/**
 * The title text with the event's status badge next to it, or null when there
 * is no title.
 *
 * @param {string} text The title text.
 * @param {object} settings The slide content with defaults applied.
 * @param {object} event The feed event.
 * @returns {JSX.Element | null} The title and badge.
 */
const titleValue = (text, settings, event) => {
  const title = textValue("title-text", text);
  if (!title) {
    return null;
  }
  return (
    <>
      {title}
      {!settings.hideStatus && <KkStatusBadge status={event?.status} />}
    </>
  );
};

/**
 * The rows of the content panel, in display order: title, description,
 * location, price, url.
 *
 * The row pattern — hide flag, override precedence, value wrapper, label with a
 * translation fallback, drop the row when empty — lives once, in buildRows()
 * below. A descriptor only says what is different about its row, so adding row
 * six (a target-group row, say) is one entry here rather than a sixth
 * copy of the pattern.
 *
 * - `key` — the `kk-event-row-*` class suffix and React key; `Icon` — the row
 *   icon.
 * - `hideKey`, `labelKey`, `overrideKey` — the content fields the row reads.
 *   `labelKey` doubles as the react-intl message id; `defaultLabel` is its
 *   Danish default message.
 * - `overrideValue(text, settings, ctx)` and `feedValue(settings, ctx)` return a
 *   finished node, or null when the row has nothing to show. `ctx` is `{ event,
 *   qrData }`.
 */
const ROW_DESCRIPTORS = [
  {
    key: "title",
    Icon: CalendarIcon,
    hideKey: "hideTitle",
    labelKey: "labelTitle",
    defaultLabel: "Overskrift på event",
    overrideKey: "overrideTitle",
    overrideValue: (text, settings, { event }) =>
      titleValue(text, settings, event),
    feedValue: (settings, { event }) =>
      titleValue(event?.title, settings, event),
  },
  {
    key: "description",
    Icon: DocumentIcon,
    hideKey: "hideDescription",
    labelKey: "labelDescription",
    defaultLabel: "Beskrivelse",
    overrideKey: "overrideDescription",
    overrideValue: (text, settings) =>
      textValue(
        "kk-event-description-text",
        clampText(text, settings.descriptionMaxLength),
      ),
    // The teaser wins; the HTML body is the fallback. Both are shown as text
    // cut at a word boundary, so feed markup is never rendered.
    feedValue: (settings, { event }) => {
      const text = event?.description || htmlToText(event?.descriptionHtml);
      return textValue(
        "kk-event-description-text",
        clampText(text, settings.descriptionMaxLength),
      );
    },
  },
  {
    key: "location",
    Icon: MapPinIcon,
    hideKey: "hideLocation",
    labelKey: "labelLocation",
    defaultLabel: "Lokation og tidspunkt",
    overrideKey: "overrideLocation",
    overrideValue: (text) => textValue("kk-event-location-text", text),
    feedValue: (settings, { event }) => {
      const lines = locationLines(event, settings.hideTime);
      if (lines.length === 0) {
        return null;
      }
      // Keyed by position: a venue named like its address line would
      // otherwise give two children the same key, and the date-time line is
      // an element, not a string.
      return textValue(
        "kk-event-location-text",
        lines.map((line, index) => (
          // eslint-disable-next-line react/no-array-index-key
          <span key={index} className="kk-event-line">
            {line}
          </span>
        )),
      );
    },
  },
  {
    key: "price",
    Icon: TagIcon,
    hideKey: "hidePrice",
    labelKey: "labelPrice",
    defaultLabel: "Pris",
    overrideKey: "overridePrice",
    overrideValue: (text) => textValue("price-text", text),
    // The free wording is translated, so the text is resolved in a
    // component under the template's IntlProvider; a price with neither a
    // free flag nor a text has no row.
    feedValue: (settings, { event }) =>
      event?.price?.free || event?.price?.text
        ? textValue(
            "price-text",
            <KkEventPrice price={event.price} freeText={settings.freeText} />,
          )
        : null,
  },
  {
    key: "url",
    Icon: GlobeIcon,
    hideKey: "hideUrl",
    labelKey: "labelUrl",
    defaultLabel: "URL",
    overrideKey: "overrideUrl",
    overrideValue: (text, settings, ctx) => urlValue(text, text, settings, ctx),
    feedValue: (settings, ctx) =>
      urlValue(urlHost(ctx.event?.url), ctx.event?.url, settings, ctx),
  },
];

/**
 * Compose the visible rows.
 *
 * A row with no value renders nothing — including its separator. A non-empty
 * override replaces the feed value; an empty override never blanks a row.
 *
 * @param {object} settings The slide content with defaults applied.
 * @param {object} ctx Render context: `{ event, qrData }`.
 * @returns {object[]} The rows to render.
 */
export const buildRows = (settings, ctx) =>
  ROW_DESCRIPTORS.flatMap((row) => {
    if (settings[row.hideKey]) {
      return [];
    }
    const override = settings[row.overrideKey];
    const value = override
      ? row.overrideValue(override, settings, ctx)
      : row.feedValue(settings, ctx);
    if (!value) {
      return [];
    }
    return [
      {
        key: row.key,
        Icon: row.Icon,
        label: settings[row.labelKey] || (
          <FormattedMessage
            id={row.labelKey}
            defaultMessage={row.defaultLabel}
          />
        ),
        value,
      },
    ];
  });

/**
 * One row of the content panel, with the separator above it when it is not the
 * first.
 *
 * @param {object} props Props.
 * @param {object} props.row The row from buildRows().
 * @param {boolean} props.separator Whether to draw the separator above the row.
 * @param {boolean} props.hideIcons Hide the row icon.
 * @param {boolean} props.hideLabels Hide the row label.
 * @returns {JSX.Element} The row.
 */
export default function KkEventRow({ row, separator, hideIcons, hideLabels }) {
  return (
    <>
      {separator && <div className="kk-event-separator" />}
      <div className={`kk-event-row kk-event-row-${row.key}`}>
        {!hideIcons && (
          <span className="kk-event-icon">
            <row.Icon />
          </span>
        )}
        <span className="kk-event-row-content">
          {!hideLabels && row.label && (
            <span className="kk-event-label">{row.label}</span>
          )}
          <span className="kk-event-value">{row.value}</span>
        </span>
      </div>
    </>
  );
}
