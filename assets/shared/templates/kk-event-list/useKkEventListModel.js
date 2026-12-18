import { useLayoutEffect, useMemo, useRef, useState } from "react";
import dayjs from "dayjs";
import { getFirstMediaUrlFromField } from "../../slide-utils/slide-util.jsx";
import { DEFAULT_DURATION } from "../../slide-utils/duration.js";
import useMultipleEntrySlideExecution from "../../slide-utils/useMultipleEntrySlideExecution.js";
import { dateLabel, inZone } from "../kk-common/kk-time.js";
import { httpUrl } from "../kk-common/kk-url.js";
import { useQrDataUrls } from "../kk-common/kk-qr.js";
import useCrossFade from "../kk-common/useCrossFade.js";
import { FIT_MIN_PX, regionScale, rootSizePx } from "../kk-common/kk-fit.js";
import { feedState } from "../kk-common/kk-feed-state.js";
import {
  LOGO_DEFAULTS,
  buildLogoClasses,
  themeLogoUrl,
} from "../kk-common/kk-logo.js";
import { positiveIntOr } from "../kk-common/kk-text.js";
import useRegion from "../kk-common/useRegion.js";
import useFontEpoch from "../kk-common/useFontEpoch.js";

// Cross-fade between pages, as in kk-event.
export const ANIMATION_DURATION = 500;
const DEFAULT_MAX_EVENTS = 12;

// The list's type is a step up from kk-event's panel type: rows are read from
// further away than a paragraph is. Applied to the root size derived from the
// measured region and the editor's font size.
const LIST_TYPE_SCALE = 1.3;
// One row's height, in em of the list type. The number of rows per page is
// the measured body height divided by it. The stylesheet receives the same
// number as --kk-event-list-row-em so the two cannot drift.
export const ROW_EM = 4.6;
// The featured card's share of the body height.
const FEATURE_SHARE = 0.4;

// Stand-in events for the admin's live preview, used only when the slide has
// no feedData key at all and the execution id is a preview's. Never used for an
// empty real feed.
const SAMPLE_EVENTS = [
  {
    id: "preview-sample-1",
    title: "Repair Café Brønshøj",
    startDate: "2026-10-02T16:00:00+02:00",
    endDate: "2026-10-02T19:00:00+02:00",
    allDay: false,
    place: { name: "BRØK", streetAddress: "Brønshøj Torv 4" },
    price: { free: true },
  },
  {
    id: "preview-sample-2",
    title: "Koncert: Københavns Drengekor",
    startDate: "2026-10-02T19:30:00+02:00",
    allDay: false,
    place: { name: "Nikolaj Kunsthal" },
    price: { free: false, text: "120 kr." },
  },
  {
    id: "preview-sample-3",
    title: "Loppemarked",
    startDate: "2026-10-03T10:00:00+02:00",
    allDay: false,
    place: { name: "Toftegårds Plads" },
    price: { free: true },
  },
];

const CONTENT_DEFAULTS = {
  duration: DEFAULT_DURATION,
  maxEvents: DEFAULT_MAX_EVENTS,
  hideHeader: false,
  hideHeaderDate: false,
  featureFirst: "auto",
  hideGroupByDay: false,
  fontSize: "font-size-m",
  hideImages: false,
  hidePlace: false,
  hideTime: false,
  hidePrice: false,
  hideStatus: false,
  showQrCode: false,
  showLogo: false,
  logoMargin: false,
};

/**
 * Flatten, de-duplicate by id, sort by startDate and cap the feed data.
 *
 * `feedData` may be a flat list or one list per feed.
 *
 * An event without a start sorts last. The sort is stable.
 *
 * @param {Array} feedData The slide's feed data.
 * @param {number} maxEvents The cap.
 * @param {boolean} [keepOrder] Keep the feed's order (a hand-picked feed).
 * @returns {object[]} The events to show.
 */
