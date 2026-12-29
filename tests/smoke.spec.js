// @ts-check
const { test, expect } = require("@playwright/test");
const { waitForPageReady, settleLazyFlows, attachConsoleErrorWatch } = require("./utils");

// The company's own site is private and must never be named on mybiblelens.us. The name is assembled
// here so this public file does not carry it either.
const PRIVATE_SITE = ["expectedend", "co"].join(".");

// Tests never knock on the real waitlist.
test.beforeEach(({ page }) =>
  page.route("https://join.mybiblelens.us/", (route) =>
    route.fulfill({
      json: { ok: true, total: 0 },
      headers: { "Access-Control-Allow-Origin": "*" },
    })
  )
);

test.describe("MyBibleLens marketing site — smoke", () => {
  test("loads with no console errors", async ({ page }) => {
    const getErrors = attachConsoleErrorWatch(page);
    await page.goto("/");
    await waitForPageReady(page);
    const errors = getErrors();
    expect(errors, `Console errors detected:\n${errors.join("\n")}`).toHaveLength(0);
  });

  test("the first screen's words are dark on a light board", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#hero")).toHaveClass(/\bday\b/);
    await expect(page.locator("#hero .hero-tagline")).toHaveCSS("color", "rgb(61, 43, 31)");
  });

  test("the page opens in the visitor's language with no pop-up", async ({ browser, baseURL }) => {
    for (const [locale, name, join] of [
      ["es-MX", "Español", "Unirme a la lista de espera"],
      ["zh-TW", "简体中文", "加入候补名单"],
      ["ar-EG", "English", "Join the waitlist"],
    ]) {
      const context = await browser.newContext({ locale, baseURL });
      const page = await context.newPage();
      await page.goto("/");
      await expect(page.locator("#hero .lang-now")).toHaveText(name);
      await expect(page.locator("#hero form button")).toHaveText(join);
      await expect(page.locator("#lang-modal")).toBeHidden();
      await context.close();
    }
  });

  test("all 44 languages carry every waitlist line", async ({ page }) => {
    await page.goto("/");
    const langs = await page.evaluate(() => window.MBL_LANGS);
    expect(Object.keys(langs)).toHaveLength(44);
    for (const [code, t] of Object.entries(langs)) {
      expect(Object.keys(t), code).toEqual(Object.keys(langs.en));
      expect(Object.values(t).every(Boolean), code).toBe(true);
      expect(t.tag, code).toContain("Scripture Canvas");
      expect(t.spot, code).toContain("{n}");
    }
  });

  test("the waitlist turns away a broken email before asking anybody", async ({ page }) => {
    await page.goto("/");
    const form = page.locator("#hero .wl-form");
    await form.locator("input").fill("nope");
    await form.locator("form button").click();
    await expect(form.locator(".wl-bad")).toHaveText("Please check your email address.");
    await expect(form.locator(".wl-done")).toBeHidden();
  });

  test("the live total climbs from goal to goal without an end", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // the numbers land at once, so many goals fit in one test
    let total = 3;
    await page.route("https://join.mybiblelens.us/", (route) =>
      route.fulfill({ json: { ok: true, total }, headers: { "Access-Control-Allow-Origin": "*" } })
    );
    await page.goto("/");
    const goal = page.locator("#hero .wl-goal");
    const party = page.locator("dialog.pt");
    await expect(goal.locator(".wl-in")).toHaveText("Be one of the first 5,000!");
    await expect(goal.locator(".wl-big")).toHaveText("Together, let's reach 100,000!");
    await expect(page.locator("#hero .wl-form")).not.toContainText("13 or older");

    const check = async (now, cheer, next, big) => {
      total = now;
      await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
      await expect(goal.locator(".wl-in")).toHaveText(
        `${now.toLocaleString("en-US")} already on the list`
      );
      await expect(goal.locator(".wl-to")).toHaveText(`Goal: ${next}`);
      await expect(goal.locator(".wl-hit")).toHaveText(cheer);
      await expect(goal.locator(".wl-big")).toHaveText(big);
    };
    for (const [now, cheer, next] of [
      [2499, "", "5,000"],
      [2500, "We're over halfway there!", "5,000"],
      [4250, "Almost there!", "5,000"],
      [5000, "We reached 5,000! New goal: 10,000", "10,000"],
      [10000, "We reached 10,000! New goal: 50,000", "50,000"],
      [25000, "We're over halfway there!", "50,000"],
    ])
      await check(now, cheer, next, "Together, let's reach 100,000!");
    await check(50000, "We reached 50,000! New goal: 100,000", "100,000", "");
    await check(99999, "Almost there!", "100,000", "");
    await expect(party).toHaveCount(0);

    // From 100,000 on, every goal opens the celebration by itself, once, and it closes onto the page.
    for (const [won, next] of [
      ["100,000", "250,000"],
      ["250,000", "500,000"],
      ["500,000", "1,000,000"],
      ["1,000,000", "2,500,000"],
      ["2,500,000", "5,000,000"],
      ["5,000,000", "10,000,000"],
      ["10,000,000", "25,000,000"],
    ]) {
      const line = `We reached ${won}! New goal: ${next}`;
      await check(Number(won.replaceAll(",", "")), line, next, "");
      await expect(party.locator("h2")).toHaveText(`We reached ${won}!`);
      await expect(party).toContainText("Look what we did together!");
      await party.locator(".pt-go").click();
      await expect(party).toHaveCount(0);
    }
    await expect(page.locator("#platforms .wl-in")).toHaveText("10,000,000 already on the list");
    await page.reload();
    await expect(goal.locator(".wl-in")).toHaveText("10,000,000 already on the list");
    await expect(party).toHaveCount(0);
  });

  test("a new visitor long after a goal meets the email box, not the celebration", async ({
    page,
  }) => {
    await page.route("https://join.mybiblelens.us/", (route) =>
      route.fulfill({
        json: { ok: true, total: 105000 },
        headers: { "Access-Control-Allow-Origin": "*" },
      })
    );
    await page.goto("/");
    await expect(page.locator("#hero .wl-in")).toHaveText("105,000 already on the list");
    await expect(page.locator("dialog.pt")).toHaveCount(0);
  });

  test("a real sign-up sends the email, language and invite, then shows the spot and link", async ({
    page,
  }) => {
    const sent = [];
    let answer = { ok: true, spot: 1234, code: "0123456789" };
    await page.route("https://challenges.cloudflare.com/**", (route) =>
      route.fulfill({
        contentType: "text/javascript",
        body: "window.turnstile={render:(b,o)=>{setTimeout(()=>o.callback('person'),0);return 1},remove(){}}",
      })
    );
    await page.route("https://join.mybiblelens.us/", async (route) => {
      if (!answer) return route.abort();
      if (route.request().method() === "POST") sent.push(route.request().postDataJSON());
      await route.fulfill({
        json: answer,
        headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" },
      });
    });
    await page.addInitScript(() => (navigator.share = async (it) => (window.shared = it)));
    const open = async () => {
      await page.goto("/?lang=es&invite=abcdef0123");
      await page.locator("#hero input").fill("ruth@example.com");
      await page.locator("#hero form button").click();
    };
    const form = page.locator("#hero .wl-form");

    await open();
    await expect(form.locator(".wl-spot b")).toHaveText("1,234");
    await expect(form.locator(".wl-cute")).toContainText("Compártelo con los tuyos");
    await expect(form.locator(".wl-follow")).toHaveAttribute(
      "href",
      "https://www.instagram.com/mybiblelens/"
    );
    await form.locator(".wl-share").click();
    expect(await page.evaluate(() => window.shared.url)).toBe(
      "https://mybiblelens.us/?invite=0123456789"
    );
    await expect(page.locator("#platforms .wl-done")).toBeVisible();
    expect(sent).toEqual([
      { email: "ruth@example.com", language: "es", invite: "abcdef0123", token: "person" },
    ]);

    await page.evaluate(() => localStorage.clear()); // a new visitor
    answer = { ok: true }; // already on the list: no spot to look up, and only the plain link to share
    await open();
    await expect(form.locator(".wl-done h2")).toBeVisible();
    await expect(form.locator(".wl-spot")).toBeHidden();
    await expect(form.locator(".wl-inv")).toBeHidden();
    await form.locator(".wl-share").click();
    expect(await page.evaluate(() => window.shared.url)).toBe("https://mybiblelens.us/");

    await page.evaluate(() => localStorage.clear());
    answer = null;
    await open();
    await expect(form.locator(".wl-bad")).toHaveText("No se pudo completar. Inténtalo de nuevo.");
    await expect(form.locator("input")).toHaveValue("ruth@example.com");
  });

  test("the playable board takes a note as plain words and its quiz answers", async ({ page }) => {
    await page.goto("/");
    // A click during the page's smooth scroll can land beside the button.
    await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
    const play = page.locator("#play");
    await play.scrollIntoViewIfNeeded();
    await play.locator('[data-tool="note"]').click();
    await play.locator("form input").fill("<b>Selah</b>");
    await play.locator("form button").click();
    await expect(play.locator(".lv-note").last()).toHaveText("<b>Selah</b>");
    await play.locator('[data-tool="quiz"]').click();
    await play.locator('[data-pick="want"]').click();
    await expect(play.locator("[role=status]")).toHaveText("Not that one. Try again.");
    await play.locator('[data-pick="shepherd"]').click();
    await expect(play.locator("[role=status]")).toHaveText("That is the word!");
  });

  test("legal copy keeps the fixed promises and drops retired features", async ({ page }) => {
    await page.goto("/eula/");
    const legal = (await page.evaluate(() => document.body.textContent || "")).replace(/\s+/g, " ");
    expect(legal).not.toMatch(
      /Halo Vision|DREAM INTERPRETATIONS|crisis filtering|acknowledge all reports/
    );
    await page.goto("/acceptable-use/");
    await expect(page.locator("main")).toContainText("We review reports within 72 hours");
    await page.goto("/privacy/");
    await expect(page.locator("main")).toContainText("Backups are kept for up to 6 months");
    await page.goto("/eula/");
    await expect(page.locator("#eula-24")).toContainText("legal@mybiblelens.us");
    expect(legal, "no street address on the site").not.toMatch(/Military Trail|Boca Raton/);
    await expect(page.locator("#eula-24")).toContainText("Third-Party Beneficiary");

    await page.goto("/");
    const home = await page.evaluate(() => document.body.textContent || "");
    expect(home).not.toMatch(/AI is tuned|AI Study Aid/);
    expect(home).toContain("You read in your own Bible");
  });

  test("publishes one canonical application identity", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://mybiblelens.us/"
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      "https://mybiblelens.us/assets/ipad/01-Canvas.jpg"
    );
    const schema = await page
      .locator('script[type="application/ld+json"]')
      .first()
      .evaluate((element) => JSON.parse(element.textContent || "{}"));

    expect(schema["@id"]).toBe("https://mybiblelens.us/#application");
    expect(schema.sameAs).toEqual(
      expect.arrayContaining([
        "https://www.wikidata.org/wiki/Q141251174",
        "https://www.instagram.com/mybiblelens/",
      ])
    );
    // November 2026: the identity points only at pages and anchors on mybiblelens.us (the company site is private).
    expect(schema.author["@id"]).toBe("https://mybiblelens.us/legal.html#about");
    expect(schema.author.url).toBe("https://mybiblelens.us/legal.html#about");
    expect(schema.operatingSystem).toBe("iOS, iPadOS");
    expect(schema.author.jobTitle).toBe("Founder and Full-Stack Developer");
    expect(schema.author.description).toBe(
      "Denzel Rigaud is the founder and solo full-stack developer behind Expected End, MyBibleLens (the Sanctuary App for Christianity) and The Water Check."
    );
    expect(schema.publisher["@id"]).toBe("https://mybiblelens.us/legal.html#terms");
    expect(schema.publisher.url).toBe("https://mybiblelens.us/");
    expect(schema.publisher.legalName).toBe("EXPECTEDEND LLC");
    expect(schema.copyrightHolder["@id"]).toBe("https://mybiblelens.us/legal.html#about");
    expect(schema.copyrightYear).toBe(2026);
    expect(schema.author.sameAs).toContain("https://www.wikidata.org/wiki/Q140198525");
    expect(schema.author.sameAs).not.toContain("https://www.instagram.com/thewatercheck/");
    expect(schema.author.sameAs).not.toContain("https://www.instagram.com/mybiblelens/");

    await page.goto("/legal.html#about");
    const legalGraph = await page
      .locator('script[type="application/ld+json"]')
      .first()
      .evaluate((element) => JSON.parse(element.textContent || "{}")["@graph"]);
    const legalPerson = legalGraph.find(
      (entity) => entity["@id"] === "https://mybiblelens.us/legal.html#about"
    );
    const expectedEnd = legalGraph.find(
      (entity) => entity["@id"] === "https://mybiblelens.us/legal.html#terms"
    );
    const legalApplication = legalGraph.find(
      (entity) => entity["@id"] === "https://mybiblelens.us/#application"
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://mybiblelens.us/legal.html"
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      "https://mybiblelens.us/legal.html"
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      "https://mybiblelens.us/assets/ipad/01-Canvas.jpg"
    );
    expect(legalPerson.jobTitle).toBe("Founder and Full-Stack Developer");
    expect(legalPerson.worksFor["@id"]).toBe("https://mybiblelens.us/legal.html#terms");
    expect(expectedEnd.legalName).toBe("EXPECTEDEND LLC");
    expect(expectedEnd.founder["@id"]).toBe("https://mybiblelens.us/legal.html#about");
    expect(expectedEnd.owns).toBeUndefined();
    expect(legalApplication.publisher["@id"]).toBe("https://mybiblelens.us/legal.html#terms");
    expect(legalApplication.copyrightHolder["@id"]).toBe("https://mybiblelens.us/legal.html#about");
    for (const block of await page
      .locator('script[type="application/ld+json"]')
      .allTextContents()) {
      expect(block, "structured data never names the private site").not.toContain(PRIVATE_SITE);
    }
    expect(legalApplication.copyrightYear).toBe(2026);
    await expect(page.locator("body")).not.toContainText("MyBibleLens LLC");
    await page.setViewportSize({ width: 375, height: 812 });
    const ownershipBounds = await page.locator(".company-attribution").evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return { left: rect.left, right: rect.right, viewportWidth: window.innerWidth };
    });
    expect(ownershipBounds.left).toBeGreaterThanOrEqual(0);
    expect(ownershipBounds.right).toBeLessThanOrEqual(ownershipBounds.viewportWidth);
    await expect(page.locator(".footer-bottom")).toContainText(
      "© 2026 Denzel Rigaud. MyBibleLens is published by EXPECTEDEND LLC under license."
    );
    await page.goto("/terms/");
    await expect(page.locator("main")).toContainText(
      "EXPECTEDEND LLC, the operator of MyBibleLens™"
    );
    await expect(page.locator("main")).toContainText(
      "Denzel Rigaud owns those copyrights and licenses them to EXPECTEDEND LLC"
    );
    await page.goto("/privacy/");
    await expect(page.locator("main")).toContainText(
      "EXPECTEDEND LLC, as the operator of MyBibleLens™, is the data controller"
    );
    await page.goto("/eula/");
    await expect(page.locator("main")).toContainText(
      "Copyright in the MBL IP is owned by Denzel Rigaud and licensed to EXPECTEDEND LLC"
    );
    await page.goto("/dmca/");
    await expect(page.locator("main")).toContainText("Copyright Contact");
  });

  test("hero shows the brand title and the first ever Scripture Canvas line", async ({ page }) => {
    await page.goto("/");
    await waitForPageReady(page);
    await expect(page.locator(".hero-title")).toHaveText(/MyBibleLens/);
    await expect(page.locator(".hero-tagline")).toHaveText("The first ever Scripture Canvas.");
    await expect(page.locator(".hero-eyebrow, .hero-lead")).toHaveCount(0);
    await expect(page.locator(".hero")).not.toContainText("Bringing you closer to God");
  });

  test("live demo iframes render in order without nested scrolling", async ({ page }) => {
    await page.goto("/");
    // 2026-09-20: the flow became live demos built from the app's own code.
    // 2026-11-11: the app is Scripture Canvas again (Milestone, Reflections and Gather left the app on
    // November 10), so the flow is the Canvas demos, Friends & Fellowship and Today's Illumination.
    const order = ["canvas-flow", "fellowship-flow", "timer-flow"];
    const wraps = page.locator(".flow-iframe-wrap");
    await expect(wraps).toHaveCount(order.length);
    for (let i = 0; i < order.length; i++) {
      await expect(wraps.nth(i)).toHaveAttribute("id", order[i]);
      const frame = page.locator(`#${order[i]} iframe`);
      await expect(frame).toBeAttached();
      const transition = await frame.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          property: style.transitionProperty,
          duration: style.transitionDuration,
          hasAnimatedHeight: style.transitionProperty
            .split(",")
            .some(
              (property, index) =>
                ["all", "height"].includes(property.trim()) &&
                parseFloat(style.transitionDuration.split(",")[index] ?? style.transitionDuration) >
                  0
            ),
        };
      });
      expect(
        transition,
        `${order[i]} must resize immediately so it never becomes a second scroll surface`
      ).toMatchObject({ hasAnimatedHeight: false });
      await expect(
        frame,
        `${order[i]} is presentation-only and must not expose an iframe scrollbar`
      ).toHaveAttribute("scrolling", "no");
    }
    await waitForPageReady(page);
    await settleLazyFlows(page);
    for (const id of order) {
      const dimensions = await page.locator(`#${id} iframe`).evaluate((element) => ({
        frameHeight: element.getBoundingClientRect().height,
        contentHeight: element.contentDocument?.body.scrollHeight ?? null,
      }));
      expect(dimensions.contentHeight, `${id} content must be measurable`).not.toBeNull();
      expect(
        Math.abs(dimensions.frameHeight - dimensions.contentHeight),
        `${id} frame must fit its content without clipping or nested scrolling`
      ).toBeLessThanOrEqual(2);
    }
  });

  test("Supabase security badge appears with the right link", async ({ page }) => {
    await page.goto("/");
    await waitForPageReady(page);
    const badge = page.locator(".supabase-badge");
    await expect(badge).toBeAttached();
    await expect(badge).toHaveAttribute("href", "https://supabase.com/security");
    await expect(badge).toContainText("Built on Supabase");
    // Supabase's SOC 2 report covers Supabase, not this app, so the badge must never imply otherwise.
    await expect(badge).not.toContainText("SOC 2");
    await expect(page.locator(".supabase-badge-tag")).toHaveText(
      "Row-level access controls · Data encrypted at rest and in transit"
    );
  });

  test("only presents shipped platforms as available", async ({ page }) => {
    await page.goto("/");
    await waitForPageReady(page);

    await expect(page.locator(".repo-beta-pill, .repo-rebuild-pill")).toHaveCount(0);
    // November 26, 2026: Android is in a Google Play closed test, so the page leaves it out until it is public.
    await expect(page.locator("#platforms")).toContainText("For iPhone and iPad, in 44 languages.");
    await expect(page.locator("#platforms")).not.toContainText(/Android|coming soon/i);
    await expect(page.locator("#platforms")).not.toContainText(/Now on Mac|Apple TV/);
  });

  test("EXPECTEDEND LLC is the consistent operating entity", async ({ page }) => {
    await page.goto("/");
    await waitForPageReady(page);

    await expect(page.locator("footer")).toContainText("© 2026 EXPECTEDEND LLC · MyBibleLens™");
    await expect(page.locator("body")).not.toContainText("MyBibleLens LLC");
  });

  test("the landing page shows no prices, pricing section, seats or cloud-storage plans", async ({
    page,
  }) => {
    await page.goto("/");
    await waitForPageReady(page);
    const body = (await page.locator("body").textContent()) ?? "";

    await expect(page.locator("#pricing")).toHaveCount(0);
    await expect(page.locator(".pricing-section")).toHaveCount(0);
    await expect(page.locator(".cloud-storage-section")).toHaveCount(0);
    await expect(page.locator(".floating-nav__links")).not.toContainText("Pricing");
    expect(body, "no dollar amounts on the landing page").not.toMatch(/\$\s?\d/);
    expect(body, "no seat language on the landing page").not.toMatch(/\bseats?\b/i);
    expect(body, "no Pay Once pitch").not.toMatch(/Pay Once/i);
    expect(body, "Infinite Canvas is now Scripture Canvas").not.toMatch(/Infinite Canvas/i);
  });

  test("Free and Plus are named without a price", async ({ page }) => {
    await page.goto("/");
    await waitForPageReady(page);
    const answer = page.locator("#free .faq-item__a");
    await expect(page.locator("#free .faq-item__q")).toHaveText("Is MyBibleLens free?");
    await expect(answer).toContainText("Free includes");
    await expect(answer).toContainText("Plus is an optional monthly or yearly plan");
    await expect(answer).toContainText("A Lifetime bought earlier keeps everything");
    const text = (await answer.textContent()) ?? "";
    expect(text, "no price in the plan answer").not.toMatch(
      /\$|\d+\s?(USD|dollars?)|per (month|year)/i
    );
    await expect(page.locator("#sermon .eyebrow .plan-tag")).toHaveText("Free to make");
    await expect(page.locator("body")).not.toContainText(/upgrade/i);
  });

  test("structured data and share text carry no prices", async ({ page }) => {
    await page.goto("/");
    await waitForPageReady(page);
    const meta = await page.evaluate(() => ({
      description: document.querySelector('meta[name="description"]')?.content ?? "",
      og: document.querySelector('meta[property="og:description"]')?.content ?? "",
      ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map(
        (n) => n.textContent
      ),
    }));
    expect(meta.description).not.toMatch(/\$|one-time|lifetime/i);
    expect(meta.og).not.toMatch(/\$|one-time|lifetime/i);
    for (const block of meta.ld) {
      expect(() => JSON.parse(block), "JSON-LD must stay valid").not.toThrow();
      expect(block).not.toMatch(/"price"|priceCurrency|"@type":\s*"Offer"/);
    }
  });

  test("billing disclosure covers the subscriptions and keeps earlier storage commitments", async ({
    page,
  }) => {
    await page.goto("/refunds/");
    const body = ((await page.locator("main").textContent()) ?? "").replace(/\s+/g, " ");

    expect(body).toContain("Cloud 20");
    expect(body).toContain("Cloud 50");
    expect(body).toContain("Where your version of the app offers them");
    expect(body).toContain("end of the current paid period");
    expect(body).toContain("new uploads pause");
    expect(body).toContain("never automatically deleted");
    expect(body).toContain("Deleting an account does not cancel a subscription");
    expect(body).not.toMatch(/Storage Pack \+10 GB|Storage Pack \+50 GB|\$12\.99|\$49\.99/i);

    // Plus, Group and Church renew; Apple's auto-renewal facts are stated. Prices stay in the app.
    await page.goto("/subscriptions/");
    const terms = ((await page.locator("main").textContent()) ?? "").replace(/\s+/g, " ");
    for (const plan of ["Plus", "Group", "Church"]) expect(terms).toContain(plan);
    expect(terms).toContain("renews automatically");
    expect(terms).toContain("Deleting your MyBibleLens account does not cancel a subscription");
    expect(terms).toContain("Lifetime is no longer sold");
    expect(terms).toContain("cancelled at least 24 hours before the end of the current period");
    expect(terms).not.toContain("Church Pool");
    expect(terms).not.toMatch(/\$\d/);
  });

  test("each policy has its own simple page and old links still land", async ({ page }) => {
    const pages = {
      privacy: "Privacy Policy",
      terms: "Terms of Service",
      eula: "End User License Agreement",
      subscriptions: "Subscription Terms",
      refunds: "Purchases and Refunds",
      ai: "AI & Content Disclosure",
      cookies: "Cookie Policy",
      "acceptable-use": "Acceptable Use Policy",
      dmca: "DMCA Copyright Policy",
      accessibility: "Accessibility Statement",
      security: "Vulnerability Disclosure Policy",
      "delete-account": "Delete Your MyBibleLens Account",
      support: "Support",
    };
    for (const [slug, title] of Object.entries(pages)) {
      await page.goto(`/${slug}/`);
      await expect(page.locator("h1")).toHaveText(title);
      await expect(page.locator(".meta").first()).toContainText("Updated");
    }
    for (const [old, slug] of [
      ["privacy", "privacy"],
      ["subscription-disclosure", "subscriptions"],
      ["refund", "refunds"],
      ["ai-disclosure", "ai"],
    ]) {
      await page.goto(`/legal.html#${old}`);
      await expect(page).toHaveURL(new RegExp(`/${slug}/$`));
    }
    await page.goto("/legal.html#eula-9");
    await expect(page).toHaveURL(/\/eula\/#eula-9$/);
  });

  test("delete account page shows the Google Play deletion steps", async ({ page }) => {
    // Google Play lists legal.html#delete-account; it must land on the new page.
    await page.goto("/legal.html#delete-account");
    await expect(page).toHaveURL(/\/delete-account\/$/);
    const section = page.locator("main");
    await expect(section).toContainText("Delete my account");
    await expect(section).toContainText("privacy@mybiblelens.us");
    await expect(section).toContainText("EXPECTEDEND LLC");
  });

  test("footer legal links are readable (contrast guard)", async ({ page }) => {
    await page.goto("/#download");
    await waitForPageReady(page);
    const link = page.locator(".footer-links a").first();
    await expect(link).toBeVisible();
    // Ensure the resolved text color isn't transparent or matching the bg
    const { color, bg } = await link.evaluate((el) => {
      const cs = getComputedStyle(el);
      const bgEl = el.closest("footer") || document.body;
      const bgCs = getComputedStyle(bgEl);
      return { color: cs.color, bg: bgCs.backgroundColor };
    });
    expect(color, "footer link color must be a defined value").not.toBe("rgba(0, 0, 0, 0)");
    expect(color, "footer link color must not equal footer background").not.toBe(bg);
  });

  test("about link points to the legal#about page", async ({ page }) => {
    await page.goto("/");
    await waitForPageReady(page);
    const aboutLink = page.locator(".about-link-section a");
    await expect(aboutLink).toHaveAttribute("href", "legal.html#about");
  });

  test("the About page menu stays closed until it is tapped", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/legal.html#about");
    await page.locator(".about-foot").scrollIntoViewIfNeeded();
    await expect(page.locator("#floating-nav")).not.toHaveAttribute("data-hidden", "true");
    await expect(page.locator("#floating-nav-mobile")).toBeHidden();
    await page.locator("#floating-nav-toggle").click();
    await expect(page.locator("#floating-nav-mobile")).toBeVisible();
  });

  test("about page is about the app, not a personal story, and fits a phone", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/legal.html#about");
    const about = page.locator("#about");
    await expect(about.getByRole("heading", { level: 1 })).toHaveText("About MyBibleLens");
    await expect(about).not.toContainText(/Denzel|Rigaud|LLC/);
    await expect(about.locator(".company-attribution")).toHaveText("Built by ExpectedEnd");
    await expect(about.locator(".company-attribution")).toHaveAttribute(
      "href",
      "https://expectedend.co/"
    );
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(375);
  });

  test("the home page asks people to join the waitlist, never to download", async ({ page }) => {
    await page.goto("/");
    await waitForPageReady(page);
    expect(await page.content()).not.toMatch(/App Store|apps\.apple\.com|Google Play|download/i);
    await expect(page.locator("#hero form")).toBeVisible();
  });

  test("retired features stay off the homepage and About page", async ({ page }) => {
    await page.goto("/");
    await waitForPageReady(page);
    // Pulled 2026-07-11 so search engines index Infinite Canvas + shipped
    // features instead of the unshipped scanner/journaling method.
    await expect(page.locator("#mosaic-showcase")).toHaveCount(0);
    const body = (await page.locator("body").textContent()) ?? "";
    expect(body).not.toMatch(/S\.O\.A\.P\./);
    expect(body).not.toMatch(/scripture lens/i);
    expect(body).not.toMatch(/mosaic/i);
    await expect(
      page.locator("[data-feature='mosaic'], #mosaic-flow, iframe[src*='mosaic-spotlight']")
    ).toHaveCount(0);

    await page.goto("/legal.html#about");
    await waitForPageReady(page);
    const about = (await page.locator("#about").textContent()) ?? "";
    expect(about).not.toMatch(/mosaic/i);
  });

  test("FAQ section renders all questions and each item expands", async ({ page }) => {
    await page.goto("/#faq");
    await waitForPageReady(page);
    const items = page.locator(".faq-item");
    await expect(items).toHaveCount(9);
    // Click the first one open and confirm the answer becomes visible
    const first = items.first();
    await first.locator("summary").click();
    await expect(first).toHaveAttribute("open", "");
    await expect(first.locator(".faq-item__a")).toBeVisible();
  });

  test("Floating nav exists in DOM and reveals after scrolling past hero", async ({ page }) => {
    await page.goto("/");
    await waitForPageReady(page);
    const nav = page.locator("#floating-nav");
    await expect(nav).toHaveAttribute("data-hidden", "true");
    // Scroll past the hero
    await page.evaluate(() => {
      const hero = document.getElementById("hero");
      window.scrollTo(0, hero?.offsetHeight ?? window.innerHeight);
    });
    await page.waitForTimeout(200);
    await expect(nav).toHaveAttribute("data-hidden", "false");
  });

  test("Floating nav close button collapses (does not dismiss) for the session", async ({
    page,
  }) => {
    await page.goto("/");
    await waitForPageReady(page);
    // Scroll past hero so the nav is showing
    await page.evaluate(() => {
      const hero = document.getElementById("hero");
      window.scrollTo(0, hero?.offsetHeight ?? window.innerHeight);
    });
    await page.waitForTimeout(200);
    const nav = page.locator("#floating-nav");
    await expect(nav).toHaveAttribute("data-hidden", "false");
    // Click the × close button — visibility:hidden from waitForPageReady would
    // block click, so reset that.
    await page.addStyleTag({
      content: ".floating-nav { visibility: visible !important; opacity: 1 !important; }",
    });
    await page.locator("#floating-nav-close").click();
    // Should collapse, not disappear
    await expect(nav).toHaveAttribute("data-collapsed", "true");
    await expect(nav).toHaveAttribute("data-hidden", "false");
    // sessionStorage flag is set
    const stored = await page.evaluate(() =>
      sessionStorage.getItem("mbl_floating_nav_collapsed_v1")
    );
    expect(stored).toBe("1");
    // Clicking the collapsed pill re-expands it
    await nav.click();
    await expect(nav).toHaveAttribute("data-collapsed", "false");
    const clearedAfterReopen = await page.evaluate(() =>
      sessionStorage.getItem("mbl_floating_nav_collapsed_v1")
    );
    expect(clearedAfterReopen).toBeNull();
  });

  test("Scroll halo grows as the page is scrolled", async ({ page }) => {
    await page.goto("/");
    await waitForPageReady(page);
    const fill = page.locator("#scroll-halo-fill");
    await page.evaluate(() => window.scrollTo(0, 0));
    // Trigger a synchronous dispatch so the handler runs immediately —
    // rAF-gated scroll handlers are otherwise flaky to assert on.
    await page.evaluate(() => window.dispatchEvent(new Event("scroll")));
    await expect
      .poll(async () =>
        parseFloat((await fill.getAttribute("style"))?.match(/width:\s*([\d.]+)/)?.[1] ?? "0")
      )
      .toBeLessThan(5);
    // Scroll halfway down the page and dispatch
    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight / 2);
      window.dispatchEvent(new Event("scroll"));
    });
    await expect
      .poll(async () =>
        parseFloat((await fill.getAttribute("style"))?.match(/width:\s*([\d.]+)/)?.[1] ?? "0")
      )
      .toBeGreaterThan(25);
  });
});

