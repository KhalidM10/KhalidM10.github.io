import { expect, test, type Page } from "@playwright/test";

/* ------------------------------------------------------------ helpers */

/** Load the home page and wait until the preloader has handed over. */
async function ready(page: Page) {
  await page.goto("/");
  await expect(page.getByRole("status", { name: "Loading portfolio" })).toBeHidden({ timeout: 20_000 });
  await expect(page.locator("h1#hero-title")).toBeVisible();
}

/** Scroll the whole page in steps so lazy media and scroll reveals fire. */
async function tour(page: Page, onStep?: (y: number) => Promise<void>) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = await page.evaluate(() => Math.round(window.innerHeight * 0.8));
  for (let y = 0; y <= height; y += step) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(140);
    if (onStep) await onStep(y);
  }
}

const isMobile = (name: string) => name === "mobile";

/* ------------------------------------------------------------- tests */

test("loads cleanly: no console errors, no failed requests", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()}`));
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  page.on("requestfailed", (r) => {
    // the browser aborts in-flight video byte-ranges when media swaps — not an error
    if (r.failure()?.errorText.includes("ERR_ABORTED")) return;
    problems.push(`failed: ${r.url()} ${r.failure()?.errorText}`);
  });
  page.on("response", (r) => r.status() >= 400 && problems.push(`HTTP ${r.status()}: ${r.url()}`));

  await ready(page);
  await tour(page);
  await page.waitForTimeout(600);
  expect(problems).toEqual([]);
});

test("real details and metadata are in place", async ({ page }) => {
  await ready(page);
  await expect(page).toHaveTitle("Khalid Rabe — Software & AI Engineer");
  await expect(page.locator("h1#hero-title")).toContainText("Khalid Rabe");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /hero-portrait\.webp$/);

  const contact = page.locator("#contact");
  await expect(contact.getByRole("link", { name: "lidumoha9@gmail.com" })).toHaveAttribute(
    "href",
    /^mailto:lidumoha9@gmail\.com/,
  );
  await expect(contact.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", "https://github.com/KhalidM10");
  await expect(contact.getByRole("link", { name: /LinkedIn/ })).toHaveAttribute("href", /linkedin\.com\/in\/khalid-rabe/);
  await expect(contact.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute("href", "https://wa.me/905057612920");

  // the About portrait is labelled as an AI render
  await expect(page.locator("#about figcaption")).toContainText("AI render");
});

test("old photos are gone from the site", async ({ page, request }) => {
  await ready(page);
  const html = await page.content();
  for (const old of ["khalid-portrait.jpg", "khalid-selfie.jpg", "portrait.jpg", "continental-preview.png"]) {
    expect(html).not.toContain(old);
    expect((await request.get(`/${old}`)).status()).toBe(404);
  }
});

test("résumé PDF is served", async ({ request }) => {
  const res = await request.get("/output/pdf/khalid-mohamed-rabe-resume.pdf");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("application/pdf");
  expect((await res.body()).subarray(0, 5).toString()).toBe("%PDF-");
});

test("unknown pages get the designed 404", async ({ page }) => {
  const res = await page.goto("/does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("404");
  await expect(page.getByText("beyond the demo.")).toBeVisible();
  await page.getByRole("link", { name: /Back to the portfolio/ }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("navigation travels to each section", async ({ page }, info) => {
  await ready(page);
  const targets = [
    ["About", "#about"],
    ["Work", "#work"],
    ["Lab", "#concepts"],
    ["Experience", "#experience"],
    ["Contact", "#contact"],
  ] as const;
  for (const [label, hash] of targets) {
    if (isMobile(info.project.name)) {
      await page.getByRole("button", { name: "Menu" }).click();
      await page.locator("#mobile-menu").getByRole("link", { name: label }).click();
    } else {
      await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: new RegExp(label) }).click();
    }
    await expect
      .poll(async () => page.evaluate((h) => Math.abs(document.querySelector(h)!.getBoundingClientRect().top), hash), {
        timeout: 6_000,
      })
      .toBeLessThan(120);
  }
});

test("mobile menu traps focus and closes on Escape", async ({ page }, info) => {
  test.skip(!isMobile(info.project.name), "mobile only");
  await ready(page);
  const button = page.getByRole("button", { name: "Menu" });
  await button.click();
  const menu = page.locator("#mobile-menu");
  await expect(menu).toHaveAttribute("aria-hidden", "false");
  await expect(menu.getByRole("link", { name: "About" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-hidden", "true");
  await expect(button).toBeFocused();
});

test("case studies open, navigate and close", async ({ page }) => {
  await ready(page);
  await page.locator("#work").scrollIntoViewIfNeeded();
  const trigger = page.getByRole("button", { name: "Continental Dry Cleaners — read the case study" });
  await trigger.click();

  const dialog = page.getByTestId("case-dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { level: 2 })).toContainText("Continental Dry Cleaners");
  await expect(dialog).toContainText("Shipping for a real business changes what");
  await expect(dialog.getByRole("link", { name: /continental-dry-cleaners\.vercel\.app/ })).toHaveAttribute(
    "target",
    "_blank",
  );

  await dialog.getByRole("button", { name: /Next case/ }).click();
  await expect(dialog.getByRole("heading", { level: 2 })).toContainText("AI Document Platform", { timeout: 8_000 });
  await dialog.getByRole("button", { name: /Previous case/ }).click();
  await expect(dialog.getByRole("heading", { level: 2 })).toContainText("Continental Dry Cleaners", { timeout: 8_000 });

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("work filters narrow the list", async ({ page }) => {
  await ready(page);
  await page.locator("#work").scrollIntoViewIfNeeded();
  const rows = page.locator("#work .work-row");
  await expect(rows).toHaveCount(5);
  const group = page.getByRole("group", { name: "Filter projects" });

  await group.getByRole("button", { name: /^ai/ }).click();
  await expect(group.getByRole("button", { name: /^ai/ })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(async () => rows.evaluateAll((els) => els.filter((e) => !(e as HTMLElement).hidden).length)).toBeLessThan(5);

  await group.getByRole("button", { name: /^all/ }).click();
  await expect.poll(async () => rows.evaluateAll((els) => els.filter((e) => !(e as HTMLElement).hidden).length)).toBe(5);
});

test("concept lab is clearly labelled as AI-generated", async ({ page }) => {
  await ready(page);
  const lab = page.locator("#concepts");
  await expect(lab).toContainText("AI-generated concept");
  // the gallery is pinned and horizontal on desktop, so open it from the keyboard
  await lab.getByRole("button", { name: "View Aether concept details" }).focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: /Aether/ });
  await expect(dialog).toBeVisible({ timeout: 8_000 });
  await expect(dialog).toContainText("AI-generated concept demonstration");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("contact form validates, then sends through EmailJS (mocked)", async ({ page }) => {
  let payload: Record<string, unknown> | null = null;
  await page.route("**/api.emailjs.com/**", async (route) => {
    payload = route.request().postDataJSON();
    await route.fulfill({ status: 200, contentType: "text/plain", body: "OK" });
  });

  await ready(page);
  const form = page.getByRole("form", { name: "Contact form" });
  await form.scrollIntoViewIfNeeded();
  await form.getByRole("button", { name: /Send message/ }).click();
  for (const msg of ["Enter your name.", "Enter a valid email.", "Enter a subject.", "Enter your message."]) {
    await expect(form.getByText(msg)).toBeVisible();
  }
  await expect(form.getByLabel("Name")).toBeFocused();

  await form.getByLabel("Name").fill("Test Visitor");
  await form.getByLabel("Email").fill("not-an-email");
  await form.getByLabel("Subject").fill("Hello");
  await form.getByLabel("Message").fill("Testing the form.");
  await form.getByRole("button", { name: /Send message/ }).click();
  await expect(form.getByText("Enter a valid email.")).toBeVisible();
  expect(payload).toBeNull();

  await form.getByLabel("Email").fill("visitor@example.com");
  await form.getByRole("button", { name: /Send message/ }).click();
  await expect(form.getByRole("status")).toContainText("Message sent");
  expect(payload).not.toBeNull();
  const params = (payload as unknown as { template_params: Record<string, string> }).template_params;
  expect(params).toMatchObject({ from_name: "Test Visitor", from_email: "visitor@example.com", subject: "Hello" });
  await expect(form.getByLabel("Name")).toHaveValue("");
});

test("contact form shows a fallback when sending fails", async ({ page }) => {
  await page.route("**/api.emailjs.com/**", (route) => route.fulfill({ status: 500, body: "nope" }));
  await ready(page);
  const form = page.getByRole("form", { name: "Contact form" });
  await form.scrollIntoViewIfNeeded();
  await form.getByLabel("Name").fill("Test Visitor");
  await form.getByLabel("Email").fill("visitor@example.com");
  await form.getByLabel("Subject").fill("Hello");
  await form.getByLabel("Message").fill("Testing the failure path.");
  await form.getByRole("button", { name: /Send message/ }).click();
  await expect(form.getByRole("alert")).toContainText("Could not send");
  await expect(form.getByRole("alert").getByRole("link", { name: "lidumoha9@gmail.com" })).toBeVisible();
});

test("no horizontal overflow and every image loads", async ({ page }) => {
  await ready(page);
  const overflow: number[] = [];
  await tour(page, async (y) => {
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (extra > 0) overflow.push(y);
  });
  expect(overflow, "scroll positions with horizontal overflow").toEqual([]);

  const broken = await page.evaluate(() =>
    [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.currentSrc).map((i) => i.currentSrc),
  );
  expect(broken).toEqual([]);
});

test("reduced motion still shows every section's content", async ({ page }, info) => {
  test.skip(info.project.name !== "reduced-motion", "reduced-motion project only");
  await ready(page);
  for (const id of ["introduction", "about", "capabilities", "work", "concepts", "process", "experience", "contact"]) {
    const heading = page.locator(`#${id} h2`).first();
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeVisible();
    const opacity = await heading.evaluate((el) => {
      let o = 1;
      for (let n: Element | null = el; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
      return o;
    });
    expect(opacity, `#${id} heading opacity`).toBeGreaterThan(0.95);
  }
});

test("visual tour (screenshots for review)", async ({ page }, info) => {
  await ready(page);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `test-results/tour/${info.project.name}-00-hero.png` });
  const ids = ["introduction", "about", "capabilities", "work", "concepts", "process", "experience", "closing", "contact"];
  for (const [i, id] of ids.entries()) {
    await page.evaluate((s) => {
      const el = document.getElementById(s)!;
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY);
    }, id);
    await page.waitForTimeout(1600);
    await page.screenshot({ path: `test-results/tour/${info.project.name}-${String(i + 1).padStart(2, "0")}-${id}.png` });
  }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(1800);
  await page.screenshot({ path: `test-results/tour/${info.project.name}-99-footer.png` });
});
