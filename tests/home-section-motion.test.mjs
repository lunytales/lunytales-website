import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { chromium, firefox, webkit } from "playwright";

const baseURL = process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:4173";
const engines = { chromium, firefox, webkit };
const selected = (process.env.MOTION_BROWSERS ?? "chromium").split(",");
const viewports = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 820, height: 1180 },
  mobile: { width: 390, height: 844 },
};
const paths = ["/", "/en/"];
const modulePath = /\/_astro\/home-section-motion\.[^/]+\.js/;
const discovery = '#incluye [data-motion="item"]';
const stories = '#a-dormir-3-cuentos [data-motion="item"]';
const steps = '#como [data-motion="item"]';
const actions = '[data-motion="actions"]';
const surfacePart = '[data-motion="surface"]';
const maskPart = '[data-motion="mask"]';

async function open(browser, t, options = {}) {
  const context = await browser.newContext({ baseURL, viewport: viewports.desktop, ...options });
  t.after(() => context.close());
  await context.route("**/*", (route) =>
    new URL(route.request().url()).origin === new URL(baseURL).origin ? route.continue() : route.abort());
  await context.addInitScript(() => localStorage.setItem("luny_cookie_consent", "rejected"));
  const page = await context.newPage();
  return { page, context };
}

const opacity = (nodes) => nodes.evaluateAll((elements) =>
  elements.map((element) => Number(getComputedStyle(element).opacity)));

async function waitForState(page, selector, state) {
  await page.waitForFunction(({ selector, state }) => {
    const elements = [...document.querySelectorAll(selector)];
    return elements.length > 0 && elements.every((element) => {
      if (state === "ready") return element.style.opacity === "0";
      return !element.style.opacity && !element.style.getPropertyValue("--entrance-translate")
        && getComputedStyle(element).opacity === "1";
    });
  }, { selector, state });
}

async function approach(page, selector, index = 0) {
  await page.locator(selector).nth(index).evaluate(async (element) => {
    const top = window.scrollY + element.getBoundingClientRect().top;
    const stop = top - innerHeight + 8;
    if (stop - window.scrollY > 160) {
      window.scrollTo({ top: stop - 160, behavior: "instant" });
      // Give ScrollTrigger's measured velocity time to reflect the next gradual approach.
      await new Promise((resolve) => setTimeout(resolve, 190));
    }
    while (window.scrollY < stop - 2) {
      window.scrollTo({ top: Math.min(window.scrollY + 8, stop), behavior: "instant" });
      await new Promise(requestAnimationFrame);
    }
  });
}

