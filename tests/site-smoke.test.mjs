import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium } from "playwright";

const baseUrl = process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:4173";
const siteOrigin = "https://lunytales.com";
const staging = process.env.SMOKE_STAGING === "1";
const routePairs = [
  ["/", "/en/"],
  ["/faq/", "/en/faq/"],
  ["/privacy/", "/en/privacy/"],
  ["/terms/", "/en/terms/"],
  ["/3-cuentos-para-dormir/", "/en/3-minute-bedtime-stories/"],
];

let browser;

before(async () => {
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
});

async function openPage(t, holdAnalytics = Promise.resolve()) {
  const context = await browser.newContext({ baseURL: baseUrl });
  t.after(() => context.close());
  const analyticsRequests = [];
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === new URL(baseUrl).origin) {
      await route.continue();
    } else if (url.hostname === "connect.facebook.net" || url.hostname === "www.googletagmanager.com") {
      analyticsRequests.push(url.hostname);
      await holdAnalytics;
      const metaMock = `
        window.mockMetaCalls = [];
        window.fbq.callMethod = (...args) => window.mockMetaCalls.push(args);
      `;
      await route.fulfill({
        contentType: "application/javascript",
        body: url.hostname === "connect.facebook.net" ? metaMock : "",
      });
    } else {
      await route.abort();
    }
  });
  const page = await context.newPage();
  return { context, page, analyticsRequests };
}

test("ten pages use their final canonicals, language alternates and intended robots policy", async (t) => {
  const { page } = await openPage(t);
  for (const [es, en] of routePairs) {
    for (const [lang, path] of [["es", es], ["en", en]]) {
      const response = await page.goto(path);
      assert.equal(response.status(), 200, path);
      assert.equal(new URL(response.url()).pathname, path);
      const html = await page.evaluate(() => ({
        language: document.documentElement.lang,
        canonical: document.querySelector('link[rel="canonical"]')?.href,
        ogUrl: document.querySelector('meta[property="og:url"]')?.content,
        robots: document.querySelector('meta[name="robots"]')?.content,
        alternates: Object.fromEntries(
          [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((a) => [a.hreflang, a.href]),
        ),
        skipPath: new URL(document.querySelector(".skip-link").href).pathname,
        structuredData: [...document.querySelectorAll('script[type="application/ld+json"]')]
          .map((script) => JSON.parse(script.textContent)),
      }));
      assert.equal(html.language, lang, path);
      assert.equal(html.canonical, siteOrigin + path, path);
      assert.equal(html.ogUrl, html.canonical, path);
      assert.equal(html.robots, staging ? "noindex,nofollow" : "index,follow", path);
      assert.deepEqual(html.alternates, {
        es: siteOrigin + es,
        en: siteOrigin + en,
        "x-default": siteOrigin + es,
      }, path);
      assert.equal(html.skipPath, path);
      if (es === "/") {
        const types = html.structuredData.flatMap((item) => (item["@graph"] ?? []).map((node) => node["@type"]));
        for (const type of ["Organization", "WebSite", "CreativeWorkSeries"]) {
          assert.ok(types.includes(type), `${path}: missing ${type}`);
        }
      }
    }
  }
});

test("sitemaps list the ten canonical pages and unknown paths return 404", async (t) => {
  const { context, page } = await openPage(t);
  const read = async (path, status = 200) => {
    const response = await context.request.get(path, { maxRedirects: 0 });
    assert.equal(response.status(), status, path);
    return response.text();
  };
  const parseSitemap = (xml) => page.evaluate((source) => {
    const document = new DOMParser().parseFromString(source, "application/xml");
    return {
      type: document.documentElement.localName,
      locations: [...document.getElementsByTagNameNS("*", "loc")].map((node) => node.textContent),
    };
  }, xml);

  const index = await read("/sitemap.xml");
  assert.equal(index, await read("/sitemap-index.xml"));
  const { type, locations } = await parseSitemap(index);
  assert.equal(type, "sitemapindex");
  assert.ok(locations.length);
  const canonicals = [];
  for (const child of locations) {
    assert.equal(new URL(child).origin, siteOrigin);
    const sitemap = await parseSitemap(await read(new URL(child).pathname));
    assert.equal(sitemap.type, "urlset");
    canonicals.push(...sitemap.locations);
  }
  assert.deepEqual(canonicals.sort(), routePairs.flat().map((path) => siteOrigin + path).sort());

  const robots = await read("/robots.txt");
  assert.ok(robots.includes(staging ? "Disallow: /\n" : "Allow: /\n"));
  assert.ok(robots.includes(`Sitemap: ${siteOrigin}/sitemap.xml`));
  for (const path of ["/missing-page/", "/en/missing-page/", "/assets/img/missing.webp", "/assets/js/missing.js"]) {
    const html = await read(path, 404);
    assert.ok(html.includes("Page not found"), path);
    assert.ok(html.includes('content="noindex,follow"'), path);
  }
  for (const path of ["/styles.css", "/assets/demo/demo.pdf", "/assets/demo/demo_eng.pdf"]) {
    await read(path);
  }
});

test("keyboard skip preserves the route, query and main focus", async (t) => {
  const { page } = await openPage(t);
  for (const path of ["/faq/", "/en/faq/?track=1&source=smoke"]) {
    await page.goto(path);
    await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(() => document.activeElement.className), "skip-link");
    await page.keyboard.press("Enter");
    await page.waitForURL(`**${path}#main`);
    assert.equal(await page.evaluate(() => document.activeElement.id), "main");
  }
});

