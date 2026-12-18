import { test, expect } from "@playwright/test";
import { feedSourcesJson } from "./data-fixtures.js";
import {
  fulfillDataRoute,
  fulfillEmptyRoutes,
  beforeEachTest,
  loginTest,
} from "./test-helper.js";

const feedTypes = [
  {
    name: "BrugByen",
    feedType: "App\\Feed\\BrugByenFeedType",
    host: "https://brugbyen.kk.dk",
    apiPath: "/api/event",
  },
  {
    name: "Københavns Biblioteker",
    feedType: "App\\Feed\\KkBibliotekFeedType",
    host: "https://bibliotek.kk.dk",
    apiPath: "/api/v1/events",
  },
];

const savedSource = (type) => ({
  "@id": "/v2/feed-sources/01KKEVENT0000000000000000A",
  "@type": "FeedSource",
  id: "01KKEVENT0000000000000000A",
  title: `saved ${type.name}`,
  description: "",
  outputType: "",
  feedType: type.feedType,
  secrets: { host: "https://saved.example.dk", api_path: "/saved/path" },
  feeds: [],
  supportedFeedOutputType: "",
  modifiedBy: "",
  createdBy: "",
  created: "2024-09-05T12:18:20.000Z",
  modified: "2024-09-17T09:33:12.000Z",
});

test.describe("event feed sources", () => {
  test.beforeEach(async ({ page }) => {
    await beforeEachTest(page);
    await loginTest(page);
    await fulfillDataRoute(page, "**/feed-sources*", feedSourcesJson);
    await page
      .locator(".sidebar-nav .nav-link")
      .getByText("Datakilder")
      .click();
    await fulfillEmptyRoutes(page, ["**/slides*"]);
    await expect(page.locator("h1").getByText("Datakilder")).toBeVisible();
  });

  test("It offers both feed types", async ({ page }) => {
    await page.getByText("Opret ny datakilde").click();
    const options = page.locator("#feedType option");
    for (const type of feedTypes) {
      await expect(options.filter({ hasText: type.name })).toHaveCount(1);
      await expect(options.filter({ hasText: type.name })).toHaveAttribute(
        "value",
        type.feedType,
      );
    }
  });

  for (const type of feedTypes) {
    test(`It fills the ${type.name} defaults and saves them`, async ({
      page,
    }) => {
      await page.getByText("Opret ny datakilde").click();
      await page.locator("#feedType").selectOption(type.feedType);

      await expect(page.locator("#host")).toHaveValue(type.host);
      await expect(page.locator("#api_path")).toHaveValue(type.apiPath);

      let posted = null;
      await page.route("**/feed-sources*", async (route) => {
        if (route.request().method() === "POST") {
          posted = route.request().postDataJSON();
          await route.fulfill({
            status: 201,
            json: savedSource(type),
          });
        } else {
          await route.fulfill({ json: feedSourcesJson });
        }
      });
      await page.locator("#title").fill("my source");
      await page.locator("#save").click();

      await expect(page).toHaveURL(/feed-sources\/list/);
      expect(posted.feedType).toBe(type.feedType);
      expect(posted.secrets).toEqual({
        host: type.host,
        api_path: type.apiPath,
      });
    });

    test(`It reopens a saved ${type.name} source with its host and api_path`, async ({
      page,
    }) => {
      const source = savedSource(type);
      await fulfillDataRoute(page, "**/feed-sources*", {
        ...feedSourcesJson,
        "hydra:member": [source],
        "hydra:totalItems": 1,
      });
      await fulfillDataRoute(
        page,
        "**/feed-sources/01KKEVENT0000000000000000A",
        source,
      );
      await page.goto("/admin/feed-sources/list");
      await page.locator("tbody").locator("tr td a").first().click();

      await expect(page.locator("#feed-sourceTitle")).toBeVisible();
      await expect(page.locator("#host")).toHaveValue(
        "https://saved.example.dk",
      );
      await expect(page.locator("#api_path")).toHaveValue("/saved/path");
    });
  }
});
