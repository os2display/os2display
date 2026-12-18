// End-to-end tests for the kk-event custom template.
// Fixtures: assets/template/fixtures/slide-fixtures.js.
import { test, expect } from "@playwright/test";

// The event block is rendered from an effect and the QR code is generated
// asynchronously, so the assertions that wait for them need an explicit budget.
const RENDER_TIMEOUT = 6000;

test.use({ viewport: { width: 1280, height: 720 } });

const root = (page) => page.locator(".template-kk-event");

// The region the template is mounted in. The component measures THIS element, not the
// viewport, so resizing it simulates a half-width screen region.
const region = (page) => root(page).locator("..");

const setRegionWidth = (page, width) =>
  region(page).evaluate((el, w) => {
    el.style.width = w;
  }, width);

// The grid container: the parent of the image and content areas.
const eventGrid = (page) => page.locator(".kk-event-frame");

const value = (page, key) =>
  page.locator(`.kk-event-row-${key} .kk-event-value`);

const label = (page, key) =>
  page.locator(`.kk-event-row-${key} .kk-event-label`);

// Assert the image track takes the expected fraction of the region along the axis the
// current orientation splits on.
const expectImageTrack = async (page, fraction) => {
  const r = await root(page).boundingBox();
  const axis = r.width >= r.height ? "width" : "height";
  const image = await page.locator(".kk-event-image-area").boundingBox();
  expect(Math.abs(image[axis] / r[axis] - fraction)).toBeLessThanOrEqual(0.02);
};

// The preview harness implements slideDone as console.log("slide done"), so a console
// listener is how a test observes the playlist getting control back. It is attached
// before the page loads, so a slideDone fired on mount is not missed.
const visitWithSlideDoneSpy = async (page, path) => {
  const logs = [];
  page.on("console", (msg) => logs.push(msg.text()));
  await page.goto(path);
  return logs;
};

test.describe("kk-event-full: ui tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/template/kk-event-full");
  });

  test("Should render all rows with icons, labels and separators (horizontal 60-40)", async ({
    page,
  }) => {
    await expect(root(page)).toHaveClass(/orientation-horizontal/);
    await expect(root(page)).toHaveClass(/split-60-40/);

    await expect(eventGrid(page)).toHaveCSS("display", "grid", {
      timeout: RENDER_TIMEOUT,
    });
    await expect(eventGrid(page)).toHaveCSS(
      "grid-template-areas",
      '"image content"',
    );

    const rowKeys = ["title", "description", "location", "price", "url"];
    await expect(page.locator(".kk-event-row")).toHaveCount(rowKeys.length);
    for (const key of rowKeys) {
      await expect(page.locator(`.kk-event-row-${key}`)).toHaveCount(1);
    }

    await expect(page.locator(".kk-event-separator")).toHaveCount(
      rowKeys.length - 1,
    );
    await expect(page.locator(".kk-event-icon")).toHaveCount(rowKeys.length);
    await expect(page.locator(".kk-event-label")).toHaveCount(rowKeys.length);
    await expect(page.locator(".kk-event-value")).toHaveCount(rowKeys.length);

    await expect(label(page, "title")).toContainText("Overskrift på event");
    await expect(value(page, "price")).toContainText("50 DKK");
    await expect(value(page, "url")).toContainText("brugbyen.kk.dk");
  });

  test("Should give the image 60% of a landscape region", async ({ page }) => {
    await expect(eventGrid(page)).toHaveCSS("display", "grid", {
      timeout: RENDER_TIMEOUT,
    });
    await expectImageTrack(page, 0.6);
  });

  test("Should give the image 40% of a portrait region", async ({ page }) => {
    await page.setViewportSize({ width: 720, height: 1280 });

    await expect(root(page)).toHaveClass(/orientation-vertical/, {
      timeout: RENDER_TIMEOUT,
    });
    await expect(root(page)).toHaveClass(/split-40-60/);
    await expect(eventGrid(page)).toHaveCSS(
      "grid-template-areas",
      '"image" "content"',
    );
    await expectImageTrack(page, 0.4);
  });

  test("Should reflow to vertical in a half-width region of a landscape viewport", async ({
    page,
  }) => {
    await expect(root(page)).toHaveClass(/orientation-horizontal/, {
      timeout: RENDER_TIMEOUT,
    });

    await setRegionWidth(page, "50%");

    await expect(root(page)).toHaveClass(/orientation-vertical/, {
      timeout: RENDER_TIMEOUT,
    });
    await expect(root(page)).toHaveClass(/split-40-60/);
    await expect(eventGrid(page)).toHaveCSS(
      "grid-template-areas",
      '"image" "content"',
    );

    // The viewport is still landscape: the flip came from the region alone.
    const size = await page.evaluate(() => ({
      w: window.innerWidth,
      h: window.innerHeight,
    }));
    expect(size.w).toBeGreaterThan(size.h);
  });

  test("Should reflow back to horizontal when the region is widened again", async ({
    page,
  }) => {
    await setRegionWidth(page, "50%");
    await expect(root(page)).toHaveClass(/orientation-vertical/, {
      timeout: RENDER_TIMEOUT,
    });

    await setRegionWidth(page, "100%");
    await expect(root(page)).toHaveClass(/orientation-horizontal/, {
      timeout: RENDER_TIMEOUT,
    });
    await expect(root(page)).toHaveClass(/split-60-40/);
  });

  test("Should format a same-day event in Danish", async ({ page }) => {
    await expect(value(page, "location")).toContainText(
      "Søndag d. 15. juni kl. 16:00 – 19:00",
      { timeout: RENDER_TIMEOUT },
    );
  });

  test("Should render no logo when showLogo is off", async ({ page }) => {
    await expect(page.locator(".kk-event-panel")).toHaveCount(1, {
      timeout: RENDER_TIMEOUT,
    });
    await expect(root(page).locator(".logo")).toHaveCount(0);
  });
});