test("both homepages distinguish Alexa availability and retain localized book links", async (t) => {
  const { page } = await openPage(t);
  await page.goto("/");
  const hero = page.locator("header.hero-luny");
  const activation = hero.getByRole("link", {
    name: "Abrir gratis en Alexa la skill Cuentos Luna (se abre en una nueva pestaña)",
    exact: true,
  });
  assert.equal((await activation.textContent()).trim(), "Abrir gratis en Alexa");
  assert.equal(
    await activation.getAttribute("href"),
    "https://alexa-skills.amazon.com/apis/custom/skills/amzn1.ask.skill.bb928d37-e806-4c26-be97-c247491e9a26/launch",
  );
  assert.equal(await activation.getAttribute("target"), "_blank");
  assert.equal(await activation.getAttribute("rel"), "noopener noreferrer");
  assert.equal(await activation.getAttribute("data-meta-event"), null);
  const dialogue = hero.locator(".hero-dialogue");
  assert.equal(await dialogue.getByText("Solo di...", { exact: true }).count(), 1);
  assert.equal(await dialogue.getByText("Alexa, abre cuentos luna", { exact: true }).count(), 1);
  assert.equal(await hero.getByText(/Solo di:/).count(), 0);
  assert.equal(await hero.locator("[data-hero-actions] a").count(), 2);
  const spanishLogo = hero.getByRole("img", { name: "Cuentos Luna", exact: true });
  assert.match(await spanishLogo.getAttribute("src"), /cuentos-luna-hero\.svg$/);
  assert.equal(await spanishLogo.getAttribute("srcset"), null);
  assert.equal(await spanishLogo.getAttribute("loading"), "eager");
  const mascot = hero.locator(".hero-mascota");
  assert.match(await mascot.getAttribute("src"), /mascota-hero-es-\d+\.webp$/);
  assert.equal(await mascot.getAttribute("loading"), "eager");
  assert.equal(await mascot.getAttribute("fetchpriority"), "high");
  assert.equal(await page.locator("#como .how-pill__desc").first().textContent(),
    "Solo di «Alexa, abre cuentos luna» en tu dispositivo y Luny te dará la bienvenida.");

  const checkout = page.locator('#a-dormir-3-cuentos #comprar a[data-meta-event="InitiateCheckout"]');
  assert.equal(new URL(await checkout.getAttribute("href")).hostname, "pay.hotmart.com");
  const demo = page.locator('#a-dormir-3-cuentos a[data-meta-event="ViewDemo"]');
  assert.equal(await demo.getAttribute("href"), "assets/demo/demo.pdf");

  await page.locator("#cookieReject").click();
  await hero.getByRole("link", { name: "Cómo funciona", exact: true }).click();
  await page.waitForURL("**/#como");

  await page.goto("/en/");
  const englishLogo = hero.getByRole("img", { name: "Luna Stories", exact: true });
  assert.equal(await englishLogo.getAttribute("src"), "assets/img/luna-stories-hero.svg");
  assert.equal(await englishLogo.evaluate((image) => image.complete && image.naturalWidth > 0), true);
  assert.equal(await hero.locator(".hero-dialogue__lead").innerText(), "Coming to Alexa...");
  assert.equal(await hero.locator(".hero-dialogue__command").innerText(), "Luna Stories");
  assert.match(await page.locator("#como .how-pill__desc").first().innerText(), /Cuentos Luna in Spanish.*Alexa, abre cuentos luna/);
  for (const description of await hero.locator(".hero-subtitle > span").allTextContents()) {
    assert.match(description, /Luna Stories is coming/);
    assert.match(description, /Cuentos Luna free in Spanish/);
  }
  const availability = hero.locator("[data-hero-actions] .hero-availability");
  assert.equal((await availability.textContent()).replace(/\s+/g, " ").trim(), "Luna Stories. Coming soon in English");
  assert.equal(await availability.evaluate((element) => element.tagName), "SPAN");
  assert.equal(await availability.getAttribute("tabindex"), null);
  assert.equal(await availability.getAttribute("href"), null);
  assert.equal(await hero.getByRole("link", { name: "How it works" }).getAttribute("href"), "en/#como");
  assert.equal(await checkout.getAttribute("href"), "https://pay.hotmart.com/K104828315K");
  assert.equal(await demo.getAttribute("href"), "assets/demo/demo_eng.pdf");
});

