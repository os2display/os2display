import dayjs from "dayjs";
import localeDa from "dayjs/locale/da";
import localizedFormat from "dayjs/plugin/localizedFormat";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

// One-time dayjs setup. localizedFormat is required by the date helpers below;
// utc + timezone let them render in the events' own zone (see EVENT_TIMEZONE).
dayjs.extend(localizedFormat);
dayjs.extend(utc);
dayjs.extend(timezone);

// EVENT_OUTPUT dates are ISO-8601 with an offset, expressed in this zone.
// Rendered in it explicitly rather than in the device's zone: a
// screen player imaged with its clock on UTC -- common for a kiosk build --
// would otherwise show a 16:00 event as 14:00 to the people standing in
// front of it.
export const EVENT_TIMEZONE = "Europe/Copenhagen";

/**
 * A date as a dayjs object in the events' own zone, Danish locale.
 *
 * @param {string} iso ISO-8601 date with offset.
 * @returns {object | null} The dayjs object, or null when absent / invalid.
 */
export const inZone = (iso) => {
  if (!iso) {
    return null;
  }
  const d = dayjs(iso).tz(EVENT_TIMEZONE).locale(localeDa);
  return d.isValid() ? d : null;
};

/**
 * A time of day in the events' own zone.
 *
 * @param {number} ms Epoch milliseconds.
 * @returns {string} HH:mm.
 */
export const formatClock = (ms) => dayjs(ms).tz(EVENT_TIMEZONE).format("HH:mm");

/**
 * Capitalize the first letter of a string. Used for the Danish weekday which
 * dayjs renders lower-case.
 *
 * @param {string} s The string to capitalize.
 * @returns {string} The capitalized string.
 */
export const capitalize = (s) =>
  s ? s.charAt(0).toUpperCase() + s.slice(1) : "";

/**
 * The day of a date in Danish: `Mandag d. 22. juni`, or with `withD: false`
 * `Mandag 22. juni`. Rendered in the events' own zone.
 *
 * @param {string | number | Date | object} value Anything dayjs accepts.
 * @param {object} [options] Options.
 * @param {boolean} [options.withD] Include the `d.` before the day number.
 * @returns {string} The label, or "" for an absent or invalid value.
 */
export const dateLabel = (value, { withD = true } = {}) => {
  if (!value || !dayjs(value).isValid()) {
    return "";
  }
  const d = dayjs(value).tz(EVENT_TIMEZONE).locale(localeDa);
  return `${capitalize(d.format("dddd"))} ${withD ? "d. " : ""}${d.format(
    "D",
  )}. ${d.format("MMMM")}`;
};

/**
 * The time of day of an event: `10:00 – 12:00`, or `10:00` without a valid
 * end. Rendered in the events' own zone. The `kl.` before it is the
 * templates' `timeAt` message.
 *
 * @param {string | number | Date | object} start The start.
 * @param {string | number | Date | object} [end] The end.
 * @returns {string} The label, or "" for an absent or invalid start.
 */
export const timeRangeLabel = (start, end) => {
  if (!start || !dayjs(start).isValid()) {
    return "";
  }
  const s = dayjs(start).tz(EVENT_TIMEZONE);
  const e = end && dayjs(end).isValid() ? dayjs(end).tz(EVENT_TIMEZONE) : null;
  return `${s.format("HH:mm")}${e ? ` – ${e.format("HH:mm")}` : ""}`;
};

/**
 * Format the date-time of an event in Danish, in the date-time formats the editors were shown.
 *
 * Same day: date `Mandag d. 22. juni`, time `16:00` (`16:00 – 19:00` when an
 * end exists). Multi-day: date `22. juni – 24. juni 2025`, no time. All day:
 * the date only, no time. The caller renders the time with the `timeAt`
 * message (`kl. {time}`).
 *
 * `allDay` is the feed's answer, not this template's: the feed's mapper decides it and ships it as a field on EVENT_OUTPUT, so the rule lives in one
 * layer and one language.
 *
 * @param {object} ev The event (an EVENT_OUTPUT item).
 * @param {string} ev.startDate ISO start date.
 * @param {string} [ev.endDate] ISO end date.
 * @param {boolean} [ev.allDay] Whether the event is all-day.
 * @returns {{date: string, time: string}} The parts; each is "" when absent.
 */
export const formatDateTime = ({ startDate, endDate, allDay }) => {
  if (!startDate || !dayjs(startDate).isValid()) {
    return { date: "", time: "" };
  }
  const start = dayjs(startDate).tz(EVENT_TIMEZONE).locale(localeDa);
  // An invalid end date is treated as no end date.
  const end =
    endDate && dayjs(endDate).isValid()
      ? dayjs(endDate).tz(EVENT_TIMEZONE).locale(localeDa)
      : null;
  const sameDay = end ? start.isSame(end, "day") : true;

  const datePart = dateLabel(start);

  if (sameDay) {
    if (allDay === true) {
      return { date: datePart, time: "" };
    }
    return { date: datePart, time: timeRangeLabel(start, end) };
  }

  // Multi-day: start without year, end with year.
  return {
    date: `${start.format("D")}. ${start.format("MMMM")} – ${end.format(
      "D",
    )}. ${end.format("MMMM")} ${end.format("YYYY")}`,
    time: "",
  };
};