test.describe("MyBibleLens marketing site — the app as it is today", () => {
  // November 10, 2026: Milestone (chapter reading, Scripture Seals, Prestige, the Seal Handbook, the Reflect pen),
  // the Scripture Book, Book Covers, Gather (games and trivia) and Reflections left the app.
  const REMOVED =
    /Milestone|Scripture Seal|\bSeals?\b|Prestige|Scripture Book|Book Covers?|\bGather\b|trivia|Reflections?\b|Reflect pen|Repository/i;

  test("the page, its share text and its structured data name no removed feature", async ({
    page,
  }) => {
    await page.goto("/");
    await waitForPageReady(page);
    const body = (await page.locator("body").textContent()) ?? "";
    expect(body).not.toMatch(REMOVED);
    const meta = await page.evaluate(() => ({
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.content ?? "",
      og: document.querySelector('meta[property="og:description"]')?.content ?? "",
      ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map(
        (n) => n.textContent
      ),
    }));
    for (const text of [meta.title, meta.description, meta.og, ...meta.ld]) {
      expect(text).not.toMatch(REMOVED);
      expect(text, "no em dashes in copy").not.toContain("\u2014");
    }
    expect(body, "no em dashes in copy").not.toContain("\u2014");
  });

  test("every live demo names no removed feature and sells nothing", async ({ page }) => {
    for (const demo of ["canvas", "fellowship", "timer"]) {
      await page.goto(`/mockups/${demo}-spotlight.html`);
      // Visible copy only. The Sacred Layout gallery draws the app's own layout text (one layout has a
      // "Reflection" slot), which is app content rather than the retired Reflections feature.
      const text = await page.evaluate(() => {
        const copy = document.body.cloneNode(true);
        copy
          .querySelectorAll("script, style, #layStage, .lay-card")
          .forEach((node) => node.remove());
        return copy.textContent || "";
      });
      expect(text, demo).not.toMatch(REMOVED);
      expect(text, demo).not.toMatch(/\$\s?\d|lifetime|upgrade|real time|Live Sanctuary/i);
      expect(text, demo).not.toContain("\u2014");
    }
  });

  // The company site went public on 2026-12-05, so the home page now links to it.
  test("the home page links to the company site", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".footer-legal a")).toHaveAttribute(
      "href",
      "https://expectedend.co/"
    );
    await expect(page.locator(".footer-legal")).toContainText("Made by ExpectedEnd");
  });

  test("the normal mouse pointer shows on desktop", async ({ page }) => {
    await page.goto("/");
    await waitForPageReady(page);
    const cursor = await page.evaluate(() => getComputedStyle(document.body).cursor);
    expect(cursor).not.toBe("none");
    await expect(page.locator(".mbl-cursor")).toHaveCount(0);
  });

  test("shared canvases read as open to your fellowship only", async ({ page }) => {
    await page.goto("/");
    await waitForPageReady(page);
    // Canvas sharing has been on in production since November 13, 2026.
    await expect(page.locator("#together")).toContainText("Only your fellowship.");
    await expect(page.locator("#together")).not.toContainText(/in an update|coming soon/i);
    await expect(page.locator(".collab-cursor")).toHaveCount(0);
    const body = (await page.locator("body").textContent()) ?? "";
    expect(body).not.toMatch(/in real time|study live|Live Sanctuary/i);
  });

  test("English visitors load nothing from anywhere but this site", async ({ page }) => {
    const outside = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      // The waitlist's live total comes from our own join.mybiblelens.us.
      if (
        url.protocol.startsWith("http") &&
        !["localhost", "join.mybiblelens.us"].includes(url.hostname)
      )
        outside.push(request.url());
    });
    await page.addInitScript(() => localStorage.setItem("mbl_lang", "en"));
    await page.goto("/");
    await waitForPageReady(page);
    await settleLazyFlows(page);
    expect(outside, `Third-party requests:\n${outside.join("\n")}`).toHaveLength(0);
  });

  test("the Journey demo runs on the app's own plan list", async ({ page }) => {
    await page.goto("/#journey");
    await waitForPageReady(page);
    await expect(page.locator("#jPlans .chip")).toHaveCount(5);
    await page.locator("#jPlans .chip", { hasText: "A Calm Start" }).click();
    await expect(page.locator("#jToday")).toHaveText("John 1");
    await expect(page.locator("#jMeta")).toContainText("0 of 21 days read");
    await page.locator("#jRead").click();
    await expect(page.locator("#jToday")).toHaveText("John 2");
    await expect(page.locator("#jMeta")).toContainText("1 of 21 days read");
  });

  test("the island bar has the app's five stops", async ({ page }) => {
    await page.goto("/");
    await waitForPageReady(page);
    await expect(page.locator(".island__tab")).toHaveText([
      "Home",
      "Canvas",
      "Sermon",
      "Journey",
      "Apostle",
    ]);
    await expect(page.locator("#stops-title")).toContainText("Five rooms.");
    await expect(page.locator(".room")).toHaveCount(5);
  });

  test("the Bible built in and Sermon Deck are on the page", async ({ page }) => {
    await page.goto("/");
    await waitForPageReady(page);
    const bibles = page.locator("#bible .bibles .is-built-in");
    await expect(bibles).toHaveText(["KJV", "WEB", "BSB"]);
    await expect(page.locator("#bible")).toContainText("18 more Bibles.");
    await expect(page.locator("#sermon")).toContainText("Turn your study into slides.");
    await expect(page.locator("#sermon")).toContainText("Write it");
    await expect(page.locator("#canvas")).toContainText("Paths");
    await expect(page.locator(".floating-nav__links")).toContainText("Sermon");
  });

  test("the page keeps the owner's copy rules", async ({ page }) => {
    await page.goto("/");
    await waitForPageReady(page);
    // The footer's legal link names the AI Disclosure page; everything above the footer must not mention AI.
    const main = (await page.locator("main").textContent()) ?? "";
    const meta = await page.evaluate(() =>
      [
        document.querySelector('meta[name="description"]')?.content ?? "",
        document.querySelector('meta[property="og:description"]')?.content ?? "",
        ...[...document.querySelectorAll('script[type="application/ld+json"]')].map(
          (n) => n.textContent
        ),
      ].join(" ")
    );
    for (const text of [main, meta]) {
      expect(text).not.toMatch(
        /coming soon|Zoom Canvas|Lampstand|Milestone Brown|\bAI\b|God already speaks/i
      );
      expect(text).not.toMatch(/43 languages/);
    }
    await expect(page.locator("#yours .counts")).toContainText("44languages");
  });

  test("the island bar marks the stop you tap", async ({ page }) => {
    await page.goto("/");
    await waitForPageReady(page);
    const journey = page.locator('.island__tab[data-stop="journey"]');
    await journey.click();
    await expect(journey).toHaveAttribute("aria-current", "true");
    await expect(page.locator('.island__tab[aria-current="true"]')).toHaveCount(1);
  });
});

