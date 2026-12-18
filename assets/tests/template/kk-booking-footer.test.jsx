import React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { IntlProvider } from "react-intl";
import KkBookingFooter from "../../shared/templates/kk-booking/kk-booking-footer.jsx";
import { readFileSync } from "node:fs";
import da from "../../shared/templates/kk-booking/lang/da.json";

afterEach(cleanup);

const house = Array.from({ length: 20 }, (unused, index) => ({
  bookingcode: `H${index}`,
  facility: "Hal",
  startMs: 0,
  endMs: 3600000,
}));

function renderFooter(pageCount, houseList = house) {
  return render(
    <IntlProvider locale="da" messages={da}>
      <KkBookingFooter
        isEmpty={false}
        house={houseList}
        houseLabel="Anlæggets egen brug"
        pageCount={pageCount}
        currentPage={2}
        renderLogo={() => null}
      />
    </IntlProvider>,
  );
}

describe("KkBookingFooter pager", () => {
  it("draws no dots with 100 pages, but the page text", () => {
    const { container } = renderFooter(100);
    expect(container.querySelectorAll(".kk-booking-dot").length).toBe(0);
    expect(container.querySelector(".kk-booking-page").textContent).toContain(
      "3/100",
    );
  });

  it("draws 5 dots with 5 pages", () => {
    const { container } = renderFooter(5);
    expect(container.querySelectorAll(".kk-booking-dot").length).toBe(5);
  });

  it("still renders every house booking with 20 house bookings", () => {
    const { container } = renderFooter(100);
    expect(container.querySelectorAll(".kk-booking-house-item").length).toBe(
      20,
    );
  });
});

describe("kk-booking.scss footer", () => {
  it("clamps the house text to 2 lines", () => {
    const scss = readFileSync(
      "assets/shared/templates/kk-booking/kk-booking.scss",
      "utf8",
    );
    const rule = scss.match(/\.kk-booking-footer-house\s*\{[^}]*\}/);
    expect(rule).not.toBeNull();
    expect(rule[0]).toMatch(/-webkit-line-clamp:\s*2/);
  });
});
