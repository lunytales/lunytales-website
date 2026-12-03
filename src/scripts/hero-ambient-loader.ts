type Atmosphere = ReturnType<typeof import("./hero-ambient").createHeroAtmosphere>;

export function prepareHeroAtmosphere(hero: HTMLElement): void {
  const sky = hero.querySelector<HTMLElement>("[data-hero-ambient]");
  const toggle = hero.querySelector<HTMLButtonElement>("[data-hero-ambient-toggle]");
  const label = toggle?.querySelector<HTMLElement>("[data-hero-ambient-label]");
  if (!sky || !toggle || !label || !("IntersectionObserver" in window)) return;

  const pauseLabel = label.textContent ?? "";
  const resumeLabel = toggle.dataset.resume ?? pauseLabel;
  const reduction = matchMedia("(prefers-reduced-motion: reduce)");
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let atmosphere: Atmosphere | undefined;
  let loading = false;
  let loadFailed = false;
  let inView = false;
  let pageActive = true;
  let paused = false;
  let loaded = document.readyState === "complete";

  const update = () => {
    if (listeners.signal.aborted) return;

    const introFinished = !hero.matches('[data-hero-motion="pending"], [data-hero-motion="running"]');
    if (introFinished) introObserver.disconnect();

    if (reduction.matches && atmosphere) {
      atmosphere.destroy();
      atmosphere = undefined;
    }

    toggle.hidden = !atmosphere;
    const canRun = loaded && introFinished && inView && pageActive && !document.hidden && !reduction.matches;
    if (atmosphere) {
      atmosphere.setPlaying(canRun && !paused);
    } else if (canRun && !loading && !loadFailed) {
      loading = true;
      import("./hero-ambient").then(({ createHeroAtmosphere }) => {
        loading = false;
        if (listeners.signal.aborted || reduction.matches) return;

        atmosphere = createHeroAtmosphere(sky);
        update();
      }).catch(() => { loadFailed = true; });
    }
  };

  const introObserver = new MutationObserver(update);
  introObserver.observe(hero, { attributes: true, attributeFilter: ["data-hero-motion"] });
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting && entry.intersectionRatio >= 0.02;
    update();
  }, { threshold: [0, 0.02] });
  visibilityObserver.observe(hero);

  if (!loaded) window.addEventListener("load", () => {
    loaded = true;
    update();
  }, { ...options, once: true });
  reduction.addEventListener("change", update, options);
  document.addEventListener("visibilitychange", update, options);
  toggle.addEventListener("click", () => {
    paused = !paused;
    label.textContent = paused ? resumeLabel : pauseLabel;
    toggle.toggleAttribute("data-paused", paused);
    update();
  }, options);

  window.addEventListener("pagehide", (event) => {
    if (event.persisted) {
      pageActive = false;
      update();
      return;
    }

    listeners.abort();
    introObserver.disconnect();
    visibilityObserver.disconnect();
    atmosphere?.destroy();
  }, options);
  window.addEventListener("pageshow", () => {
    pageActive = true;
    update();
  }, options);
}
