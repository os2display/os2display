import { test, expect } from "@playwright/test";

// End-to-end tests for the kk-event-list slide template, ported from the 2.x
// Cypress suite. Fixtures live in assets/template/fixtures/slide-fixtures.js.
// Dates there are fixed, so the date blocks are deterministic: 2026-10-02 is a
// Friday, 2026-10-03 a Saturday.

const RENDER_TIMEOUT = 6000;

// The hidden probe row the template measures carries the row class too.
const ROW = ".kk-event-list-row:not(.kk-event-list-probe)";

const rootOf = (page) => page.locator(".template-kk-event-list").first();
const rowsOf = (page) => page.locator(ROW);
const titlesOf = (page) => page.locator(".kk-event-list-row-title");

const visit = async (page, name) => {
  await page.goto(`/template/${name}`);
};

/**
 * Wait for the first page to render and return how many rows it holds.
 */
const firstPageRowCount = async (page) => {
  await expect(rowsOf(page).first()).toBeVisible({ timeout: RENDER_TIMEOUT });
  return rowsOf(page).count();
};

/**
 * Assert that nothing in the template pokes out of its region: every row lies
 * inside the root's rectangle and no row overflows horizontally.
 */
const expectNoClipping = async (page) => {
  const problems = await rootOf(page).evaluate((root, row) => {
    const box = root.getBoundingClientRect();
    const found = [];
    root.querySelectorAll(row).forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < box.top - 1) found.push("row top");
      if (r.bottom > box.bottom + 1) found.push("row bottom");
      if (r.left < box.left - 1) found.push("row left");
      if (r.right > box.right + 1) found.push("row right");
      if (el.scrollWidth > el.clientWidth + 1) found.push("row scrollWidth");
    });
    return found;
  }, ROW);
  expect(problems).toEqual([]);
};

const watchSlideDone = (page) => {
  const messages = [];
  page.on("console", (message) => messages.push(message.text()));
  return messages;
};

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
});

