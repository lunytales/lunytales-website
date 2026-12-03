(() => {
  const CONSENT_KEY = "luny_cookie_consent";
  const banner = document.getElementById("cookieBanner");
  const acceptButton = document.getElementById("cookieAccept");
  const rejectButton = document.getElementById("cookieReject");
  const preferencesButton = document.getElementById("cookiePrefs");

  const { flags, analytics } = window.__LUNY_CONFIG ?? {};
  const commerceTrackingEnabled = flags?.trackingGate === false
    || new URLSearchParams(window.location.search).get("track") === "1";
  const trackingScript = document.currentScript.src.replace(/consent\.js(?=\?|$)/, "tracking.js");
  const gaMeasurementId = analytics?.gaMeasurementId;
  const gaDisableKey = gaMeasurementId && `ga-disable-${gaMeasurementId}`;

  let consentGranted = false;
  let gaReady = false;
  let gaConfigured = false;
  let metaReady = false;
  let metaInitialized = false;
  const pendingMetaEvents = [];

  function loadScriptOnce(src, onLoad, onError) {
    let requested = false;

    return () => {
      if (requested) return;
      requested = true;

      const script = document.createElement("script");
      script.async = true;
      script.src = src;
      if (onLoad) script.addEventListener("load", onLoad, { once: true });
      script.addEventListener("error", () => {
        requested = false;
        script.remove();
        onError?.();
      }, { once: true });
      document.head.appendChild(script);
    };
  }

  function syncGoogleConsent() {
    if (!gaDisableKey) return;
    window[gaDisableKey] = !consentGranted || !gaReady;
    if (!gaReady) return;

    window.gtag("consent", "update", { analytics_storage: consentGranted ? "granted" : "denied" });
    if (consentGranted && !gaConfigured) {
      gaConfigured = true;
      window.gtag("js", new Date());
      window.gtag("config", gaMeasurementId, { send_page_view: true });
    }
  }

  const requestGoogleAnalytics = gaMeasurementId && loadScriptOnce(
    `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`,
    () => {
      gaReady = true;
      syncGoogleConsent();
    },
  );

  function startGoogleAnalytics() {
    if (!requestGoogleAnalytics) return;
    window.dataLayer ??= [];
    window.gtag ??= function () {
      window.dataLayer.push(arguments);
    };
    requestGoogleAnalytics();
  }

  function syncMetaConsent() {
    if (!metaReady) return;

    window.fbq("consent", consentGranted ? "grant" : "revoke");
    if (!consentGranted) return;

    if (!metaInitialized) {
      metaInitialized = true;
      window.fbq("init", "4211106805805636");
      window.fbq("track", "PageView");
    }
    for (const event of pendingMetaEvents.splice(0)) {
      window.fbq(...event);
    }
  }

  const requestMetaPixel = loadScriptOnce("https://connect.facebook.net/en_US/fbevents.js", () => {
    metaReady = true;
    syncMetaConsent();
  }, () => {
    pendingMetaEvents.length = 0;
  });

  function startMetaPixel() {
    if (!window.fbq) {
      const pixel = function () {
        if (pixel.callMethod) pixel.callMethod.apply(pixel, arguments);
        else pixel.queue.push(arguments);
      };
      pixel.push = pixel;
      pixel.loaded = true;
      pixel.version = "2.0";
      pixel.queue = [];
      window.fbq = pixel;
      window._fbq ??= pixel;
    }
    requestMetaPixel();
  }

  const loadCommerceTracking = loadScriptOnce(trackingScript);
  window.__lunyTrackCommerceEvent = (action, name) => {
    if (!consentGranted || !commerceTrackingEnabled) return;
    if (metaReady) window.fbq(action, name);
    else pendingMetaEvents.push([action, name]);
  };

  function setBodyPadding() {
    if (!banner || banner.hidden) return;
    const height = banner.offsetHeight || 96;
    document.documentElement.style.setProperty("--cookie-h", `${height}px`);
    document.body.classList.add("has-cookie-banner");
  }

  function showBanner() {
    if (!banner) return;
    banner.hidden = false;
    setBodyPadding();
  }

  function hideBanner() {
    if (!banner) return;
    banner.hidden = true;
    document.body.classList.remove("has-cookie-banner");
    document.documentElement.style.removeProperty("--cookie-h");
  }

  function readConsent() {
    try {
      return localStorage.getItem(CONSENT_KEY);
    } catch {
      return null;
    }
  }

  function applyConsent(value) {
    consentGranted = value === "accepted";
    if (!consentGranted) pendingMetaEvents.length = 0;

    syncGoogleConsent();
    syncMetaConsent();

    if (consentGranted) {
      startGoogleAnalytics();
      startMetaPixel();
      if (commerceTrackingEnabled) loadCommerceTracking();
    }

    if (consentGranted || value === "rejected") hideBanner();
    else showBanner();
  }

  function setConsent(value) {
    applyConsent(value);
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch {
      // The active page still applies the choice when storage is unavailable.
    }
    acceptButton?.blur();
    rejectButton?.blur();
  }

  acceptButton?.addEventListener("click", () => setConsent("accepted"));
  rejectButton?.addEventListener("click", () => setConsent("rejected"));
  preferencesButton?.addEventListener("click", showBanner);
  window.addEventListener("resize", setBodyPadding, { passive: true });
  window.addEventListener("storage", (event) => {
    if (event.key === CONSENT_KEY || event.key === null) applyConsent(readConsent());
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) applyConsent(readConsent());
  });

  applyConsent(readConsent());
})();