test.describe("Scripture Canvas — live showcase", () => {
  // 2026-09-20: the twelve screen recordings were replaced with live demos built
  // from the app's own note engine, sticker art, layout data and landscapes.
  test("has six chapters, no video, and the real counts", async ({ page }) => {
    await page.goto("/mockups/canvas-spotlight.html");
    await waitForPageReady(page);

    await expect(page.locator("section.chapter")).toHaveCount(6);
    await expect(page.locator("video")).toHaveCount(0);
    await expect(page.locator(".stats")).toContainText("1,119");
    await expect(page.locator(".stats")).toContainText("46");
    await expect(page.locator(".stats")).toContainText("68");
    await expect(page.locator("body")).toContainText("gold threads");
    await expect(page.locator("body")).toContainText("Lasso, duplicate and");
    await expect(page.locator("body")).not.toContainText(/Infinite Canvas|30\+|50\+/);
  });

  test("the note answers typed words using the app's own engine", async ({ page }) => {
    await page.goto("/mockups/canvas-spotlight.html");
    await waitForPageReady(page);
    const note = page.locator("#noteText");
    const tag = page.locator("#noteTag");

    await note.fill("Love");
    await expect(tag).toContainText("Drawing: Love");
    await expect(tag).toContainText("Colour family: Grace");
    await note.fill("Sea");
    await expect(tag).toContainText("Drawing: Sea");
    await note.fill("Devil");
    await expect(tag).toContainText("Colour family: Warfare");
    await note.fill("hello there");
    await expect(tag).toContainText("A plain note");
  });

  test("the sticker wall collects, switches collections and clears", async ({ page }) => {
    await page.goto("/mockups/canvas-spotlight.html");
    await waitForPageReady(page);

    await expect(page.locator("#stkTabs .tab")).toHaveCount(6);
    await expect(page.locator("#tray button")).toHaveCount(26);
    const before = await page.locator("#wall .stk").count();
    await page.locator("#tray button").first().click();
    await expect(page.locator("#wall .stk")).toHaveCount(before + 1);

    await page.locator("#stkTabs .tab", { hasText: "Pixel" }).click();
    await expect(page.locator("#tray button img").first()).toHaveAttribute(
      "src",
      /stickers\/pixel\//
    );
    await page.locator("#stkClear").click();
    await expect(page.locator("#wall .stk")).toHaveCount(0);
    await expect(page.locator("#tones .tone")).toHaveCount(4);
  });

  test("the layout gallery lists all 46 layouts in two styles", async ({ page }) => {
    await page.goto("/mockups/canvas-spotlight.html");
    await waitForPageReady(page);

    await expect(page.locator(".lay-card")).toHaveCount(46);
    await page.locator("#layTabs .tab", { hasText: "Prayer" }).click();
    await expect(page.locator(".lay-card")).toHaveCount(5);
    await page.locator("#segCards").click();
    await expect(page.locator("#segCards")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#layStage svg rect[rx='14']").first()).toBeAttached();
  });

  test("the landscape compare slider answers the keyboard", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/mockups/canvas-spotlight.html");
    await waitForPageReady(page);

    const stage = page.locator("#landStage");
    await stage.focus();
    const cut = () =>
      stage.evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue("--cut")));
    const start = await cut();
    await page.keyboard.press("ArrowRight");
    expect(await cut()).toBeGreaterThan(start);
    await page.locator("[data-cmp='3d']").click();
    await expect(page.locator("#tagR")).toHaveText("3D");
  });

  test("reduced motion shows the finished lasso state and drawn threads", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/mockups/canvas-spotlight.html");
    await waitForPageReady(page);

    await expect(page.locator("#move")).toHaveAttribute("data-stage", "4");
    await expect(page.locator("#threads")).toHaveClass(/is-live/);
  });

  test("loads inside the parent page without console errors", async ({ page }) => {
    const errors = [];
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    await page.goto("/");
    await waitForPageReady(page);

    const frame = page.locator("#canvas-flow iframe");
    await expect(frame).toHaveAttribute("src", /canvas-spotlight\.html\?v=7/);
    await frame.scrollIntoViewIfNeeded();
    await expect(page.frameLocator("#canvas-flow iframe").locator("#threads")).toBeAttached();
    expect(errors, `Console errors detected:\n${errors.join("\n")}`).toHaveLength(0);
  });
});