test.describe("kk-event-list-five: ui tests", () => {
  test("Should render header and rows that fit, 16:9", async ({ page }) => {
    await visit(page, "kk-event-list-five");

    const root = rootOf(page);
    await expect(root).toHaveClass(/orientation-horizontal/, {
      timeout: RENDER_TIMEOUT,
    });
    await expect(page.locator(".kk-event-list-header")).toBeVisible();
    await expect(page.locator(".kk-event-list-title")).toHaveText("Det sker");
    await expect(page.locator(".kk-event-list-today")).toHaveText(
      /^(Mandag|Tirsdag|Onsdag|Torsdag|Fredag|Lørdag|Søndag) d\. \d{1,2}\. [a-zæøå]+$/,
    );
    await expect(page.locator(".kk-event-list-featured")).toHaveCount(0);
    await expect(rowsOf(page)).toHaveCount(5);
    await expectNoClipping(page);

    // A row reads: title, place with a pin, time, price, thumbnail.
    const first = rowsOf(page).first();
    await expect(first.locator(".kk-event-list-row-title")).toHaveText(
      "Repair Café Brønshøj",
    );
    await expect(first.locator(".kk-event-list-place")).toContainText("BRØK");
    await expect(first.locator(".kk-event-list-place svg")).toHaveCount(1);
    await expect(first.locator(".kk-event-list-time")).toContainText("16:00");
    await expect(first.locator(".kk-event-list-price")).toContainText("Gratis");
    await expect(first.locator(".kk-event-list-thumb")).toHaveCount(1);
    await expect(page.locator(".kk-event-list-qr")).toHaveCount(0);
  });

  test("Should share one date block between same-day events", async ({
    page,
  }) => {
    await visit(page, "kk-event-list-five");

    await expect(rowsOf(page)).toHaveCount(5);
    // Fri 2 Oct has two events, Sat 3 Oct two, Sun 4 Oct one: 3 groups.
    await expect(page.locator(".kk-event-list-group")).toHaveCount(3);
    await expect(page.locator(".kk-event-list-block")).toHaveCount(3);
    await expect(page.locator(".kk-event-list-block").first()).toHaveText(
      /FRE\s*2\s*OKT/,
    );
    await expect(
      page.locator(".kk-event-list-group").first().locator(ROW),
    ).toHaveCount(2);
  });

  test("Should show a featured card above the rows in 9:16 (auto)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 720, height: 1280 });
    await visit(page, "kk-event-list-five");

    await expect(rootOf(page)).toHaveClass(/orientation-vertical/, {
      timeout: RENDER_TIMEOUT,
    });
    const featured = page.locator(".kk-event-list-featured");
    await expect(featured).toBeVisible();
    await expect(page.locator(".kk-event-list-featured-title")).toHaveText(
      "Repair Café Brønshøj",
    );
    // The featured event is not repeated as a row.
    const titles = await titlesOf(page).allTextContents();
    titles.forEach((t) => expect(t).not.toBe("Repair Café Brønshøj"));
    const card = await featured.boundingBox();
    const row = await rowsOf(page).first().boundingBox();
    expect(row.y).toBeGreaterThanOrEqual(card.y + card.height - 1);
    await expectNoClipping(page);
  });

  test("Should not feature in 16:9 on auto", async ({ page }) => {
    await visit(page, "kk-event-list-five");
    await expect(rootOf(page)).toHaveClass(/orientation-horizontal/, {
      timeout: RENDER_TIMEOUT,
    });
    await expect(page.locator(".kk-event-list-featured")).toHaveCount(0);
  });

  test("Should re-flow to vertical in a half-width region with no clipping", async ({
    page,
  }) => {
    await visit(page, "kk-event-list-five");
    const root = rootOf(page);
    await expect(root).toHaveClass(/orientation-horizontal/, {
      timeout: RENDER_TIMEOUT,
    });

    const region = root.locator("xpath=..");
    await region.evaluate((el) => {
      el.style.width = "50%";
    });

    await expect(root).toHaveClass(/orientation-vertical/);
    await expect(page.locator(".kk-event-list-featured")).toBeVisible();
    await expectNoClipping(page);
    const size = await page.evaluate(() => ({
      width: window.innerWidth,
      height: window.innerHeight,
    }));
    expect(size.width).toBeGreaterThan(size.height);

    await region.evaluate((el) => {
      el.style.width = "100%";
    });
    await expect(root).toHaveClass(/orientation-horizontal/);
    await expect(page.locator(".kk-event-list-featured")).toHaveCount(0);
  });

  test("Should render the theme logo in its configured corner", async ({
    page,
  }) => {
    await visit(page, "kk-event-list-five");
    const logo = rootOf(page).locator(".logo");
    await expect(logo).toHaveClass(/logo-size-m/, { timeout: RENDER_TIMEOUT });
    await expect(logo).toHaveClass(/logo-position-top-right/);
    const box = await rootOf(page).boundingBox();
    const logoBox = await logo.boundingBox();
    expect(logoBox.x + logoBox.width).toBeLessThanOrEqual(
      box.x + box.width + 1,
    );
    expect(logoBox.y).toBeLessThan(box.y + box.height / 2);
    expect(logoBox.x).toBeGreaterThan(box.x + box.width / 2);
  });
});

test.describe("kk-event-list-one: ui tests", () => {
  test("Should render a single event as a one-row page without dots", async ({
    page,
  }) => {
    await visit(page, "kk-event-list-one");
    await expect(rowsOf(page)).toHaveCount(1);
    await expect(page.locator(".kk-event-list-dots")).toHaveCount(0);
  });

  test("Should show just the card for a single featured event", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 720, height: 1280 });
    await visit(page, "kk-event-list-one");
    await expect(page.locator(".kk-event-list-featured")).toBeVisible({
      timeout: RENDER_TIMEOUT,
    });
    await expect(rowsOf(page)).toHaveCount(0);
  });
});

test.describe("kk-event-list-title: ui tests", () => {
  test("Should render the title the editor typed", async ({ page }) => {
    await visit(page, "kk-event-list-title");
    await expect(page.locator(".kk-event-list-title")).toHaveText(
      "Weekendens program",
    );
  });
});

test.describe("kk-event-list-merge: ui tests", () => {
  test("Should merge feeds sorted by startDate and de-duplicated by id", async ({
    page,
  }) => {
    await visit(page, "kk-event-list-merge");

    await expect(rowsOf(page)).toHaveCount(4);
    await expect(titlesOf(page)).toHaveText([
      "Første",
      "Anden",
      "Tredje",
      "Fjerde",
    ]);
  });
});

test.describe("kk-event-list-picked: ui tests", () => {
  test("Should keep the editor's order for a hand-picked feed", async ({
    page,
  }) => {
    await visit(page, "kk-event-list-picked");

    await expect(rowsOf(page)).toHaveCount(3);
    await expect(titlesOf(page)).toHaveText([
      "Valgt tredje",
      "Valgt første",
      "Valgt anden",
    ]);
  });
});

