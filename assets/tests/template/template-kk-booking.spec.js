import { test, expect } from "@playwright/test";

// End-to-end tests for the kk-booking custom template, ported from the 2.x Cypress spec.
//
// The booking data is the anonymised Valby day in
// custom-templates/kk-booking/fixtures/valby-2026-09-30.json, used by the preview fixtures in
// assets/template/fixtures/slide-fixtures.js. The clock is frozen at 09:03 Copenhagen time on
// 30 September 2026 (07:03 UTC) BEFORE the page loads, and advanced with page.clock.runFor(),
// so "now" is the same on every run and on every machine.

// 09:03 in Copenhagen (UTC+2 on 30 September).
const NOW = Date.UTC(2026, 8, 30, 7, 3);

const root = (page) => page.locator(".template-kk-booking");
const nowRows = (page) =>
  page.locator(".kk-booking-section-now .kk-booking-row");
const laterRows = (page) =>
  page.locator(".kk-booking-section-later .kk-booking-row");

/**
 * Freeze the clock, then visit a preview slide. The preview harness implements slideDone as
 * console.log("slide done"); the returned array collects every console message.
 *
 * @param {import("@playwright/test").Page} page The page.
 * @param {string} id The slide fixture id.
 * @param {number} time The frozen time in ms.
 * @returns {Promise<string[]>} The console messages.
 */
async function visitAt(page, id, time = NOW) {
  const logs = [];
  page.on("console", (message) => logs.push(message.text()));
  await page.clock.install({ time });
  await page.clock.pauseAt(time + 1000);
  await page.goto(`/template/${id}`);
  return logs;
}

/**
 * Assert nothing is cut off: the body does not overflow, and every row lies inside the region
 * the template is mounted in.
 *
 * @param {import("@playwright/test").Page} page The page.
 */
async function expectNoClipping(page) {
  await expect(root(page)).toBeVisible();
  const measures = await page.evaluate(() => {
    const area = document
      .querySelector(".template-kk-booking")
      .getBoundingClientRect();
    const body = document.querySelector(".kk-booking-body");
    const rows = [...document.querySelectorAll(".kk-booking-row")];
    return {
      area: { bottom: area.bottom, right: area.right, left: area.left },
      bodyOverflowY: body.scrollHeight - body.clientHeight,
      bodyOverflowX: body.scrollWidth - body.clientWidth,
      rows: rows.map((row) => {
        const rect = row.getBoundingClientRect();
        return { bottom: rect.bottom, right: rect.right, left: rect.left };
      }),
      footerBottom: document
        .querySelector(".kk-booking-footer")
        .getBoundingClientRect().bottom,
    };
  });
  expect(measures.bodyOverflowY, "body scrollHeight").toBeLessThanOrEqual(1);
  expect(measures.bodyOverflowX, "body scrollWidth").toBeLessThanOrEqual(1);
  for (const row of measures.rows) {
    expect(row.bottom, "row bottom").toBeLessThanOrEqual(
      measures.area.bottom + 1,
    );
    expect(row.right, "row right").toBeLessThanOrEqual(measures.area.right + 1);
    expect(row.left, "row left").toBeGreaterThanOrEqual(measures.area.left - 1);
  }
  expect(measures.footerBottom, "footer bottom").toBeLessThanOrEqual(
    measures.area.bottom + 1,
  );
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
});