test.describe("The wall of boards", () => {
  test("a board comes forward and its tool works", async ({ page }) => {
    await page.goto("/");
    await waitForPageReady(page);
    await expect(page.locator("#wall ~ #canvas ~ #stops")).toHaveCount(1);
    await page.locator("#wall").evaluate((e) => window.scrollTo(0, e.offsetTop - 70));
    await expect(page.locator("#wall .wb[role=group]")).toHaveCount(24);
    const quiz = page.locator('#wall .wb[aria-label^="Quiz card."]');
    const phone = await page.locator("#wall").evaluate((e) => e.classList.contains("is-phone"));
    if (phone) {
      for (const name of ["Connect", "Stickers", "Quiz card"]) {
        await page.locator('.wall-go[data-go="1"]').click();
        await expect(page.locator(".wall-say h3")).toHaveText(name);
      }
      await page.locator(".wall-try").click();
    } else await quiz.focus();
    await expect(quiz).toHaveClass(/live/);
    await quiz.getByRole("button", { name: "door" }).click();
    await expect(quiz.locator("u")).toHaveText("");
    await quiz.getByRole("button", { name: "path" }).click();
    await expect(quiz.locator("u")).toHaveText("path");
    await expect(page.locator("#wall")).toContainText("That is the word!");
    await page.keyboard.press("Escape");
    await expect(quiz).not.toHaveClass(/live/);
  });

  test("reduced motion: nothing moves until you pick a board", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.locator("#wall").scrollIntoViewIfNeeded();
    const board = page.locator('#wall .wb[aria-label^="Neon."]');
    await expect(board).toBeVisible();
    const before = await board.boundingBox();
    await page.waitForTimeout(700);
    expect((await board.boundingBox())?.x).toBe(before?.x);
  });
});