for (const engine of selected) {
  describe(`Home section motion in ${engine}`, () => {
    let browser;
    before(async () => { browser = await engines[engine].launch(); });
    after(async () => { await browser?.close(); });

    test("desktop staggers each collection, opens its masks and clears only the completed sequence", async (t) => {
      const { page } = await open(browser, t);
      for (const path of paths) {
        await page.goto(path);
        await waitForState(page, `${discovery} ${surfacePart}`, "ready");
        await approach(page, discovery);
        const during = await opacity(page.locator(`${discovery} ${surfacePart}`));
        assert.ok(during[0] > during[3], `${path} ${JSON.stringify(during)}`);
        await waitForState(page, `${discovery} ${surfacePart}`, "clear");
        assert.deepEqual(await opacity(page.locator(`${stories} ${surfacePart}`)), [0, 0, 0]);

        const mask = page.locator(`${stories} ${maskPart}`).first();
        const initialMask = await mask.evaluate((node) => getComputedStyle(node).clipPath);
        assert.match(initialMask, /polygon/);
        await approach(page, stories);
        await page.waitForFunction(({ selector, initialMask }) => {
          const mask = getComputedStyle(document.querySelector(selector)).clipPath;
          return mask !== initialMask && mask !== "none";
        }, { selector: `${stories} ${maskPart}`, initialMask });
        await waitForState(page, `${stories} ${surfacePart}`, "clear");
        assert.equal(await mask.evaluate((node) => getComputedStyle(node).clipPath), "none");

        const stepOffsets = await page.locator(`${steps} ${surfacePart}`).evaluateAll((nodes) =>
          nodes.map((node) => parseFloat(getComputedStyle(node).translate)));
        assert.ok(stepOffsets[0] < 0 && stepOffsets[1] === 0 && stepOffsets[2] > 0, JSON.stringify(stepOffsets));
        await approach(page, steps);
        await waitForState(page, `${steps} ${surfacePart}`, "clear");
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
        await approach(page, discovery);
        assert.deepEqual(await opacity(page.locator(`${discovery} ${surfacePart}`)), [1, 1, 1, 1]);
      }
    });

    test("mobile waits for each card and tablet uses only the visual row", async (t) => {
      for (const [width, path, groupSize] of [["mobile", "/", 1], ["mobile", "/en/", 1], ["tablet", "/", 2], ["tablet", "/en/", 2]]) {
        const { page } = await open(browser, t, { viewport: viewports[width], hasTouch: true });
        await page.goto(path);
        await waitForState(page, `${discovery} ${surfacePart}`, "ready");
        await approach(page, discovery);
        const cards = page.locator(`${discovery} ${surfacePart}`);
        await page.waitForFunction(({ selector, index }) =>
          !document.querySelectorAll(selector)[index].style.opacity,
        { selector: `${discovery} ${surfacePart}`, index: groupSize - 1 });
        assert.deepEqual(await opacity(cards), [1, ...(groupSize === 2 ? [1, 0, 0] : [0, 0, 0])]);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      }
    });

    test("keyboard, anchors and fast jumps reveal content immediately", async (t) => {
      const { page } = await open(browser, t);
      for (const path of paths) {
        await page.goto(path);
        await waitForState(page, `${actions} a`, "ready");
        const links = page.locator(`${actions} a`);
        const focused = await links.first().evaluate((node) => {
          node.focus({ preventScroll: true });
          return { active: document.activeElement === node, opacity: getComputedStyle(node).opacity };
        });
        assert.deepEqual(focused, { active: true, opacity: "1" });
        assert.deepEqual(await opacity(links), [1, 1]);

        const how = page.locator('.hero-luny--home a[href$="#como"]');
        await how.click();
        await page.waitForURL(`**${path}#como`);
        assert.deepEqual(await opacity(page.locator(`${steps} ${surfacePart}`)), [1, 1, 1]);

        await page.goto(`${path}?motion=anchor#comprar`);
        assert.deepEqual(await opacity(links), [1, 1]);
        const mask = page.locator(`${stories} ${maskPart}`).first();
        assert.equal(await mask.evaluate((node) => getComputedStyle(node).clipPath), "none");

        await page.goto(path);
        await waitForState(page, `${steps} ${surfacePart}`, "ready");
        await page.locator(steps).first().evaluate((item) => {
          window.scrollTo({ top: scrollY + item.getBoundingClientRect().top - 160, behavior: "instant" });
        });
        await waitForState(page, `${steps} ${surfacePart}`, "clear");
        await page.reload();
        await page.waitForLoadState("load");
        if (await page.evaluate(() => scrollY > innerHeight)) {
          assert.deepEqual(await opacity(page.locator(`${steps} ${surfacePart}`)), [1, 1, 1]);
        }
      }
    });

    test("resizing and changing motion preference clean up cues without replaying completed cards", async (t) => {
      const { page } = await open(browser, t);
      await page.goto("/en/");
      await waitForState(page, `${discovery} ${surfacePart}`, "ready");
      await approach(page, discovery);
      await waitForState(page, `${discovery} ${surfacePart}`, "clear");
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.setViewportSize(viewports.mobile);
      await page.waitForFunction(() => innerWidth === 390);
      assert.deepEqual(await opacity(page.locator(`${discovery} ${surfacePart}`)), [1, 1, 1, 1]);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await waitForState(page, `${steps} ${surfacePart}`, "clear");
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await waitForState(page, `${steps} ${surfacePart}`, "ready");
      assert.deepEqual(await opacity(page.locator(`${discovery} ${surfacePart}`)), [1, 1, 1, 1]);
    });

    test("late or failed imports keep the current viewport visible", async (t) => {
      const { page, context } = await open(browser, t);
      let unblock;
      const blocked = new Promise((resolve) => { unblock = resolve; });
      await context.route(modulePath, async (route) => {
        await blocked;
        await route.continue();
      });
      try {
        await page.goto("/en/", { waitUntil: "domcontentloaded" });
        await page.locator(discovery).first().evaluate((item) => {
          window.scrollTo({ top: scrollY + item.getBoundingClientRect().top - 135, behavior: "instant" });
        });
        const cards = page.locator(`${discovery} ${surfacePart}`);
        assert.deepEqual(await opacity(cards), [1, 1, 1, 1]);
        await page.evaluate(() => {
          window.sectionOpacities = [];
          const sample = () => {
            const card = document.querySelector('#incluye [data-motion="surface"]');
            window.sectionOpacities.push(Number(getComputedStyle(card).opacity));
            requestAnimationFrame(sample);
          };
          requestAnimationFrame(sample);
        });
        unblock();
        await page.waitForFunction(() =>
          [...document.querySelectorAll('[data-motion="surface"]')].some((node) => node.style.opacity === "0"));
        assert.ok(await page.evaluate(() => window.sectionOpacities.every((value) => value === 1)));
      } finally {
        unblock();
      }

      const failed = await open(browser, t);
      await failed.context.route(modulePath, (route) => route.abort("failed"));
      const failedRequest = failed.page.waitForEvent("requestfailed", (request) => modulePath.test(request.url()));
      await failed.page.goto("/");
      await failedRequest;
      assert.deepEqual(await opacity(failed.page.locator(`${discovery} ${surfacePart}`)), [1, 1, 1, 1]);
      await failed.page.locator('.hero-luny--home a[href$="#como"]').click();
      await failed.page.waitForURL("**/#como");
      assert.deepEqual(await opacity(failed.page.locator(`${steps} ${surfacePart}`)), [1, 1, 1]);
    });

    test("the motion chunk is absent for reduced motion and for other routes, and static pages support navigation", async (t) => {
      const { page } = await open(browser, t, { reducedMotion: "reduce" });
      const requests = [];
      page.on("request", (request) => {
        if (modulePath.test(request.url())) requests.push(request.url());
      });
      for (const path of ["/", "/en/"]) {
        await page.goto(path);
        assert.deepEqual(await opacity(page.locator(`${discovery} ${surfacePart}`)), [1, 1, 1, 1]);
      }
      await page.goto("/faq/");
      await page.emulateMedia({ reducedMotion: "no-preference" });
      for (const path of ["/faq/", "/en/terms/", "/privacy/", "/en/3-minute-bedtime-stories/"]) {
        await page.goto(path);
        assert.equal(await page.locator("[data-motion-section], [data-motion]").count(), 0);
      }
      assert.deepEqual(requests, []);

      const { page: staticPage } = await open(browser, t, { javaScriptEnabled: false });
      await staticPage.goto("/en/");
      assert.deepEqual(await opacity(staticPage.locator(`${stories} ${surfacePart}`)), [1, 1, 1]);
      await staticPage.locator('.hero-luny--home a[href$="#como"]').click();
      await staticPage.waitForURL("**/en/#como");
      assert.deepEqual(await opacity(staticPage.locator(`${steps} ${surfacePart}`)), [1, 1, 1]);
    });
  });
}