test.describe("kk-event-split-5050: ui tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/template/kk-event-split-5050");
  });

  test("Should honour splitHorizontal and splitVertical independently", async ({
    page,
  }) => {
    await expect(root(page)).toHaveClass(/orientation-horizontal/, {
      timeout: RENDER_TIMEOUT,
    });
    await expect(root(page)).toHaveClass(/split-50-50/);
    await expectImageTrack(page, 0.5);

    await setRegionWidth(page, "50%");

    await expect(root(page)).toHaveClass(/orientation-vertical/, {
      timeout: RENDER_TIMEOUT,
    });
    await expect(root(page)).toHaveClass(/split-60-40/);
    await expectImageTrack(page, 0.6);
  });
});

test.describe("kk-event-reversed: ui tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/template/kk-event-reversed");
  });

  test("Should swap image and content when reversed", async ({ page }) => {
    await expect(root(page)).toHaveClass(/reversed/, {
      timeout: RENDER_TIMEOUT,
    });
    await expect(eventGrid(page)).toHaveCSS(
      "grid-template-areas",
      '"content image"',
    );

    // The content really is to the left of the image, not merely named first.
    const content = await page.locator(".kk-event-panel").boundingBox();
    const image = await page.locator(".kk-event-image-area").boundingBox();
    expect(content.x).toBeLessThan(image.x);
  });
});

test.describe("kk-event-full-background: ui tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/template/kk-event-full-background");
  });

  test("Should render the image as a full background when the split is full-background", async ({
    page,
  }) => {
    await expect(root(page)).toHaveClass(/split-full-background/, {
      timeout: RENDER_TIMEOUT,
    });
    await expect(eventGrid(page)).toHaveCSS("display", "block");

    // The image covers the whole region rather than a track of the grid.
    const r = await root(page).boundingBox();
    const image = await page.locator(".kk-event-image-area").boundingBox();
    expect(Math.abs(image.width - r.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(image.height - r.height)).toBeLessThanOrEqual(1);
  });
});

test.describe("kk-event-minimal: ui tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/template/kk-event-minimal");
  });

  test("Should hide rows and separators when fields are empty", async ({
    page,
  }) => {
    await expect(root(page)).toHaveCount(1);
    await expect(page.locator(".kk-event-row-title")).toHaveCount(1, {
      timeout: RENDER_TIMEOUT,
    });
    for (const key of ["description", "location", "price", "url"]) {
      await expect(page.locator(`.kk-event-row-${key}`)).toHaveCount(0);
    }
    await expect(page.locator(".kk-event-separator")).toHaveCount(0);
  });
});

test.describe("kk-event-multi-day: ui tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/template/kk-event-multi-day");
  });

  test("Should hide a row when its hide* toggle is on", async ({ page }) => {
    await expect(page.locator(".kk-event-row-title")).toHaveCount(1, {
      timeout: RENDER_TIMEOUT,
    });
    await expect(page.locator(".kk-event-row-description")).toHaveCount(0);
    await expect(page.locator(".kk-event-panel")).not.toContainText(
      "Denne beskrivelse må ikke vises",
    );
  });

  test("Should format a multi-day event without a time", async ({ page }) => {
    await expect(value(page, "location")).toContainText(
      "22. juni – 24. juni 2025",
      { timeout: RENDER_TIMEOUT },
    );
    await expect(value(page, "location")).not.toContainText("kl.");
  });
});