test.describe("kk-booking-valby: ui tests", () => {
  test("Should show the header with title, date and minute clock", async ({
    page,
  }) => {
    await visitAt(page, "kk-booking-valby");
    await expect(page.locator(".kk-booking-title")).toHaveText(
      "Valby Idrætspark",
    );
    await expect(page.locator(".kk-booking-date")).toHaveText(
      "Onsdag 30. september",
    );
    await expect(page.locator(".kk-booking-clock")).toHaveText("09:03");
  });

  test("Should put the in-progress bookings under Nu and the 15:45+ ones under Senere i dag", async ({
    page,
  }) => {
    await visitAt(page, "kk-booking-valby");
    await expect(page.locator(".kk-booking-section-now")).toContainText("Nu");
    // Five bookings are in progress; the two house bookings go to the footer
    // line, so three rows remain under Nu.
    await expect(nowRows(page)).toHaveCount(3);
    for (const row of await nowRows(page).all()) {
      await expect(row).toContainText("09:00–13:00");
      await expect(row).toContainText("Klub A");
    }
    await expect(nowRows(page).nth(0)).toContainText("bane K2");
    await expect(page.locator(".kk-booking-section-later")).toContainText(
      "Senere i dag",
    );
    await expect(laterRows(page)).toHaveCount(5);
    await expect(laterRows(page).nth(0)).toContainText("15:45–17:00");
    await expect(laterRows(page).nth(0)).toContainText("Stadionbanen - kunst");
  });

  test("Should drop a finished booking", async ({ page }) => {
    await visitAt(page, "kk-booking-valby");
    await expect(nowRows(page)).toHaveCount(3);
    await expect(root(page)).not.toContainText("bane 52");
  });

  test("Should list house bookings only in the footer line", async ({
    page,
  }) => {
    await visitAt(page, "kk-booking-valby");
    const footer = page.locator(".kk-booking-footer-house");
    await expect(footer).toContainText("Anlæggets egen brug");
    await expect(footer).toContainText("bane K1");
    await expect(footer).toContainText("bane 57");
    await expect(page.locator(".kk-booking-house-item")).toHaveCount(2);
    for (const row of await page.locator(".kk-booking-row").all()) {
      await expect(row).not.toContainText("Anlæggets egen brug");
    }
  });

  test("Should draw no Bemærkninger, Hold, Omklædningsrum or Område column when they are empty", async ({
    page,
  }) => {
    await visitAt(page, "kk-booking-valby");
    await expect(nowRows(page)).toHaveCount(3);
    await expect(page.locator(".kk-booking-colhead-time")).toHaveCount(1);
    await expect(page.locator(".kk-booking-colhead-place")).toHaveCount(1);
    await expect(page.locator(".kk-booking-colhead-activity")).toHaveCount(1);
    await expect(page.locator(".kk-booking-colhead-bookingBy")).toHaveCount(1);
    await expect(page.locator(".kk-booking-colhead-remarks")).toHaveCount(0);
    await expect(page.locator(".kk-booking-colhead-team")).toHaveCount(0);
    await expect(page.locator(".kk-booking-colhead-changingRooms")).toHaveCount(
      0,
    );
    await expect(page.locator(".kk-booking-colhead-area")).toHaveCount(0);
    await expect(root(page)).not.toContainText("Bemærkninger");
  });

  test("Should show no page indicator when everything fits", async ({
    page,
  }) => {
    await visitAt(page, "kk-booking-valby");
    await expect(nowRows(page)).toHaveCount(3);
    await expect(page.locator(".kk-booking-dots")).toHaveCount(0);
  });

  test("Should fit a 16:9 region without clipping", async ({ page }) => {
    await visitAt(page, "kk-booking-valby");
    await expect(nowRows(page)).toHaveCount(3);
    await expectNoClipping(page);
  });

  test("Should fit a half-width region without clipping", async ({ page }) => {
    await visitAt(page, "kk-booking-valby");
    await expect(nowRows(page)).toHaveCount(3);
    await root(page)
      .locator("..")
      .evaluate((el) => {
        el.style.width = "50%";
      });
    await expect(root(page)).toHaveClass(/orientation-vertical/);
    await expectNoClipping(page);
  });

  test("Should use two-line cards in a 9:16 region without clipping", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 720, height: 1280 });
    await visitAt(page, "kk-booking-valby");
    await expect(root(page)).toHaveClass(/orientation-vertical/);
    await expect(nowRows(page)).toHaveCount(3);
    await expectNoClipping(page);
  });

  test("Should keep the 16:9 orientation class on a landscape region", async ({
    page,
  }) => {
    await visitAt(page, "kk-booking-valby");
    await expect(root(page)).toHaveClass(/orientation-horizontal/);
  });

  test("Should show no logo by default", async ({ page }) => {
    await visitAt(page, "kk-booking-valby");
    await expect(nowRows(page)).toHaveCount(3);
    await expect(root(page).locator(".logo")).toHaveCount(0);
  });
});

test.describe("kk-booking-leaving: ui tests", () => {
  test("Should drop a booking from Nu within one minute of its end", async ({
    page,
  }) => {
    await visitAt(page, "kk-booking-leaving");
    await expect(nowRows(page)).toHaveCount(2);
    await expect(page.locator(".kk-booking-section-now")).toContainText(
      "Bane Slutter",
    );
    // The booking ends 09:04:00; the board re-evaluates on the minute.
    await page.clock.runFor(60000);
    await expect(page.locator(".kk-booking-clock")).toHaveText("09:04");
    await expect(nowRows(page)).toHaveCount(1);
    await expect(nowRows(page).nth(0)).toContainText("Bane Bliver");
    await expect(root(page)).not.toContainText("Bane Slutter");
  });

  test("Should move an upcoming booking into Nu when it starts", async ({
    page,
  }) => {
    // 15:44 Copenhagen: "Bane Senere" starts 15:45.
    await visitAt(page, "kk-booking-leaving", Date.UTC(2026, 8, 30, 13, 44));
    await expect(laterRows(page)).toHaveCount(1);
    await expect(page.locator(".kk-booking-section-now")).toHaveCount(0);
    await page.clock.runFor(60000);
    await expect(nowRows(page)).toHaveCount(1);
    await expect(nowRows(page).nth(0)).toContainText("Bane Senere");
  });
});

