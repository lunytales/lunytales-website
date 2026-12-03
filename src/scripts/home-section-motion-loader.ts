export function loadHomeSectionMotion(): void {
  const sections = document.querySelectorAll("[data-motion-section]");
  if (!sections.length || !("IntersectionObserver" in window)) return;

  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const observer = new IntersectionObserver((entries) => {
    if (!motion.matches || !entries.some((entry) => entry.isIntersecting)) return;

    stop();
    void import("./home-section-motion").then(async ({ mountHomeSectionMotion }) => {
      // Give native anchor and scroll restoration a frame before inspecting what is visible.
      await new Promise(requestAnimationFrame);
      mountHomeSectionMotion();
    }).catch(() => {
      // Keep the complete static page if the enhancement cannot load.
    });
  }, { rootMargin: "0px 0px 65% 0px" });

  const stop = () => {
    observer.disconnect();
    listeners.abort();
  };
  const observe = () => {
    observer.disconnect();
    if (document.readyState === "complete" && motion.matches) {
      sections.forEach((section) => observer.observe(section));
    }
  };

  // The hero's critical resources and first paint take priority.
  window.addEventListener("load", observe, { ...options, once: true });
  window.addEventListener("pagehide", stop, { ...options, once: true });
  motion.addEventListener("change", observe, options);
  observe();
}
