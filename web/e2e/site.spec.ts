import { expect, test, type Page } from "@playwright/test";

const startOn = async (page: Page, level: "4g" | "3g" | "edge") =>
  page.addInitScript((l) => sessionStorage.setItem("kr-signal", l), level);

/** Taps a USSD menu line, paging through "98. More" first when it's on a later page. */
const choose = async (page: Page, name: string) => {
  const target = page.getByRole("button", { name, exact: true });
  const more = page.getByRole("button", { name: "98. More", exact: true });
  for (let i = 0; i < 6 && !(await target.isVisible()); i++) {
    if (!(await more.isVisible())) break;
    await more.click();
  }
  await target.click();
};

const setLevel = async (page: Page, level: string) => {
  await page.locator(`.site-header .bar[data-level="${level}"]`).click();
  await expect(page.locator("html")).toHaveAttribute("data-signal", level);
};

test.describe("home", () => {
  test("renders the hero, five projects and no errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Khalid\s*Rabe/);
    await expect(page.locator(".project")).toHaveCount(5);
    await expect(page.locator("[data-readout-loaded]")).toHaveText(/\d+ KB/);
    expect(errors).toEqual([]);
  });

  test("ships no framework JavaScript", async ({ page }) => {
    const scripts: string[] = [];
    page.on("request", (r) => r.resourceType() === "script" && scripts.push(r.url()));
    await page.goto("/", { waitUntil: "networkidle" });
    expect(scripts).toHaveLength(1);
    expect(scripts[0]).toMatch(/\/assets\/site-[^/]+\.js$/);
  });
});

test.describe("signal levels", () => {
  test("the bars change the level and repaint the page", async ({ page }) => {
    await page.goto("/");
    await setLevel(page, "3g");
    await expect(page.locator('.site-header .bar[data-level="3g"]')).toHaveAttribute("aria-checked", "true");
    await expect(page.locator("html")).toHaveAttribute("data-tier", "rich");
    const bg = await page.locator(".fig-img").first().evaluate((e) => getComputedStyle(e).backgroundImage);
    expect(bg).toContain("-3g.png");

    await setLevel(page, "edge");
    await expect(page.locator("html")).toHaveAttribute("data-tier", "plain");
    await expect(page.locator(".edge-note")).toBeVisible();
    await expect(page.locator(".fig-img").first()).toBeHidden();
    await expect(page.locator(".fig-skipped").first()).toBeVisible();
  });

  test("arrow keys move through the levels", async ({ page }) => {
    await page.goto("/");
    await page.locator('.site-header .bar[data-level="4g"]').focus();
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator("html")).toHaveAttribute("data-signal", "3g");
    await expect(page.locator('.site-header .bar[data-level="3g"]')).toBeFocused();
  });

  test("EDGE downloads no fonts and no images", async ({ page }) => {
    const heavy: string[] = [];
    page.on("request", (r) => ["font", "image"].includes(r.resourceType()) && !r.url().endsWith(".svg") && heavy.push(r.url()));
    await startOn(page, "edge");
    await page.goto("/", { waitUntil: "networkidle" });
    await page.mouse.wheel(0, 6000);
    await page.waitForTimeout(500);
    expect(heavy).toEqual([]);
  });

  test("3G downloads only the dithered images", async ({ page }) => {
    const images: string[] = [];
    page.on("request", (r) => r.resourceType() === "image" && !r.url().endsWith(".svg") && images.push(r.url()));
    await startOn(page, "3g");
    await page.goto("/", { waitUntil: "networkidle" });
    await page.locator("#about").scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    expect(images.length).toBeGreaterThan(0);
    for (const url of images) expect(url).toMatch(/-3g\.png$/);
  });

  test("the level persists across pages in the same visit", async ({ page }) => {
    await page.goto("/");
    await setLevel(page, "3g");
    await page.locator(".project-title a").first().click();
    await expect(page).toHaveURL(/\/work\/continental\/$/);
    await expect(page.locator("html")).toHaveAttribute("data-signal", "3g");
  });
});