test.describe("kk-booking-details: ui tests", () => {
  test("Should draw Bemærkninger, Hold and Omklædningsrum when a row has a value", async ({
    page,
  }) => {
    await visitAt(page, "kk-booking-details");
    await expect(page.locator(".kk-booking-colhead-remarks")).toHaveText(
      "Bemærkninger",
    );
    await expect(page.locator(".kk-booking-colhead-team")).toHaveCount(1);
    await expect(page.locator(".kk-booking-colhead-changingRooms")).toHaveText(
      "Omklædningsrum",
    );
    await expect(nowRows(page).nth(0)).toContainText("Husk målnet");
    await expect(nowRows(page).nth(0)).toContainText("Omklædning 3");
    await expect(laterRows(page).nth(0)).toContainText("Omklædning 5");
  });
});

test.describe("kk-booking-company: ui tests", () => {
  test("Should group a company-level feed by complex and show the area column", async ({
    page,
  }) => {
    await visitAt(page, "kk-booking-company");
    await expect(page.locator(".kk-booking-complex").first()).toBeVisible();
    const names = await page.locator(".kk-booking-complex").allTextContents();
    expect(names).toContain("Valby Idrætspark");
    expect(names).toContain("Sundby Idrætspark");
    await expect(page.locator(".kk-booking-colhead-area")).toHaveCount(1);
    // No configured title: the first row's complex is used.
    await expect(page.locator(".kk-booking-title")).toHaveText(
      "Valby Idrætspark",
    );
  });
});

test.describe("kk-booking-valby-options: ui tests", () => {
  test("Should honour hideNowSection, showFinished, hideClock, labels and house rows", async ({
    page,
  }) => {
    await visitAt(page, "kk-booking-valby-options");
    await expect(page.locator(".kk-booking-title")).toHaveText("Dagens baner");
    await expect(page.locator(".kk-booking-section-now")).toHaveCount(0);
    await expect(page.locator(".kk-booking-clock")).toHaveCount(0);
    await expect(page.locator(".kk-booking-section-finished")).toContainText(
      "bane 52",
    );
    // House bookings restored as rows, so no footer line for them.
    await expect(page.locator(".kk-booking-footer-house")).toHaveCount(0);
    await expect(root(page)).toContainText("Anlæggets egen brug");
    await expect(page.locator(".kk-booking-colhead-place")).toHaveText("Bane");
    await expect(page.locator(".kk-booking-colhead-activity")).toHaveCount(0);
  });
});

test.describe("kk-booking-paging: ui tests", () => {
  test("Should page with dots, show Nu on the first page only, and call slideDone after the last", async ({
    page,
  }) => {
    const logs = await visitAt(page, "kk-booking-paging");
    // 13 upcoming bookings at the largest text size cannot fit on one page.
    await expect(page.locator(".kk-booking-dots")).toHaveCount(1);
    const dots = page.locator(".kk-booking-dot");
    const pages = await dots.count();
    expect(pages).toBeGreaterThanOrEqual(2);
    await expect(
      page.locator('.kk-booking-dot[data-active="true"]'),
    ).toHaveCount(1);
    await expect(nowRows(page)).toHaveCount(1);
    await expectNoClipping(page);
    await expect(page.locator(".kk-booking-page")).toContainText(`1/${pages}`);
    await page.clock.runFor(1000);
    await expect(page.locator(".kk-booking-page")).toContainText(`2/${pages}`);
    // The ongoing row is paged with the later rows, so it is on page 1 only;
    // nothing is cut off on page 2 either.
    await expect(nowRows(page)).toHaveCount(0);
    await expectNoClipping(page);
    for (let i = 2; i < pages; i += 1) {
      await page.clock.runFor(1000);
      // Wait for the page to render before the next tick: the next page's
      // timer is armed by React after the render.
      await expect(page.locator(".kk-booking-page")).toContainText(
        `${i + 1}/${pages}`,
      );
    }
    await expect(page.locator(".kk-booking-page")).toContainText(
      `${pages}/${pages}`,
    );
    await expect(nowRows(page)).toHaveCount(0);
    await expectNoClipping(page);
    expect(logs).not.toContain("slide done");
    await page.clock.runFor(1000);
    await expect.poll(() => logs).toContain("slide done");
  });
});

test.describe("kk-booking-empty: ui tests", () => {
  test("Should call slideDone one second after an empty feed", async ({
    page,
  }) => {
    const logs = await visitAt(page, "kk-booking-empty");
    await expect(root(page)).toHaveCount(1);
    expect(logs).not.toContain("slide done");
    await page.clock.runFor(1000);
    await expect.poll(() => logs).toContain("slide done");
  });
});

test.describe("kk-booking-logo: ui tests", () => {
  test("Should show the theme logo when showLogo is on", async ({ page }) => {
    await visitAt(page, "kk-booking-logo");
    const logo = root(page).locator(".logo");
    await expect(logo).toHaveClass(/logo-size-m/);
    await expect(logo).toHaveClass(/logo-position-top-right/);
  });
});
