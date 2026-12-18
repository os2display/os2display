import { useMemo } from "react";
import { DEFAULT_DURATION } from "../../slide-utils/duration.js";
import { formatClock } from "../kk-common/kk-time.js";
import { feedState } from "../kk-common/kk-feed-state.js";
import { LOGO_DEFAULTS } from "../kk-common/kk-logo.js";

// The facility's own use: bookingBy values summarised in the footer.
const DEFAULT_HOUSE_BOOKING_NAMES = "Anlæggets egen brug";

// Content defaults, applied to a field the slide's content does not carry.
//
// Every boolean defaults to false: the admin's checkbox writes a value only
// when toggled, so a feature that is ON while its key is absent needs a
// `hide*` toggle, and `show*` is for what is off by default.
const CONTENT_DEFAULTS = {
  duration: DEFAULT_DURATION,
  title: "",
  hideNowSection: false,
  showFinished: false,
  hideClock: false,
  fontSize: "font-size-m",
  hideTime: false,
  hidePlace: false,
  hideActivity: false,
  hideBookingBy: false,
  hideRemarks: false,
  hideChangingRooms: false,
  houseBookingNames: DEFAULT_HOUSE_BOOKING_NAMES,
  showHouseBookingsAsRows: false,
  showLogo: false,
  ...LOGO_DEFAULTS,
  logoMargin: false,
};

// Column widths. Fractions share what the fixed-width time column leaves; the
// unit is the root font size, so the header row and the body rows line up
// whatever size their own text is.
const UNIT = "var(--kk-booking-unit)";

/**
 * The columns, in reading order: Hvornår, Hvor, Hvad, Hvem.
 *
 * - `hideKey` / `labelKey` — the content fields the column reads; `labelKey`
 *   doubles as the react-intl message id of the default label.
 * - `defaultLabel` — the Danish default label, passed as `defaultMessage`.
 * - `group` — `primary` (time and place, large) or `secondary` (the rest).
 * - `always` — drawn even when every row's value is empty.
 * - `value(booking, ctx)` — the cell text.
 */
export const COLUMNS = [
  {
    key: "time",
    group: "primary",
    hideKey: "hideTime",
    labelKey: "labelTime",
    defaultLabel: "Hvornår",
    width: `calc(${UNIT} * 12)`,
    always: true,
    value: (booking, { formatClock: format }) =>
      `${format(booking.startMs)}–${format(booking.endMs)}`,
  },
  {
    key: "place",
    group: "primary",
    hideKey: "hidePlace",
    labelKey: "labelPlace",
    defaultLabel: "Hvor",
    width: "minmax(0, 1.6fr)",
    always: true,
    value: (booking) => booking.facility,
  },
  {
    key: "area",
    group: "secondary",
    labelKey: "labelArea",
    defaultLabel: "Område",
    width: "minmax(0, 0.8fr)",
    needsSeveralAreas: true,
    value: (booking) => booking.area,
  },
  {
    key: "activity",
    group: "secondary",
    hideKey: "hideActivity",
    labelKey: "labelActivity",
    defaultLabel: "Hvad",
    width: "minmax(0, 1.1fr)",
    value: (booking) => booking.activity,
  },
  {
    key: "bookingBy",
    group: "secondary",
    hideKey: "hideBookingBy",
    labelKey: "labelBookingBy",
    defaultLabel: "Hvem",
    width: "minmax(0, 1.3fr)",
    value: (booking) => booking.bookingBy,
  },
  {
    key: "team",
    group: "secondary",
    labelKey: "labelTeam",
    defaultLabel: "Hold",
    width: "minmax(0, 0.7fr)",
    value: (booking) => booking.team,
  },
  {
    key: "changingRooms",
    group: "secondary",
    hideKey: "hideChangingRooms",
    labelKey: "labelChangingRooms",
    defaultLabel: "Omklædningsrum",
    width: "minmax(0, 0.9fr)",
    value: (booking) => booking.changingRooms,
  },
  {
    key: "remarks",
    group: "secondary",
    hideKey: "hideRemarks",
    labelKey: "labelRemarks",
    defaultLabel: "Bemærkninger",
    width: "minmax(0, 1.4fr)",
    value: (booking) => booking.remarks,
  },
];

export const SECTION_ORDER = ["now", "today", "later", "finished"];

/**
 * Stand-in bookings for the admin's live preview, used only when the slide has
 * no feedData at all and the execution id is a preview's. Built from the clock so the preview shows a
 * running and an upcoming booking whenever it is opened.
 *
 * @param {number} now The current time, in ms.
 * @returns {object[]} Sample bookings.
 */
const sampleBookings = (now) => {
  const hour = 3600;
  const seconds = Math.floor(now / 1000);
  const row = (code, from, to, facility, activity, bookingBy) => ({
    bookingcode: code,
    remarks: "",
    startTime: seconds + from * hour,
    endTime: seconds + to * hour,
    complex: "Idrætspark",
    area: "Fodbold",
    facility,
    activity,
    team: "",
    bookingBy,
    changingRooms: "",
  });
  return [
    row("PREVIEW-1", -1, 2, "Bane 1 - kunst", "Fodbold", "Klub A"),
    row("PREVIEW-2", 1, 3, "Bane 2 - kunst", "Fodbold", "Klub B"),
    row("PREVIEW-3", 2, 4, "Bane 3 - græs", "Fodbold, 7-Mands", "Klub C"),
  ];
};