test.describe("kk-event-list-many: ui tests", () => {
  test("Should page 25 events with one dot per page and advance every duration", async ({
    page,
  }) => {
    await visit(page, "kk-event-list-many");

    const perPage = await firstPageRowCount(page);
    expect(perPage).toBeGreaterThan(2);
    expect(perPage).toBeLessThan(20);
    await expectNoClipping(page);
    // maxEvents is 20 in the fixture.
    const pages = Math.ceil(20 / perPage);
    const dots = page.locator(".kk-event-list-dot");
    await expect(dots).toHaveCount(pages);
    await expect(dots.nth(0)).toHaveAttribute("data-active", "true");
    await expect(titlesOf(page).first()).toHaveText("Programpunkt 01");

    await expect(dots.nth(1)).toHaveAttribute("data-active", "true", {
      timeout: 15000,
    });
    await expect(titlesOf(page).first()).toHaveText(
      `Programpunkt ${String(perPage + 1).padStart(2, "0")}`,
    );
  });

  test("Should render visible, distinguishable active and inactive page dots", async ({
    page,
  }) => {
    await visit(page, "kk-event-list-many");
    const dots = page.locator(".kk-event-list-dot");
    await expect(dots.nth(1)).toBeVisible({ timeout: RENDER_TIMEOUT });

    const result = await dots.first().evaluate((dot) => {
      const parent = dot.parentElement;
      const all = [...parent.children];
      const active = all.find((el) => el.dataset.active === "true");
      const inactive = all.find((el) => el.dataset.active !== "true");
      const css = (el) => getComputedStyle(el);
      const bgOf = (el) => {
        for (let n = el.parentElement; n; n = n.parentElement) {
          const c = css(n).backgroundColor;
          if (c !== "rgba(0, 0, 0, 0)" && c !== "transparent") return c;
        }
        return "rgb(255, 255, 255)";
      };
      return {
        panel: bgOf(inactive),
        inactiveRing: css(inactive).borderTopColor,
        inactiveRingWidth: css(inactive).borderTopWidth,
        inactiveFill: css(inactive).backgroundColor,
        activeFill: css(active).backgroundColor,
      };
    });
    expect(result.inactiveRing, "inactive ring vs panel").not.toBe(
      result.panel,
    );
    expect(result.inactiveRingWidth).not.toBe("0px");
    expect(result.activeFill, "active fill vs panel").not.toBe(result.panel);
    expect(result.activeFill, "active vs inactive fill").not.toBe(
      result.inactiveFill,
    );
  });

  test("Should call slideDone after the last page", async ({ page }) => {
    test.setTimeout(60000);
    const messages = watchSlideDone(page);
    await visit(page, "kk-event-list-many");
    await expect
      .poll(() => messages.includes("slide done"), { timeout: 40000 })
      .toBe(true);
  });

  [
    [1920, 1080],
    [1080, 1920],
  ].forEach(([w, h]) => {
    test(`Should have one dot per page and no hidden rows at ${w}x${h}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: w, height: h });
      await visit(page, "kk-event-list-many");
      await expect
        .poll(() => rowsOf(page).count(), { timeout: RENDER_TIMEOUT })
        .toBeGreaterThan(2);
      // One synchronous read of the first page, so a page flip cannot land
      // between the row count and the dot count. Retried until it holds.
      await expect
        .poll(
          () =>
            page.locator(".kk-event-list-body").evaluate((body, row) => {
              const root = body.closest(".template-kk-event-list");
              const rows = root.querySelectorAll(row);
              const dots = root.querySelectorAll(".kk-event-list-dot");
              const visible = rows.length;
              const box = body.getBoundingClientRect();
              const last = rows[visible - 1].getBoundingClientRect();
              return {
                dotsOk: dots.length === Math.ceil(20 / visible),
                lastInside: last.bottom <= box.bottom + 1,
                noSpareRow: box.bottom - last.bottom < last.height,
              };
            }, ROW),
          { timeout: RENDER_TIMEOUT },
        )
        .toEqual({ dotsOk: true, lastInside: true, noSpareRow: true });
    });
  });
});

test.describe("kk-event-list-feature-always: ui tests", () => {
  test("Should feature in 16:9 with featureFirst always", async ({ page }) => {
    await visit(page, "kk-event-list-feature-always");
    await expect(page.locator(".kk-event-list-featured")).toBeVisible({
      timeout: RENDER_TIMEOUT,
    });
  });
});

test.describe("kk-event-list-featured-status: ui tests", () => {
  test("Should show the status badge on the featured card", async ({
    page,
  }) => {
    await visit(page, "kk-event-list-featured-status");
    const card = page.locator(".kk-event-list-featured");
    await expect(card).toBeVisible({ timeout: RENDER_TIMEOUT });
    const badge = card.locator(".kk-status-badge");
    await expect(badge).toHaveCount(1);
    await expect(badge).toHaveText("Udsolgt");
  });
});

test.describe("kk-event-list-featured-nodate: ui tests", () => {
  test("Should not lead a featured event without a start with a separator", async ({
    page,
  }) => {
    await visit(page, "kk-event-list-featured-nodate");
    const line = page.locator(".kk-event-list-featured-line");
    await expect(line).toBeVisible({ timeout: RENDER_TIMEOUT });
    await expect(line).toContainText("BRØK");
    expect((await line.textContent()).trim().startsWith("·")).toBe(false);
  });
});

test.describe("kk-event-list-feature-never: ui tests", () => {
  test("Should not feature in 9:16 with featureFirst never", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 720, height: 1280 });
    await visit(page, "kk-event-list-feature-never");
    await expect(rowsOf(page)).toHaveCount(3);
    await expect(page.locator(".kk-event-list-featured")).toHaveCount(0);
  });
});

test.describe("kk-event-list-fallback: ui tests", () => {
  test("Should use the fallback image for events without one", async ({
    page,
  }) => {
    await visit(page, "kk-event-list-fallback");
    const thumbs = page.locator(".kk-event-list-thumb");
    await expect(thumbs).toHaveCount(2, { timeout: RENDER_TIMEOUT });
    const images = await thumbs.evaluateAll((els) =>
      els.map((el) => el.style.backgroundImage),
    );
    expect(images[0]).toContain("kk-showcase-1");
    expect(images[1]).toContain("mountain1");
  });
});

test.describe("kk-event-list-qr: ui tests", () => {
  test("Should render a QR code per row when showQrCode is on", async ({
    page,
  }) => {
    await visit(page, "kk-event-list-qr");
    await expect(rowsOf(page)).toHaveCount(3);
    const qrs = page.locator(".kk-event-list-qr");
    await expect(qrs).toHaveCount(3, { timeout: RENDER_TIMEOUT });
    const sources = await qrs.evaluateAll((els) =>
      els.map((el) => el.getAttribute("src")),
    );
    sources.forEach((src) => expect(src).toMatch(/^data:image\/png/));
  });

  test("Should render the free text instead of the feed's wording", async ({
    page,
  }) => {
    await visit(page, "kk-event-list-qr");
    await expect(page.locator(".kk-event-list-price").first()).toHaveText(
      "Fri entré",
      { timeout: RENDER_TIMEOUT },
    );
  });

  [
    [1920, 1080],
    [1080, 1920],
  ].forEach(([w, h]) => {
    test(`Should keep price and QR apart and inside the row at ${w}x${h}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: w, height: h });
      await visit(page, "kk-event-list-qr");
      await expect(page.locator(".kk-event-list-qr")).toHaveCount(3, {
        timeout: RENDER_TIMEOUT,
      });
      const results = await rowsOf(page).evaluateAll((rows) => {
        const overlaps = (a, b) =>
          a.left < b.right - 1 &&
          b.left < a.right - 1 &&
          a.top < b.bottom - 1 &&
          b.top < a.bottom - 1;
        const inside = (inner, outer) =>
          inner.left >= outer.left - 1 &&
          inner.right <= outer.right + 1 &&
          inner.top >= outer.top - 1 &&
          inner.bottom <= outer.bottom + 1;
        return rows.map((row) => {
          const r = row.getBoundingClientRect();
          const price = row
            .querySelector(".kk-event-list-price")
            .getBoundingClientRect();
          const qr = row
            .querySelector(".kk-event-list-qr")
            .getBoundingClientRect();
          return {
            overlap: overlaps(price, qr),
            priceInside: inside(price, r),
            qrInside: inside(qr, r),
          };
        });
      });
      results.forEach((result) => {
        expect(result.overlap, "price overlaps qr").toBe(false);
        expect(result.priceInside, "price inside row").toBe(true);
        expect(result.qrInside, "qr inside row").toBe(true);
      });
    });
  });
});