test("English home and FAQ describe Luna Stories as upcoming in content, SEO and structured data", async (t) => {
  const { page } = await openPage(t);
  for (const path of ["/en/", "/en/faq/"]) {
    await page.goto(path);
    assert.match(await page.title(), /Luna Stories.*Luny Tales/);
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
      assert.match(await page.locator(selector).getAttribute("content"), /upcoming.*Cuentos Luna.*Spanish/);
    }
    const structuredData = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("\n");
    assert.match(structuredData, /Luna Stories/);
    assert.match(structuredData, /Cuentos Luna/);
    assert.doesNotMatch(structuredData, /Alexa, open Luny Tales/);
  }
  await page.locator("summary", { hasText: "Can I use Luna Stories on Alexa?" }).click();
  assert.equal(await page.getByText(/Luna Stories is the upcoming English-language skill/).isVisible(), true);
});

test("Spanish hero offers an independent pause control for ambient motion", async (t) => {
  const { page } = await openPage(t);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  const sky = page.locator('[data-hero-ambient][aria-hidden="true"]');
  const toggle = page.locator("[data-hero-ambient-toggle]");
  assert.equal(await sky.count(), 1);
  await toggle.waitFor({ state: "visible" });
  assert.equal(await toggle.innerText(), "Pausar animación");
  for (const [kind, count] of [["star", 7], ["dust", 24], ["haze", 5], ["shooting", 1]]) {
    assert.equal(await sky.locator(`[data-ambient-kind="${kind}"]:visible`).count(), count, kind);
  }
  await page.waitForFunction(() => {
    const brightSides = new Set([...document.querySelectorAll('[data-ambient-kind="star"]')]
      .filter((star) => Number(getComputedStyle(star).opacity) >= 0.7)
      .map((star) => parseFloat(star.style.getPropertyValue("--sky-x")) < 50 ? "left" : "right"));
    return brightSides.size === 2;
  }, null, { timeout: 3000 });

  await page.locator("[data-hero-actions] a").last().focus();
  await page.keyboard.press("Tab");
  assert.equal(await toggle.evaluate((button) => button === document.activeElement), true);
  await page.keyboard.press("Enter");
  assert.equal(await toggle.innerText(), "Reanudar animación");
  await toggle.press("Enter");
  assert.equal(await toggle.innerText(), "Pausar animación");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await toggle.waitFor({ state: "hidden" });
  assert.equal(await sky.count(), 1);

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en/");
  await toggle.waitFor({ state: "visible" });
  assert.equal(await sky.count(), 1);
  assert.equal(await toggle.innerText(), "Pause animation");
  await toggle.press("Enter");
  assert.equal(await toggle.innerText(), "Resume animation");
});