test.describe("kk-event-rotation: ui tests", () => {
  test("Should use the configured label instead of the default", async ({
    page,
  }) => {
    await page.goto("/template/kk-event-rotation");

    await expect(label(page, "title")).toContainText("Begivenhed", {
      timeout: RENDER_TIMEOUT,
    });
    await expect(label(page, "title")).not.toContainText("Overskrift på event");
  });

  test("Should apply the override to every event in the rotation", async ({
    page,
  }) => {
    await page.goto("/template/kk-event-rotation");

    await expect(value(page, "title")).toContainText("Første begivenhed", {
      timeout: RENDER_TIMEOUT,
    });
    await expect(value(page, "url")).toContainText("https://overstyr.example");

    await expect(value(page, "title")).toContainText("Anden begivenhed", {
      timeout: RENDER_TIMEOUT,
    });
    await expect(value(page, "url")).toContainText("https://overstyr.example");
  });

  test("Should advance to the next event after duration", async ({ page }) => {
    await page.goto("/template/kk-event-rotation");

    await expect(value(page, "title")).toContainText("Første begivenhed", {
      timeout: RENDER_TIMEOUT,
    });
    await expect(value(page, "title")).toContainText("Anden begivenhed", {
      timeout: RENDER_TIMEOUT,
    });
  });

  test("Should call slideDone after the last event", async ({ page }) => {
    const logs = await visitWithSlideDoneSpy(
      page,
      "/template/kk-event-rotation",
    );

    await expect(value(page, "title")).toContainText("Anden begivenhed", {
      timeout: RENDER_TIMEOUT,
    });
    await expect
      .poll(() => logs, { timeout: RENDER_TIMEOUT })
      .toContain("slide done");
  });
});

test.describe("kk-event-overrides: ui tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/template/kk-event-overrides");
  });

  test("Should apply overrides and show freeText for free events", async ({
    page,
  }) => {
    await expect(value(page, "title")).toContainText("Overstyr titel", {
      timeout: RENDER_TIMEOUT,
    });
    await expect(value(page, "price")).toContainText("Gratis");
    await expect(value(page, "url")).toContainText("https://overstyr.example");
  });
});

test.describe("kk-event-fallback: ui tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/template/kk-event-fallback");
  });

  test("Should keep the feed value when the override is empty", async ({
    page,
  }) => {
    await expect(value(page, "title")).toContainText("Uden eget billede", {
      timeout: RENDER_TIMEOUT,
    });
  });

  test("Should render icon-only rows when hideLabels is on", async ({
    page,
  }) => {
    await expect(page.locator(".kk-event-icon").first()).toBeVisible({
      timeout: RENDER_TIMEOUT,
    });
    await expect(page.locator(".kk-event-label")).toHaveCount(0);
    expect(await page.locator(".kk-event-value").count()).toBeGreaterThan(0);
  });

  test("Should fall back to fallbackImage when the event has no image", async ({
    page,
  }) => {
    await expect(page.locator(".kk-event-image-area")).toHaveCSS(
      "background-image",
      /kk-showcase-1\.jpg/,
      { timeout: RENDER_TIMEOUT },
    );
  });
});

test.describe("kk-event-hide-time: ui tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/template/kk-event-hide-time");
  });

  test("Should hide the date-time line when hideTime is set", async ({
    page,
  }) => {
    await expect(page.locator(".kk-event-row-location")).toHaveCount(1, {
      timeout: RENDER_TIMEOUT,
    });
    await expect(value(page, "location")).toContainText("Kulturhavn KBH");
    await expect(value(page, "location")).not.toContainText("kl.");
  });
});

test.describe("kk-event-all-day: ui tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/template/kk-event-all-day");
  });

  test("Should format an all-day event without a time", async ({ page }) => {
    await expect(value(page, "location")).toContainText("Søndag d. 22. juni", {
      timeout: RENDER_TIMEOUT,
    });
    await expect(value(page, "location")).not.toContainText("kl.");
  });

  test("Should render æ, ø and å correctly", async ({ page }) => {
    await expect(value(page, "title")).toContainText(
      "Sæsonåbning på Østerbro",
      {
        timeout: RENDER_TIMEOUT,
      },
    );
    await expect(value(page, "location")).toContainText(
      "Rådhusstræde 13, 1466 København K",
    );
  });
});