test.describe("kk-event-list-hide-header: ui tests", () => {
  test("Should remove the header with hideHeader", async ({ page }) => {
    await visit(page, "kk-event-list-hide-header");
    await expect(rowsOf(page)).toHaveCount(3);
    await expect(page.locator(".kk-event-list-title")).toHaveCount(0);
    await expect(page.locator(".kk-event-list-today")).toHaveCount(0);
  });
});

test.describe("kk-event-list-hide-header-date: ui tests", () => {
  test("Should remove only the date in the header with hideHeaderDate", async ({
    page,
  }) => {
    await visit(page, "kk-event-list-hide-header-date");
    await expect(rowsOf(page)).toHaveCount(3);
    await expect(page.locator(".kk-event-list-title")).toHaveCount(1);
    await expect(page.locator(".kk-event-list-today")).toHaveCount(0);
  });
});

test.describe("kk-event-list-hide-group: ui tests", () => {
  test("Should give every event its own date block with hideGroupByDay", async ({
    page,
  }) => {
    await visit(page, "kk-event-list-hide-group");
    await expect(rowsOf(page)).toHaveCount(3);
    await expect(page.locator(".kk-event-list-block")).toHaveCount(3);
    await expect(page.locator(".kk-event-list-group")).toHaveCount(3);
  });
});