export const mergeEvents = (feedData, maxEvents, keepOrder = false) => {
  const seen = new Set();
  const merged = [];
  [feedData].flat(2).forEach((ev) => {
    if (!ev || typeof ev !== "object") {
      return;
    }
    if (ev.id) {
      if (seen.has(ev.id)) {
        return;
      }
      seen.add(ev.id);
    }
    merged.push(ev);
  });
  const startOf = (ev) => {
    const t = ev.startDate ? Date.parse(ev.startDate) : NaN;
    return Number.isNaN(t) ? Infinity : t;
  };
  if (!keepOrder) {
    merged.sort((a, b) => {
      const [x, y] = [startOf(a), startOf(b)];
      if (x === y) {
        return 0;
      }
      return x < y ? -1 : 1;
    });
  }
  return maxEvents > 0 ? merged.slice(0, maxEvents) : merged;
};

/**
 * Split a page's rows into date groups: consecutive events on the same day
 * share one date block unless grouping is off.
 *
 * @param {object[]} pageEvents The events on the page.
 * @param {boolean} groupByDay Whether same-day events share a block.
 * @returns {object[]} Groups `{ key, start, events }`.
 */
export const groupEvents = (pageEvents, groupByDay) => {
  const groups = [];
  pageEvents.forEach((ev, index) => {
    const start = inZone(ev.startDate);
    const day = start ? start.format("YYYY-MM-DD") : null;
    const last = groups[groups.length - 1];
    if (groupByDay && last && day !== null && last.day === day) {
      last.events.push(ev);
      return;
    }
    groups.push({
      key: `${ev.id || "event"}-${index}`,
      day,
      start,
      events: [ev],
    });
  });
  return groups;
};

/**
 * The place of an event, kept short for a one-line row.
 *
 * @param {object} ev The event.
 * @returns {string} The place name, or its address when it has no name.
 */
export const placeLabel = (ev) =>
  ev.place?.name || ev.place?.streetAddress || ev.place?.city || "";

/**
 * Everything the list renders, from the slide, its content and now: the
 * settings, the logo, the measured region and type size, the pages, the
 * current page and its date groups, the cross-fade state and image/QR sources.
 * The refs are handed back for the markup to attach.
 *
 * @param {object} props Props.
 * @param {object} props.slide The slide.
 * @param {object} props.content The slide content.
 * @param {number} props.run Run id. Changes each time the slide should run.
 * @param {Function} props.slideDone Function to invoke when the slide is done playing.
 * @returns {object} The model.
 */
