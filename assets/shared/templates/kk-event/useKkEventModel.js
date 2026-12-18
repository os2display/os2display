import { useMemo } from "react";
import useMultipleEntrySlideExecution from "../../slide-utils/useMultipleEntrySlideExecution.js";
import { DEFAULT_DURATION } from "../../slide-utils/duration.js";
import { getFirstMediaUrlFromField } from "../../slide-utils/slide-util.jsx";
import { feedState } from "../kk-common/kk-feed-state.js";
import { LOGO_DEFAULTS, themeLogoUrl } from "../kk-common/kk-logo.js";
import { positiveIntOr } from "../kk-common/kk-text.js";

// Default description truncation length.
const DEFAULT_DESCRIPTION_MAX_LENGTH = 220;

// Stand-in event for the admin's live preview, used only for a preview
// execution id when the slide has no feedData key at all. It is never used for
// an empty feed on a real screen; see the note on `events`.
//
// The wording is the sketches' own ("Overskrift på event", "Repair Café
// Brønshøj"), so the preview reads as the design document the editor was shown,
// and so nobody mistakes it for a real event from BrugByen.
const SAMPLE_EVENT = {
  id: "preview-sample",
  title: "Repair Café Brønshøj",
  description:
    "Pust nyt liv i dine defekte sager i Bevægelsen lige ved siden af BRØK! Ingen tilmelding – bare duk op.",
  startDate: "2026-06-22T16:00:00+02:00",
  endDate: "2026-06-22T19:00:00+02:00",
  allDay: false,
  url: "https://brugbyen.kk.dk/det-sker/repair-cafe-bronshoj",
  place: {
    name: "Brønshøj Bevægelseshus (BRØK)",
    streetAddress: "Brønshøj Torv 4",
    postalCode: "2700",
    city: "Brønshøj",
  },
  price: { free: true },
};

// Content defaults, applied to a field the slide's content does not carry: a
// slide saved before the field existed, a box the editor never touched, a dev
// fixture that omits it. One place, so a row descriptor can read
// `settings[row.hideKey]`.
//
// Every boolean here defaults to false: `hide*` for what the sketch shows by
// default, `show*` for what it does not (QR code, logo). The `hide*` fields
// are kept as they are because renaming them to `show*` would break the
// slides already saved with them.
const CONTENT_DEFAULTS = {
  duration: DEFAULT_DURATION,
  splitHorizontal: "60-40",
  splitVertical: "40-60",
  reversed: false,
  fontSize: "font-size-m",
  mediaContain: false,
  hideIcons: false,
  hideLabels: false,
  hideSeparators: false,
  hideTitle: false,
  hideDescription: false,
  hideLocation: false,
  hidePrice: false,
  hideUrl: false,
  hideTime: false,
  hideStatus: false,
  descriptionMaxLength: DEFAULT_DESCRIPTION_MAX_LENGTH,
  showQrCode: false,
  showLogo: false,
  ...LOGO_DEFAULTS,
  logoMargin: false,
};

/**
 * The data of one KkEvent render: settings with defaults, the events to rotate
 * through, the current event, the paging state and the fallback image.
 *
 * @param {object} args Arguments.
 * @param {object} args.slide The slide.
 * @param {object} args.content The slide content.
 * @param {number} args.run Run id. Changes each time the slide should run.
 * @param {Function} args.slideDone Function to invoke when the slide is done.
 * @returns {object} The model.
 */
export default function useKkEventModel({ slide, content, run, slideDone }) {
  // The row descriptors read their fields off `settings` by name, so the
  // defaults are applied once here rather than per field.
  // A cleared length saves null, which must not replace the default.
  const settings = {
    ...CONTENT_DEFAULTS,
    ...(content || {}),
    descriptionMaxLength: positiveIntOr(
      content?.descriptionMaxLength,
      DEFAULT_DESCRIPTION_MAX_LENGTH,
    ),
  };
  const { duration, maxEvents, fallbackImage, showLogo } = settings;

  const logo = slide?.theme?.logo;
  const logoUrl = themeLogoUrl(logo, showLogo);

  // The feed delivers EVENT_OUTPUT items and the template renders
  // them as they arrive: title, description, descriptionHtml, image, url,
  // startDate, endDate, allDay, place{}, price{}. Adapting another source is
  // the feed side's job, so a new source never changes this file.
  const { feedData } = slide;

  // The events to rotate through, capped at maxEvents.
  //
  // The two empty cases are not the same thing, and conflating them is what
  // made the admin's live preview a blank rectangle:
  //
  //   feedData === undefined  in a preview execution id (the admin's preview
  //                           of a slide with no feed data to hand). Render
  //                           the sample above, so the editor can see
  //                           what their labels, toggles, split, theme and
  //                           logo choices actually look like. This is the
  //                           whole point of a live preview.
  //   feedData === []         a real feed that returned nothing. Render no
  //                           event at all and hand control back after a
  //                           second. A screen must never invent an event
  //                           that is not on.
  const events = useMemo(() => {
    const state = feedState(feedData, slide.executionId);
    if (state === "preview") {
      return [SAMPLE_EVENT];
    }
    if (state === "empty") {
      return [];
    }
    return maxEvents && maxEvents > 0 ? feedData.slice(0, maxEvents) : feedData;
  }, [feedData, maxEvents, slide.executionId]);

  // The hook cycles the events and owns slideDone, including the empty feed
  // (it hands control back after 1 s). The cross-fade is timed from the
  // duration the hook actually uses.
  const {
    currentEntry: event,
    entryIndex,
    entryDuration,
  } = useMultipleEntrySlideExecution({
    entries: events,
    run,
    slide,
    slideDone,
    entryDuration: duration,
  });

  // Resolve the fallback image through the slide-util helper (never hand-built).
  const fallbackUrl = useMemo(
    () =>
      getFirstMediaUrlFromField(
        slide?.mediaData,
        fallbackImage ? [fallbackImage] : [],
      ) || "",
    [slide, fallbackImage],
  );

  return {
    settings,
    logoUrl,
    event,
    entryIndex,
    entryCount: events.length,
    entryDuration,
    fallbackUrl,
  };
}