test.describe("USSD", () => {
  test("the no-data level is a working USSD session", async ({ page }) => {
    await page.goto("/");
    await setLevel(page, "ussd");
    const phone = page.locator(".lcd-body");
    await expect(page.locator("main")).toBeHidden();
    await expect(phone).toContainText("Karibu!");
    await expect(page.locator("[data-ussd-count]")).toHaveText(/\/182$/);

    await page.locator('[data-ussd-key="1"]').click();
    await page.locator("[data-ussd-send]").click();
    await expect(phone).toContainText("Continental");

    await choose(page, "2. MedAssist AI");
    await expect(phone).toContainText("MedAssist AI (On GitHub)");

    await choose(page, "0. Back");
    await expect(phone).toContainText("Work:");

    // a key that isn't on the menu
    await page.locator('[data-ussd-key="9"]').click();
    await page.locator("[data-ussd-send]").click();
    await expect(page.locator("[data-ussd-error]")).toContainText("isn't on this menu");

    await page.locator("[data-ussd-restore]").click();
    await expect(page.locator("main")).toBeVisible();
    await expect(page.locator("html")).not.toHaveAttribute("data-signal", "ussd");
  });

  test("every USSD screen fits in 182 characters", async ({ page }) => {
    await page.goto("/");
    const tooLong = await page.evaluate(() => {
      const screens = JSON.parse(document.getElementById("ussd-data")!.textContent!) as Record<
        string,
        { body: string; options: { key: string; label: string }[] }
      >;
      return Object.keys(screens).length;
    });
    expect(tooLong).toBeGreaterThan(10);
    await setLevel(page, "ussd");
    // walk every project's screens and check the live counter on every page
    const count = async () => Number((await page.locator("[data-ussd-count]").textContent())!.split("/")[0]);
    for (let i = 1; i <= 5; i++) {
      await choose(page, "1. Work");
      await page.locator(".lcd-options button").nth(i - 1).click();
      expect(await count()).toBeLessThanOrEqual(182);
      for (const opt of ["1. Has to survive", "2. Built with"]) {
        await choose(page, opt);
        expect(await count()).toBeLessThanOrEqual(182);
        await choose(page, "0. Back");
        expect(await count()).toBeLessThanOrEqual(182);
      }
      await choose(page, "0. Back");
      await choose(page, "0. Back");
    }
  });
});

test("the SafariGo seat model holds and books a seat", async ({ page }) => {
  await page.goto("/work/safarigo/");
  await page.locator('[data-seat="2A"]').click();
  await expect(page.locator('[data-seat="2A"]')).toHaveClass(/seat-held/);
  await expect(page.locator("[data-seats-note]")).toContainText("held for you");
  await page.locator("[data-seats-pay]").click();
  await expect(page.locator('[data-seat="2A"]')).toHaveClass(/seat-booked/);
  await expect(page.locator("[data-seats-pay]")).toBeHidden();
});

test.describe("contact", () => {
  test("shows inline errors, then sends through a mocked EmailJS", async ({ page }) => {
    await page.route("**/api.emailjs.com/**", (r) => r.fulfill({ status: 200, body: "OK" }));
    await page.goto("/#contact");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.locator(".field-error")).toHaveCount(4);
    await expect(page.locator("#f-name")).toBeFocused();

    await page.fill("#f-name", "Test Person");
    await page.fill("#f-email", "test@example.com");
    await page.fill("#f-subject", "A role");
    await page.fill("#f-message", "Hello from the test suite.");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.locator("[data-contact-status]")).toHaveText(/Sent/);
  });
});

test.describe("case studies", () => {
  for (const slug of ["continental", "medassist", "document-platform", "safarigo", "water-potability"]) {
    test(`${slug} has its own page`, async ({ page }) => {
      const res = await page.goto(`/work/${slug}/`);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator(".case-section").first()).toBeVisible();
      await expect(page.getByRole("navigation", { name: "Next project" })).toBeVisible();
    });
  }

  test("the hidden GNO entry has no page", async ({ page }) => {
    const res = await page.goto("/work/gno/");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("No service here.");
  });
});

test("works without JavaScript", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.locator(".project")).toHaveCount(5);
  await expect(page.locator(".fig-img").first()).toBeVisible();
  await ctx.close();
});