export default function useKkEventListModel({
  slide,
  content,
  run,
  slideDone,
}) {
  // A cleared cap saves null, which must not replace the default.
  const settings = {
    ...CONTENT_DEFAULTS,
    ...(content || {}),
    maxEvents: positiveIntOr(content?.maxEvents, DEFAULT_MAX_EVENTS),
  };
  const {
    duration,
    maxEvents,
    featureFirst,
    hideGroupByDay,
    fontSize,
    showQrCode,
    fallbackImage,
    showLogo,
    logoSize,
    logoPosition,
    logoMargin,
  } = settings;

  const logo = slide?.theme?.logo;
  const logoUrl = themeLogoUrl(logo, showLogo);
  const position = logoPosition || LOGO_DEFAULTS.logoPosition;
  const logoClasses = buildLogoClasses({
    logoMargin,
    logoSize,
    logoPosition: position,
  });
  const logoTop = Boolean(logoUrl) && position.startsWith("logo-position-top-");
  const logoBottom = Boolean(logoUrl) && !logoTop;
  const logoLeft = position.endsWith("-left");

  const rootRef = useRef(null);
  const bodyRef = useRef(null);
  const probeRef = useRef(null);
  const [measuredRowHeight, setMeasuredRowHeight] = useState(0);

  const { feedData, mediaData = {} } = slide;
  const eventIds = slide?.feed?.configuration?.eventIds;
  const keepOrder = Array.isArray(eventIds) && eventIds.length > 0;

  // See kk-event: feedState decides on the execution id. No feedData key in a
  // preview execution shows the sample; an empty array, or any missing feedData
  // on a real screen, is an empty feed and renders nothing.
  const events = useMemo(() => {
    const state = feedState(feedData, slide.executionId);
    if (state === "preview") return SAMPLE_EVENTS;
    if (state === "empty") return [];
    return mergeEvents(feedData, maxEvents, keepOrder);
  }, [feedData, maxEvents, keepOrder, slide.executionId]);

  // Measure the component's OWN container and its body (the room left for
  // rows once the header and footer have taken theirs). Orientation follows
  // the container, so a half-width region of a split screen is vertical.
  // Layout size, not getBoundingClientRect: an ancestor that scales the
  // template with a transform (the admin preview) would otherwise shrink
  // the measurement but not the layout it is compared with.
  const {
    width: containerWidth,
    height: containerHeight,
    orientation,
  } = useRegion(rootRef, { client: true });
  const { height: bodyHeight } = useRegion(bodyRef, { client: true });
  // Re-measured once the theme's font has loaded: the probe row is taken on
  // fallback metrics otherwise.
  const fontEpoch = useFontEpoch(slide?.theme?.cssStyles);

  // The type size: the region's scale, the editor's size, the list step-up,
  // and never below the legibility floor (shared with kk-event).
  const scale = regionScale(containerWidth, containerHeight);
  const listSize = Math.max(
    rootSizePx(scale, fontSize) * LIST_TYPE_SCALE,
    FIT_MIN_PX * scale,
  );

  const featured =
    events.length > 0 &&
    (featureFirst === "always" ||
      (featureFirst !== "never" && orientation === "vertical"));
  const featuredEvent = featured ? events[0] : null;
  const listEvents = featured ? events.slice(1) : events;

  // Paging: how many rows fit the body at this type size. Measured, not
  // guessed; the type is never shrunk to fit more rows.
  // The row height is read off a hidden probe row rather than computed, so
  // the page size is counted in the height the browser really gives a row.
  useLayoutEffect(() => {
    if (probeRef.current) {
      setMeasuredRowHeight(probeRef.current.offsetHeight);
    }
  }, [listSize, containerWidth, containerHeight, fontEpoch]);
  const rowHeight = measuredRowHeight || listSize * ROW_EM;
  const cardHeight = featured ? bodyHeight * FEATURE_SHARE : 0;
  const pages = useMemo(() => {
    if (!(bodyHeight > 0) || events.length === 0) {
      return [];
    }
    const perPage = Math.max(1, Math.floor(bodyHeight / rowHeight));
    const firstPage = featured
      ? Math.max(0, Math.floor((bodyHeight - cardHeight) / rowHeight))
      : perPage;
    const result = [listEvents.slice(0, firstPage)];
    for (let i = firstPage; i < listEvents.length; i += perPage) {
      result.push(listEvents.slice(i, i + perPage));
    }
    return result;
  }, [bodyHeight, rowHeight, cardHeight, featured, listEvents, events.length]);

  const pageCount = pages.length;

  // The pages are the hook's entries: it owns the timing, the hand-over after
  // the last page, and an empty feed (slideDone after 1 s).
  const { entryIndex, entryDuration } = useMultipleEntrySlideExecution({
    entries: pages,
    run,
    slide,
    slideDone,
    entryDuration: duration,
  });
  const currentPage =
    pageCount > 0 ? Math.min(entryIndex ?? 0, pageCount - 1) : 0;

  // Fallback image through the slide-util helper (never hand-built).
  const fallbackUrl = useMemo(
    () =>
      getFirstMediaUrlFromField(
        mediaData,
        fallbackImage ? [fallbackImage] : [],
      ) || "",
    [mediaData, fallbackImage],
  );

  // One QR code per distinct event url (see kk-common/kk-qr.js).
  const qrMap = useQrDataUrls(
    showQrCode ? events.map((ev) => httpUrl(ev.url)).filter(Boolean) : [],
  );

  // Cross-fade: fade the page out shortly before the hook swaps to the next
  // one, and back in once it has. The last page stays until slideDone.
  const show = useCrossFade({
    entryIndex,
    entryCount: pageCount,
    entryDuration,
    fadeMs: ANIMATION_DURATION,
    active: Boolean(run),
  });

  const page = pageCount > 0 ? pages[currentPage] : [];

  return {
    settings,
    rootRef,
    bodyRef,
    probeRef,
    logoUrl,
    logoClasses,
    logoTop,
    logoBottom,
    logoLeft,
    containerWidth,
    containerHeight,
    orientation,
    listSize,
    featured,
    featuredEvent,
    cardHeight,
    pages,
    pageCount,
    currentPage,
    groups: groupEvents(page, !hideGroupByDay),
    fallbackUrl,
    qrMap,
    show,
    todayLabel: dateLabel(dayjs()),
  };
}
