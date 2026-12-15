import { test, expect } from "@playwright/test";
import {
  adminConfigJson,
  tokenAdminJson,
  tokenEditorJson,
  tokenExternalUserJson,
  tokenTenantsJson,
} from "./data-fixtures.js";
import { fulfillDataRoute, fulfillEmptyRoutes } from "./test-helper.js";

test.describe("Login works", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("**/config/admin", async (route) => {
      await route.fulfill({ json: adminConfigJson });
    });
  });

  test("Login one tenant works", async ({ page }) => {
    await page.goto("/admin/playlist/list");

    await fulfillEmptyRoutes(page, ["**/playlists*"]);

    await fulfillDataRoute(page, "**/token", tokenAdminJson);

    await page.locator("#login").click();
    await expect(page.locator(".name")).toHaveText("John Doe");
  });

  test("Login three tenant works", async ({ page }) => {
    await page.goto("/admin/playlist/list");

    await fulfillEmptyRoutes(page, ["**/playlists*"]);

    await fulfillDataRoute(page, "**/token", tokenTenantsJson);

    await page.locator("#login").click();

    // Expect dropdown with tenants
    await expect(page.locator(".dropdown-container")).toBeVisible();
  });

  test("Login with tenant that has role editor", async ({ page }) => {
    await page.goto("/admin/playlist/list");

    await fulfillEmptyRoutes(page, ["**/playlists*"]);

    await fulfillDataRoute(page, "**/token", tokenEditorJson);

    await page.locator("#login").click();

    await expect(page.locator(".name")).toHaveText("John Doe");
    await expect(page.locator(".sidebar-nav").locator(".nav-item")).toHaveCount(
      4,
    );
  });

  test("Role editor should not be able to visit restricted route", async ({
    page,
  }) => {
    await page.goto("/admin/shared/list");

    await fulfillDataRoute(page, "**/token", tokenEditorJson);

    await page.locator("#login").click();

    await expect(page.locator("main").locator("div")).toHaveText(
      "Du har ikke adgang til denne side",
    );
  });

  test("External user sends the activation code in the request body", async ({
    page,
  }) => {
    await page.goto("/admin/playlist/list");

    await fulfillDataRoute(page, "**/token", tokenExternalUserJson);

    let activateBody = null;
    await page.route("**/v2/user-activation-codes/activate", async (route) => {
      activateBody = route.request().postData();
      await route.fulfill({ status: 201, json: {} });
    });

    await page.locator("#login").click();
    await page.locator("input[name=activationCode]").fill("ABC123");
    await page.locator("#activation-code-submit").click();

    await expect.poll(() => activateBody).not.toBeNull();
    expect(JSON.parse(activateBody)).toEqual({ activationCode: "ABC123" });
  });

  test("External user sees an error when the activation fails", async ({
    page,
  }) => {
    await page.goto("/admin/playlist/list");

    await fulfillDataRoute(page, "**/token", tokenExternalUserJson);
    await fulfillDataRoute(
      page,
      "**/v2/user-activation-codes/activate",
      { "hydra:description": "Activation code not found" },
      400,
    );

    let refreshCalled = false;
    await page.route("**/token/refresh", async (route) => {
      refreshCalled = true;
      await route.fulfill({ json: {} });
    });

    await page.locator("#login").click();
    await page.locator("input[name=activationCode]").fill("WRONG");
    await page.locator("#activation-code-submit").click();

    await expect(page.locator("input[name=activationCode]")).toHaveClass(
      /is-invalid/,
    );
    expect(refreshCalled).toBe(false);
  });
});