test("compact Spanish hero keeps its scene, copy and actions in reading order", async (t) => {
  const { page } = await openPage(t);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const hero = page.locator(".hero-luny--home");
  const shortCopy = "Historias originales y música relajante para dormir. Disfruta de Cuentos Luna gratis en Amazon Alexa.";

  for (const width of [390, 706, 783]) {
    await page.setViewportSize({ width, height: 844 });
    const order = await hero.evaluate((node) => {
      const parts = [".hero-logo", ".hero-dialogue-scene", ".hero-title", ".hero-subtitle", "[data-hero-actions]"];
      const items = parts.map((part) => node.querySelector(part));
      const readingOrder = items.every((item, index) => !index || Boolean(items[index - 1].compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING));
      const visualOrder = items.every((item, index) => !index || items[index - 1].getBoundingClientRect().top < item.getBoundingClientRect().top);
      return { readingOrder, visualOrder };
    });
    assert.deepEqual(order, { readingOrder: true, visualOrder: true });
    assert.equal(await hero.locator("h1").count(), 1);
    assert.equal(await hero.locator(".hero-subtitle").innerText(), shortCopy);
  }

  await page.setViewportSize({ width: 965, height: 863 });
  assert.match(await hero.locator(".hero-subtitle").innerText(), /Historias originales y melodías relajantes/);
  const sideBySide = await hero.evaluate((node) => {
    const scene = node.querySelector(".hero-dialogue-scene").getBoundingClientRect();
    const heading = node.querySelector(".hero-title").getBoundingClientRect();
    return scene.left >= heading.right && scene.top < heading.bottom;
  });
  assert.equal(sideBySide, true);
});

test("homepage hero fills the viewport below the navigation in both languages", async (t) => {
  const { page } = await openPage(t);
  const hero = page.locator("header.hero-luny--home");

  for (const path of ["/", "/en/"]) {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(path);

    for (const size of [
      { width: 1440, height: 1000 },
      { width: 1024, height: 1366 },
      { width: 768, height: 1366 },
    ]) {
      await page.setViewportSize(size);
      assert.ok(await hero.evaluate((element) => element.getBoundingClientRect().bottom >= innerHeight - 1),
        `${path} leaves part of the next section visible at ${size.width} × ${size.height}`);
    }

    const navbar = page.locator(".navbar-luny");
    const readNavbarHeight = async () => (await navbar.boundingBox()).height;
    const waitForMeasuredHeight = (height) => page.waitForFunction((expected) => {
      const homeHero = document.querySelector(".hero-luny--home");
      const measured = parseFloat(homeHero.style.getPropertyValue("--hero-nav-height"));
      return Math.abs(measured - expected) < 1;
    }, height);

    const before = await readNavbarHeight();
    const toggler = page.locator(".navbar-toggler");
    const reject = page.locator("#cookieReject");
    if (await reject.isVisible()) await reject.click();
    await toggler.press("Enter");
    await page.locator("#nav.show").waitFor();
    const open = await readNavbarHeight();
    assert.ok(open > before);
    await waitForMeasuredHeight(open);
    await page.keyboard.press("Escape");
    await page.locator("#nav").waitFor({ state: "hidden" });
    await waitForMeasuredHeight(before);
  }
});

async function clickTrackedLink(page, eventName) {
  const link = page.locator(`[data-meta-event="${eventName}"]`).first();
  await link.evaluate((element) => {
    element.addEventListener("click", (event) => event.preventDefault(), { once: true });
  });
  await link.click();
}

async function metaEvents(page) {
  return page.evaluate(() => window.mockMetaCalls
    .filter(([action]) => action === "track" || action === "trackCustom")
    .map(([, name]) => name));
}

async function acceptAndWaitForTags(page) {
  await page.locator("#cookieAccept").click();
  await page.waitForFunction(() =>
    window.mockMetaCalls?.some(([, name]) => name === "PageView")
    && window.dataLayer?.some(([action]) => action === "config"),
  );
}

test("ordinary visits require consent for page views and keep commerce tracking gated", async (t) => {
  const { page, analyticsRequests } = await openPage(t);
  await page.goto("/");
  await page.locator("#cookieBanner").waitFor();
  assert.deepEqual(analyticsRequests, []);
  await page.locator("#cookieReject").click();
  assert.deepEqual(analyticsRequests, []);
  await page.locator("#cookiePrefs").click();
  await acceptAndWaitForTags(page);
  await clickTrackedLink(page, "InitiateCheckout");
  await clickTrackedLink(page, "ViewDemo");
  assert.deepEqual(await metaEvents(page), ["PageView"]);
  assert.deepEqual(analyticsRequests.sort(), ["connect.facebook.net", "www.googletagmanager.com"]);
});

