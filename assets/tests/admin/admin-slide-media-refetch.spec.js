import { test, expect } from "@playwright/test";
import {
  beforeEachTest,
  fulfillDataRoute,
  fulfillEmptyRoutes,
  loginTest,
} from "./test-helper.js";

// The image-text template, which has an image field.
const templateId = "01FP2SNGFN0BZQH03KCBXHKYHG";
const slideId = "01K8A0000000000000000SLIDE";
const mediaIds = [
  "01K8A000000000000000MEDIA1",
  "01K8A000000000000000MEDIA2",
  "01K8A000000000000000MEDIA3",
].map((id) => `/v2/media/${id}`);

const mediaJson = (mediaId) => ({
  "@type": "Media",
  "@id": mediaId,
  title: mediaId,
  description: "",
  license: "",
  media: [],
  assets: { type: "image/png", uri: "/build/fixtures/image.png" },
});

const slideJson = {
  "@id": `/v2/slides/${slideId}`,
  "@type": "Slide",
  title: "Slide med billeder",
  description: "",
  templateInfo: { "@id": `/v2/templates/${templateId}`, options: [] },
  theme: "",
  onPlaylists: [],
  published: { from: null, to: null },
  media: mediaIds,
  content: { image: mediaIds },
  feed: null,
  id: slideId,
  relationsChecksum: {},
};

const slidesListJson = {
  "@id": "/v2/slides",
  "hydra:member": [slideJson],
  "hydra:totalItems": 1,
};

// A 1x1 PNG.
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

// #693: each upload made the editor fetch all media of the slide again. A
// slide with many media then used up the rate limit, and the save failed.
test.describe("Slide media refetch", () => {
  test.beforeEach(async ({ page }) => {
    await beforeEachTest(page);
  });

  test("Uploading media does not fetch the media of the slide again", async ({
    page,
  }) => {
    // Catch-all, so no call reaches the real API and logs the admin out.
    await fulfillEmptyRoutes(page, ["**/v2/**"]);
    await fulfillDataRoute(page, `**/templates/${templateId}`, {
      "@id": `/v2/templates/${templateId}`,
      title: "Billede og tekst",
      id: templateId,
    });

    await loginTest(page, slidesListJson);

    await page.route(
      (url) => url.pathname === "/v2/slides",
      (route) => route.fulfill({ json: slidesListJson }),
    );
    await page.route(
      (url) => url.pathname === `/v2/slides/${slideId}`,
      (route) => route.fulfill({ json: slideJson }),
    );

    const mediaGets = [];
    await page.route(
      (url) => mediaIds.includes(url.pathname),
      (route) => {
        const { pathname } = new URL(route.request().url());
        mediaGets.push(pathname);
        return route.fulfill({ json: mediaJson(pathname) });
      },
    );

    let uploads = 0;
    await page.route(
      (url) => url.pathname === "/v2/media",
      (route) => {
        uploads += 1;
        return route.fulfill({
          status: 201,
          json: mediaJson(`/v2/media/01K8A00000000000000UPLOAD${uploads}`),
        });
      },
    );

    await page
      .getByRole("row", { name: /Slide med billeder/ })
      .getByRole("link", { name: "Rediger" })
      .click();
    await page.waitForURL("**/slide/edit/*");
    await expect.poll(() => mediaGets.length).toBe(mediaIds.length);

    await page.locator('input[type="file"]').setInputFiles([
      { name: "a.png", mimeType: "image/png", buffer: png },
      { name: "b.png", mimeType: "image/png", buffer: png },
    ]);

    const slidePut = page.waitForRequest(
      (request) =>
        request.method() === "PUT" &&
        new URL(request.url()).pathname === `/v2/slides/${slideId}`,
    );
    await page.locator("#save_slide").click();
    await slidePut;

    expect(uploads).toBe(2);
    expect(mediaGets).toHaveLength(mediaIds.length);
  });
});