/**
 * Split the editor's house-booking list into comparable names.
 *
 * @param {string} text One name per line.
 * @returns {string[]} Trimmed, lower-cased, non-empty names.
 */
const parseHouseNames = (text) =>
  String(text || "")
    .split(/\r?\n/)
    .map((line) => line.trim().toLowerCase())
    .filter(Boolean);

/**
 * The columns drawn for the rows on screen.
 *
 * A column is drawn when it is not hidden and at least one row on this page
 * has a value for it. The columns empty on this page do not take
 * width. `area` additionally needs the slide to span several areas.
 *
 * @param {object} settings The slide settings.
 * @param {object[]} pageRows The rows on screen.
 * @param {boolean} severalAreas Whether the slide spans several areas.
 * @returns {object[]} The visible columns.
 */
export const visibleColumns = (settings, pageRows, severalAreas) =>
  COLUMNS.filter((column) => {
    if (column.hideKey && settings[column.hideKey]) {
      return false;
    }
    if (column.needsSeveralAreas && !severalAreas) {
      return false;
    }
    if (column.always) {
      return true;
    }
    return pageRows.some((b) => column.value(b, { formatClock }));
  });

/**
 * The model of a booking slide: settings, display lists and labels.
 *
 * @param {object} args Arguments.
 * @param {object} args.slide The slide.
 * @param {object} args.content The slide content.
 * @param {string} args.executionId Unique id for the instance.
 * @param {number} args.now The current time, in ms.
 * @returns {object} The model.
 */
export default function useKkBookingModel({
  slide,
  content,
  executionId,
  now,
}) {
  const settings = { ...CONTENT_DEFAULTS, ...(content || {}) };
  const { title, hideNowSection, showFinished, houseBookingNames } = settings;
  const { showHouseBookingsAsRows } = settings;

  const { feedData } = slide;

  // slide.feedData of a brnd-booking feed is `{ title, bookings: [...] }`.
  // feedState decides on the execution id: `undefined` in a preview execution
  // shows the sample; on a real screen, and for a feed that returned nothing,
  // the list is empty, never a sample. The list of bookings is what the feed
  // state is decided on; a missing feed stays missing.
  const bookingsFeed =
    feedData === undefined ? undefined : (feedData?.bookings ?? null);
  const state = feedState(bookingsFeed, executionId);
  const rawBookings = useMemo(() => {
    if (state === "preview") return sampleBookings(now);
    return state === "events" ? bookingsFeed : [];
  }, [state, bookingsFeed, now]);

  // Classify against the clock, then sort and split into the display lists.
  const model = useMemo(() => {
    const houseNames = parseHouseNames(houseBookingNames);
    const bookings = rawBookings
      .filter((b) => Number.isFinite(b.startTime) && Number.isFinite(b.endTime))
      .map((b) => ({
        ...b,
        startMs: b.startTime * 1000,
        endMs: b.endTime * 1000,
      }));

    const isHouse = (b) =>
      !showHouseBookingsAsRows &&
      houseNames.includes(
        String(b.bookingBy || "")
          .trim()
          .toLowerCase(),
      );

    const active = bookings.filter((b) => b.endMs > now);
    const finished = showFinished
      ? bookings.filter((b) => b.endMs <= now && !isHouse(b))
      : [];
    const house = active.filter(isHouse);
    const shown = active.filter((b) => !isHouse(b));

    const several = (list) =>
      new Set(list.map((b) => b.complex || "")).size > 1;
    const byComplex = several([...shown, ...finished]);
    const sorter = (a, b) =>
      (byComplex
        ? String(a.complex || "").localeCompare(String(b.complex || ""), "da")
        : 0) ||
      a.startMs - b.startMs ||
      String(a.facility || "").localeCompare(String(b.facility || ""), "da");

    const current = shown.filter((b) => b.startMs <= now).sort(sorter);
    const upcoming = shown.filter((b) => b.startMs > now).sort(sorter);

    let nowList = [];
    let paged = [];
    if (hideNowSection) {
      paged = [...current, ...upcoming]
        .sort(sorter)
        .map((b) => ({ ...b, section: "today" }));
    } else {
      nowList = current.map((b) => ({ ...b, section: "now" }));
      paged = upcoming.map((b) => ({ ...b, section: "later" }));
    }
    paged = [
      ...paged,
      ...finished.sort(sorter).map((b) => ({ ...b, section: "finished" })),
    ];

    return {
      nowList,
      paged,
      house: house.sort((a, b) => a.startMs - b.startMs),
      houseLabel: String(houseBookingNames || "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .find(Boolean),
      byComplex,
      severalAreas:
        new Set([...shown, ...finished].map((b) => b.area || "")).size > 1,
    };
  }, [
    rawBookings,
    now,
    houseBookingNames,
    showHouseBookingsAsRows,
    showFinished,
    hideNowSection,
  ]);

  const isEmpty =
    model.nowList.length === 0 &&
    model.paged.length === 0 &&
    !model.house.length;

  const displayTitle =
    title ||
    (Array.isArray(feedData?.bookings) ? feedData.bookings[0]?.complex : "") ||
    feedData?.title ||
    (state === "preview" ? "Idrætspark" : "");

  return { ...model, settings, isEmpty, displayTitle };
}
