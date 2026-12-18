import React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { IntlProvider } from "react-intl";
import { KkBookingColumnHeads } from "../../shared/templates/kk-booking/kk-booking-header.jsx";
import KkBookingSection from "../../shared/templates/kk-booking/kk-booking-section.jsx";
import { COLUMNS } from "../../shared/templates/kk-booking/useKkBookingModel.js";

afterEach(cleanup);

// No messages loaded: every label must fall back to its defaultMessage.
const withoutMessages = (node) =>
  render(
    <IntlProvider locale="da" messages={{}} onError={() => {}}>
      {node}
    </IntlProvider>,
  );

describe("kk-booking default messages", () => {
  it("labels every column in Danish without a message catalogue", () => {
    const { container } = withoutMessages(
      <KkBookingColumnHeads columns={COLUMNS} settings={{}} />,
    );
    const heads = [...container.querySelectorAll(".kk-booking-colhead")].map(
      (el) => el.textContent,
    );
    expect(heads).toEqual([
      "Hvornår",
      "Hvor",
      "Område",
      "Hvad",
      "Hvem",
      "Hold",
      "Omklædningsrum",
      "Bemærkninger",
    ]);
  });

  it.each([
    ["now", "Nu"],
    ["later", "Senere i dag"],
    ["finished", "Afsluttet"],
    ["today", "I dag"],
  ])("names section %s %s without a message catalogue", (section, text) => {
    const { container } = withoutMessages(
      <KkBookingSection
        section={section}
        rows={[]}
        isPaged={false}
        byComplex={false}
        columns={COLUMNS}
        vertical={false}
      />,
    );
    expect(
      container.querySelector(".kk-booking-section-heading").textContent,
    ).toBe(text);
  });
});
