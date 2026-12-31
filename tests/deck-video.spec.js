// @ts-check
// The YouTube player page for the iPhone app (deck/video/). YouTube itself is mocked: these tests never reach it.
const { test, expect } = require("@playwright/test");

const YOUTUBE = "https://www.youtube-nocookie.com";

test("holds the asked video, with its start and end, and tells YouTube which site it is on", async ({
  page,
}) => {
  /** @type {import("@playwright/test").Request[]} */
  const asked = [];
  await page.route(`${YOUTUBE}/**`, (route) => {
    asked.push(route.request());
    return route.fulfill({ status: 200, contentType: "text/html", body: "<p>player</p>" });
  });
  await page.goto("/deck/video/#v=aqz-KE-bpKQ&start=60&end=70");
  await expect.poll(() => asked.length).toBe(1);
  const url = new URL(asked[0].url());
  expect(url.pathname).toBe("/embed/aqz-KE-bpKQ");
  expect(url.searchParams.get("start")).toBe("60");
  expect(url.searchParams.get("end")).toBe("70");
  // Without this YouTube answers "Error 153".
  expect((await asked[0].allHeaders()).referer).toBe("http://localhost:8765/");
  const box = await page.locator("iframe").boundingBox();
  expect(box?.width).toBe(page.viewportSize()?.width);
  expect(box?.height).toBe(page.viewportSize()?.height);
});

test("opens nothing for an address that is not a video", async ({ page }) => {
  for (const hash of ["", "#v=short", "#v=../../evil00", "#v=aqz-KE-bpKQ%3Fx", "#v=javascript:"]) {
    await page.goto("about:blank");
    await page.goto(`/deck/video/${hash}`);
    await expect(page.locator("iframe")).toHaveCount(0);
  }
});
