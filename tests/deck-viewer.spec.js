// @ts-check
// Sermon Deck public viewer (deck/index.html). The app's Supabase project is mocked: these tests never reach it.
const { test, expect } = require("@playwright/test");

const SUPABASE = "https://wokvqbxkzugceuvcrsyl.supabase.co";
const TOKEN = "Ab3_x-9QpLmN0zYwVuTsRqPoNmLkJiHgFeDcBa98765";
// A one pixel picture, so the slides are real images without any outside host.
const PICTURE = Buffer.from("R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==", "base64");

/**
 * Mocks the two calls the viewer makes. `position` is what the RPC answers (null = link off); `view` is the Edge
 * Function's answer (null = 404 link_off). Records every request body and every host the page asks for.
 */
async function mockSupabase(page, { view, position }) {
  const calls = { view: [], position: [], hosts: new Set() };
  page.on("request", (request) => calls.hosts.add(new URL(request.url()).hostname));
  await page.route(`${SUPABASE}/functions/v1/deck-public`, async (route) => {
    calls.view.push(route.request().postDataJSON());
    const answer = typeof view === "function" ? view() : view;
    if (!answer)
      return route.fulfill({
        status: 404,
        contentType: "application/json",
        body: '{"error":"link_off"}',
      });
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(answer),
    });
  });
  await page.route(`${SUPABASE}/rest/v1/rpc/get_public_deck_position`, async (route) => {
    calls.position.push({
      body: route.request().postDataJSON(),
      headers: route.request().headers(),
    });
    const answer = typeof position === "function" ? position() : position;
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(answer),
    });
  });
  await page.route(`${SUPABASE}/storage/v1/object/sign/**`, (route) =>
    route.fulfill({ status: 200, contentType: "image/gif", body: PICTURE })
  );
  return calls;
}

const slides = [0, 1, 2].map(
  (n) => `${SUPABASE}/storage/v1/object/sign/deck-public/snap/${n}.jpg?token=t${n}`
);
const viewAnswer = (extra = {}) => ({
  title: "Sunday Morning",
  version: 1,
  live: false,
  n: null,
  expiresIn: 900,
  slides,
  ...extra,
});

test.describe("Sermon Deck public viewer", () => {
  test("shows the slides with no account, and pages through them", async ({ page }) => {
    const calls = await mockSupabase(page, {
      view: viewAnswer(),
      position: { v: 1, live: false, n: null },
    });
    await page.goto(`/deck/#${TOKEN}`);
    await expect(page.locator("#deck-title")).toHaveText("Sunday Morning");
    await expect(page.locator("#count")).toHaveText("Slide 1 of 3");
    await expect(page.locator("#slide")).toHaveAttribute("src", slides[0]);
    await page.locator("#next").click();
    await expect(page.locator("#count")).toHaveText("Slide 2 of 3");
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#count")).toHaveText("Slide 3 of 3");
    await expect(page.locator("#next")).toBeDisabled();
    // The token goes in a POST body to the Edge Function, never in a URL.
    expect(calls.view[0]).toEqual({ action: "view", token: TOKEN });
  });

  test("follows the presenter, lets a viewer look back, and returns on Follow", async ({
    page,
  }) => {
    let n = 1;
    await mockSupabase(page, {
      view: viewAnswer({ live: true, n: 1 }),
      position: () => ({ v: 1, live: true, n }),
    });
    await page.clock.install();
    await page.goto(`/deck/#${TOKEN}`);
    await expect(page.locator("#count")).toHaveText("Slide 2 of 3");
    await expect(page.locator("#live-chip")).toBeVisible();

    n = 2;
    await page.clock.runFor(6000);
    await expect(page.locator("#count")).toHaveText("Slide 3 of 3");

    await page.locator("#prev").click();
    await expect(page.locator("#count")).toHaveText("Slide 2 of 3");
    await expect(page.locator("#follow")).toBeVisible();
    await page.clock.runFor(6000);
    await expect(page.locator("#count")).toHaveText("Slide 2 of 3");
    await page.locator("#follow").click();
    await expect(page.locator("#count")).toHaveText("Slide 3 of 3");
  });

  test("goes black with the presenter, and comes back with them", async ({ page }) => {
    let black = true;
    await mockSupabase(page, {
      view: viewAnswer({ live: true, n: 1, black: true }),
      position: () => ({ v: 1, live: true, n: 1, black }),
    });
    await page.clock.install();
    await page.goto(`/deck/#${TOKEN}`);
    const slide = page.locator("#slide");
    await expect(slide).toHaveAttribute("alt", "The presenter made the screen black");
    await expect(slide).toHaveCSS("filter", "brightness(0)");
    await expect(page.locator("#live-chip")).toBeVisible();
    // Looking back on their own shows the slide they picked; Follow goes dark again.
    await page.locator("#prev").click();
    await expect(slide).toHaveCSS("filter", "none");
    await page.locator("#follow").click();
    await expect(slide).toHaveCSS("filter", "brightness(0)");
    black = false;
    await page.clock.runFor(6000);
    await expect(slide).toHaveCSS("filter", "none");
    await expect(slide).toHaveAttribute("alt", "Slide 2 of 3");
  });

  test("says the link is off when the owner turns it off, and stops asking", async ({ page }) => {
    let on = true;
    const calls = await mockSupabase(page, {
      view: viewAnswer({ live: true, n: 0 }),
      position: () => (on ? { v: 1, live: true, n: 0 } : null),
    });
    await page.clock.install();
    await page.goto(`/deck/#${TOKEN}`);
    await expect(page.locator("#count")).toHaveText("Slide 1 of 3");
    on = false;
    await page.clock.runFor(6000);
    await expect(page.locator("#message")).toContainText("This link is off");
    await expect(page.locator("#slide")).toBeHidden();
    const asked = calls.position.length;
    await page.clock.runFor(60000);
    expect(calls.position.length).toBe(asked);
    // The position call carries only the public key and the token.
    expect(calls.position[0].body).toEqual({ p_token: TOKEN });
    expect(calls.position[0].headers.apikey).toMatch(/^sb_publishable_/);
    expect(calls.position[0].headers.authorization).toBeUndefined();
  });

  test("a revoked or malformed link never shows slides", async ({ page }) => {
    const calls = await mockSupabase(page, { view: null, position: null });
    await page.goto(`/deck/#${TOKEN}`);
    await expect(page.locator("#message")).toContainText("This link is off");
    await page.goto("about:blank");
    await page.goto("/deck/#not-a-token");
    await expect(page.locator("#message")).toContainText("This link is off");
    expect(calls.view).toHaveLength(1);
  });

  test("loads nothing from anywhere but this site and the app's Supabase project", async ({
    page,
  }) => {
    const calls = await mockSupabase(page, {
      view: viewAnswer(),
      position: { v: 1, live: false, n: null },
    });
    await page.goto(`/deck/#${TOKEN}`);
    await expect(page.locator("#count")).toHaveText("Slide 1 of 3");
    await page.evaluate(() => document.fonts.ready);
    expect([...calls.hosts].sort()).toEqual(["localhost", "wokvqbxkzugceuvcrsyl.supabase.co"]);
    const robots = await page.locator('meta[name="robots"]').getAttribute("content");
    expect(robots).toBe("noindex, nofollow");
    const csp = await page
      .locator('meta[http-equiv="Content-Security-Policy"]')
      .getAttribute("content");
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("connect-src https://wokvqbxkzugceuvcrsyl.supabase.co");
  });
});