test.describe("kk-event-list-hide-images: ui tests", () => {
  test("Should remove the thumbnails with hideImages", async ({ page }) => {
    await visit(page, "kk-event-list-hide-images");
    await expect(rowsOf(page)).toHaveCount(3);
    await expect(page.locator(".kk-event-list-thumb")).toHaveCount(0);
    await expect(page.locator(".kk-event-list-place")).toHaveCount(3);
  });
});

test.describe("kk-event-list-hide-place: ui tests", () => {
  test("Should remove the place and keep the time with hidePlace", async ({
    page,
  }) => {
    await visit(page, "kk-event-list-hide-place");
    await expect(rowsOf(page)).toHaveCount(3);
    await expect(page.locator(".kk-event-list-place")).toHaveCount(0);
    await expect(page.locator(".kk-event-list-time")).toHaveCount(3);
  });
});

test.describe("kk-event-list-hide-time: ui tests", () => {
  test("Should remove the time and keep the place with hideTime", async ({
    page,
  }) => {
    await visit(page, "kk-event-list-hide-time");
    await expect(rowsOf(page)).toHaveCount(3);
    await expect(page.locator(".kk-event-list-time")).toHaveCount(0);
    await expect(page.locator(".kk-event-list-place")).toHaveCount(3);
  });
});

test.describe("kk-event-list-hide-price: ui tests", () => {
  test("Should remove the price with hidePrice", async ({ page }) => {
    await visit(page, "kk-event-list-hide-price");
    await expect(rowsOf(page)).toHaveCount(3);
    await expect(page.locator(".kk-event-list-price")).toHaveCount(0);
    await expect(page.locator(".kk-event-list-thumb")).toHaveCount(3);
  });
});

test.describe("kk-event-list-empty: ui tests", () => {
  test("Should render no rows and call slideDone on an empty feed", async ({
    page,
  }) => {
    const messages = watchSlideDone(page);
    await visit(page, "kk-event-list-empty");
    await expect(rootOf(page)).toBeVisible({ timeout: RENDER_TIMEOUT });
    await expect(rowsOf(page)).toHaveCount(0);
    await expect
      .poll(() => messages.includes("slide done"), { timeout: RENDER_TIMEOUT })
      .toBe(true);
  });
});

test.describe("kk-event-list-status: ui tests", () => {
  test("Should show the status badge", async ({ page }) => {
    await visit(page, "kk-event-list-status");
    await expect(rowsOf(page)).toHaveCount(1, { timeout: RENDER_TIMEOUT });
    const badge = rowsOf(page).locator(".kk-status-badge");
    await expect(badge).toHaveCount(1);
    await expect(badge).toHaveText("Få billetter");
  });
});

test.describe("kk-event-list-status-hidden: ui tests", () => {
  test("Should hide the status badge with hideStatus", async ({ page }) => {
    await visit(page, "kk-event-list-status-hidden");
    await expect(rowsOf(page)).toHaveCount(1, { timeout: RENDER_TIMEOUT });
    await expect(page.locator(".kk-status-badge")).toHaveCount(0);
  });
});

test.describe("kk-event-list-long-title: ui tests", () => {
  test("Should cut a long title with an ellipsis on one line", async ({
    page,
  }) => {
    await visit(page, "kk-event-list-long-title");

    await expect(rowsOf(page).first()).toBeVisible({ timeout: RENDER_TIMEOUT });
    const title = titlesOf(page).first();
    await expect(title).toHaveCSS("text-overflow", "ellipsis");

    const heights = await title.evaluate((el) => ({
      scroll: el.scrollHeight,
      client: el.clientHeight,
    }));
    expect(heights.scroll).toBe(heights.client);
  });
});