test.describe("kk-event-empty: ui tests", () => {
  test("Should render no event block on an empty feed", async ({ page }) => {
    await page.goto("/template/kk-event-empty");

    await expect(root(page)).toHaveCount(1);
    await expect(page.locator(".kk-event-panel")).toHaveCount(0);
    await expect(page.locator(".kk-event-image-area")).toHaveCount(0);
  });

  test("Should call slideDone on an empty feed", async ({ page }) => {
    const logs = await visitWithSlideDoneSpy(page, "/template/kk-event-empty");

    await expect(root(page)).toHaveCount(1);
    await expect
      .poll(() => logs, { timeout: RENDER_TIMEOUT })
      .toContain("slide done");
  });
});

test.describe("kk-event-logo: ui tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/template/kk-event-logo");
  });

  test("Should render a QR code for the url and a positioned logo", async ({
    page,
  }) => {
    const qr = page.locator(".kk-event-qr-code");
    await expect(qr).toHaveCount(1, { timeout: RENDER_TIMEOUT });
    await expect(qr).toHaveAttribute("src", /^data:image\/png/);

    const logo = root(page).locator(".logo");
    await expect(logo).toHaveClass(/logo-size-m/);
    await expect(logo).toHaveClass(/logo-position-bottom-right/);
    await expect(logo).toHaveClass(/logo-margin/);
  });

  test("Should keep the logo in its corner of a half-width region", async ({
    page,
  }) => {
    await expect(root(page).locator(".logo")).toHaveCount(1, {
      timeout: RENDER_TIMEOUT,
    });
    await setRegionWidth(page, "50%");
    await expect(root(page)).toHaveClass(/orientation-vertical/, {
      timeout: RENDER_TIMEOUT,
    });

    // Bottom-right of the region, and still inside it.
    const r = await root(page).boundingBox();
    const logo = await root(page).locator(".logo").boundingBox();
    expect(logo.x + logo.width).toBeLessThanOrEqual(r.x + r.width + 1);
    expect(logo.y + logo.height).toBeLessThanOrEqual(r.y + r.height + 1);
    expect(logo.y + logo.height).toBeGreaterThan(r.y + r.height / 2);
    expect(logo.x + logo.width).toBeGreaterThan(r.x + r.width / 2);
  });
});

test.describe("kk-event-logo-alt: ui tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/template/kk-event-logo-alt");
  });

  test("Should apply the small size, the top-left corner and no margin", async ({
    page,
  }) => {
    const logoEl = root(page).locator(".logo");
    await expect(logoEl).toHaveClass(/logo-size-s/, {
      timeout: RENDER_TIMEOUT,
    });
    await expect(logoEl).toHaveClass(/logo-position-top-left/);
    await expect(logoEl).not.toHaveClass(/logo-margin/);

    // The logo is anchored to the template root, not to the image area.
    const r = await root(page).boundingBox();
    const logo = await logoEl.boundingBox();
    expect(logo.y).toBeLessThan(r.y + r.height / 2);
    expect(logo.x).toBeLessThan(r.x + r.width / 2);
  });
});

test.describe("kk-event-status: ui tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/template/kk-event-status");
  });

  test("Should show the status badge", async ({ page }) => {
    const badge = page.locator(".kk-status-badge");
    await expect(badge).toHaveCount(1, { timeout: RENDER_TIMEOUT });
    await expect(badge).toHaveText("Udsolgt");
  });
});

test.describe("kk-event-status-hidden: ui tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/template/kk-event-status-hidden");
  });

  test("Should hide the status badge with hideStatus", async ({ page }) => {
    await expect(page.locator(".kk-event-row-title")).toHaveCount(1, {
      timeout: RENDER_TIMEOUT,
    });
    await expect(page.locator(".kk-status-badge")).toHaveCount(0);
  });
});

test.describe("kk-event-html-description: ui tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/template/kk-event-html-description");
  });

  test("Should show the teaser and none of the HTML body when both are present", async ({
    page,
  }) => {
    const description = value(page, "description");
    await expect(description).toContainText("Kort teaser der vises", {
      timeout: RENDER_TIMEOUT,
    });
    await expect(description).not.toContainText("Beskrivelse med");
    await expect(description).not.toContainText("farligt link");
  });
});

test.describe("kk-event-html-only: ui tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/template/kk-event-html-only");
  });

  test("Should cut an HTML-only description to the maximum length as plain text", async ({
    page,
  }) => {
    const description = value(page, "description");
    await expect(description).toContainText("Aftenens program", {
      timeout: RENDER_TIMEOUT,
    });
    const text = (await description.innerText()).trim();
    expect(text.length).toBeLessThanOrEqual(61);
    expect(text.endsWith("…")).toBe(true);

    await expect(description.locator("strong")).toHaveCount(0);
    await expect(root(page).locator("img")).toHaveCount(0);
    await expect(root(page).locator('a[href^="javascript:"]')).toHaveCount(0);
  });
});