for (const [lang, path] of [["ES", "/"], ["EN", "/en/"]]) {
  test(`${lang} demo and checkout record once, then stop on withdrawal and resume only after acceptance`, async (t) => {
    const { page } = await openPage(t);
    await page.goto(`${path}?track=1`);
    await page.locator("#cookieBanner").waitFor();
    await acceptAndWaitForTags(page);
    const demo = await page.locator('[data-meta-event="ViewDemo"]').getAttribute("href");
    assert.equal(demo, lang === "ES" ? "assets/demo/demo.pdf" : "assets/demo/demo_eng.pdf");

    await page.waitForFunction(() => performance.getEntriesByType("resource").some(({ name }) => name.includes("/tracking.js?")));
    await clickTrackedLink(page, "InitiateCheckout");
    await clickTrackedLink(page, "ViewDemo");
    assert.deepEqual(await metaEvents(page), ["PageView", "InitiateCheckout", "ViewDemo"]);
    await page.locator("#cookiePrefs").click();
    await page.locator("#cookieReject").click();
    await clickTrackedLink(page, "InitiateCheckout");
    await clickTrackedLink(page, "ViewDemo");
    assert.deepEqual(await metaEvents(page), ["PageView", "InitiateCheckout", "ViewDemo"]);
    assert.ok(await page.evaluate(() => window.mockMetaCalls.some(([action, name]) => action === "consent" && name === "revoke")));
    assert.equal(await page.evaluate(() => window[`ga-disable-${window.__LUNY_CONFIG.analytics.gaMeasurementId}`]), true);

    await page.locator("#cookiePrefs").click();
    await acceptAndWaitForTags(page);
    await clickTrackedLink(page, "ViewDemo");
    assert.deepEqual(await metaEvents(page), ["PageView", "InitiateCheckout", "ViewDemo", "ViewDemo"]);
    assert.equal(await page.evaluate(() => window.dataLayer.filter(([action]) => action === "config").length), 1);
  });
}

test("revocation discards pending clicks and prevents late SDK initialization until reaccepted", async (t) => {
  let releaseAnalytics;
  const holdAnalytics = new Promise((resolve) => { releaseAnalytics = resolve; });
  const { page } = await openPage(t, holdAnalytics);
  try {
    await page.goto("/en/?track=1");
    await page.locator("#cookieAccept").click();
    await page.evaluate(() => window.__lunyTrackCommerceEvent("track", "InitiateCheckout"));
    await page.locator("#cookiePrefs").click();
    await page.locator("#cookieReject").click();
    await page.evaluate(() => window.__lunyTrackCommerceEvent("trackCustom", "ViewDemo"));
    releaseAnalytics();

    await page.waitForFunction(() =>
      window.mockMetaCalls?.some(([action, name]) => action === "consent" && name === "revoke")
      && window.dataLayer?.some(([action, , state]) => action === "consent" && state.analytics_storage === "denied"),
    );
    assert.deepEqual(await metaEvents(page), []);
    assert.equal(await page.evaluate(() => window.fbq.queue.length), 0);
    assert.equal(await page.evaluate(() => window.dataLayer.some(([action]) => action === "config")), false);

    await page.locator("#cookiePrefs").click();
    await acceptAndWaitForTags(page);
    assert.deepEqual(await metaEvents(page), ["PageView"]);
  } finally {
    releaseAnalytics();
  }
});

test("withdrawing in another tab stops events in the open page", async (t) => {
  const { context, page } = await openPage(t);
  await page.goto("/?track=1");
  await acceptAndWaitForTags(page);
  const otherPage = await context.newPage();
  await otherPage.goto("/en/");
  await otherPage.locator("#cookiePrefs").click();
  await otherPage.locator("#cookieReject").click();
  await page.waitForFunction(() => window.mockMetaCalls.some(([action, name]) => action === "consent" && name === "revoke"));
  await clickTrackedLink(page, "ViewDemo");
  assert.deepEqual(await metaEvents(page), ["PageView"]);
});
