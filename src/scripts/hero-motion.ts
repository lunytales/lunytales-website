import gsap from "gsap";

function addActionEntrance(timeline: gsap.core.Timeline, actions: HTMLElement) {
  const canHover = matchMedia("(any-hover: hover)").matches;
  const pressed = new Set<number>();
  const interacting = () => pressed.size > 0 || actions.matches(":focus-within, :active")
    || (canHover && actions.matches(":hover"));

  if (actions.hasAttribute("data-hero-actions-interacted") || interacting()) return;

  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const offset = { y: 6, opacity: 0 };
  let held = false;
  const draw = () => {
    actions.style.translate = `0 ${offset.y}px`;
    actions.style.opacity = String(offset.opacity);
  };
  const clear = () => {
    actions.style.removeProperty("translate");
    actions.style.removeProperty("opacity");
    listeners.abort();
  };
  const hold = () => {
    // Keep the hit targets under the pointer or focus until the interaction leaves.
    held = true;
    timeline.killTweensOf(offset);
    actions.style.opacity = "1";
  };
  const release = () => {
    queueMicrotask(() => {
      if (held && !interacting()) clear();
    });
  };
  const endPress = (event: PointerEvent) => {
    if (pressed.delete(event.pointerId)) release();
  };

  if (canHover) actions.addEventListener("pointerenter", hold, options);
  actions.addEventListener("pointerleave", release, options);
  actions.addEventListener("focusin", hold, options);
  actions.addEventListener("focusout", release, options);
  actions.addEventListener("pointerdown", (event) => {
    pressed.add(event.pointerId);
    hold();
  }, options);
  window.addEventListener("pointerup", endPress, options);
  window.addEventListener("pointercancel", endPress, options);
  window.addEventListener("pagehide", clear, options);

  draw();
  timeline.to(offset, { y: 0, opacity: 1, duration: 0.42, ease: "power2.out", onUpdate: draw }, 1.28);

  return () => {
    if (!held || !interacting() || matchMedia("(prefers-reduced-motion: reduce)").matches) clear();
  };
}

export function playHeroIntro(hero: HTMLElement): void {
  if (hero.dataset.heroMotion !== "pending") return;

  const mascot = hero.querySelector<HTMLElement>(".hero-mascota");
  const title = hero.querySelector<HTMLElement>(".hero-logo");
  const heading = hero.querySelector<HTMLElement>(".hero-title");
  const description = hero.querySelector<HTMLElement>(".hero-subtitle");
  const actions = hero.querySelector<HTMLElement>("[data-hero-actions]");
  const dialogue = hero.querySelector<HTMLElement>(".hero-dialogue");
  const lead = hero.querySelector<HTMLElement>(".hero-dialogue__lead");
  const command = hero.querySelector<HTMLElement>(".hero-dialogue__command");

  if (!mascot || !title || !heading || !description || !actions || !dialogue || !lead || !command) {
    delete hero.dataset.heroMotion;
    return;
  }

  const media = gsap.matchMedia(hero);
  const entrance = [title, mascot, heading, description];
  let releaseActions: (() => void) | undefined;
  const reset = () => {
    window.removeEventListener("pagehide", finish);
    for (const target of [...entrance, dialogue, lead, command]) {
      target.style.removeProperty("opacity");
      target.style.removeProperty("transform");
    }
    releaseActions?.();
    delete hero.dataset.heroMotion;
  };
  const finish = () => {
    try {
      media.revert();
    } finally {
      if (hero.dataset.heroMotion) reset();
    }
  };

  const start = () => {
    if (hero.dataset.heroMotion !== "pending") return;

    // Keep the first-paint state until each reveal starts.
    const transforms = entrance.map((target) => getComputedStyle(target).transform);
    gsap.set(entrance, { transform: (index) => transforms[index], opacity: 0 });
    gsap.set(dialogue, { scaleX: 0.9, scaleY: 0.78, opacity: 0 });
    gsap.set([lead, command], { y: 6, opacity: 0 });

    const timeline = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: finish });
    timeline
      .to(title, { x: 0, duration: 0.76, ease: "power4.out" }, 0)
      .to(title, { opacity: 1, duration: 0.34, ease: "power1.out" }, 0)
      .to(mascot, { y: 0, scale: 1, duration: 0.88 }, 0)
      .to(mascot, { opacity: 1, duration: 0.47, ease: "power2.out" }, 0)
      .to(dialogue, { opacity: 1, duration: 0.28, ease: "sine.out" }, 0.07)
      .to(dialogue, { scaleX: 1.035, scaleY: 1.05, duration: 0.4 }, 0.07)
      .to(dialogue, { scaleX: 1, scaleY: 1, duration: 0.25, ease: "sine.inOut" }, 0.47)
      .to(lead, { y: 0, opacity: 1, duration: 0.28 }, 0.27)
      .to(command, { y: 0, opacity: 1, duration: 0.4 }, 0.47)
      .to(heading, { y: 0, duration: 0.68 }, 0.63)
      .to(heading, { opacity: 1, duration: 0.31, ease: "power2.out" }, 0.63)
      .to(description, { y: 0, duration: 0.57 }, 0.96)
      .to(description, { opacity: 1, duration: 0.35, ease: "sine.inOut" }, 0.98);

    releaseActions = addActionEntrance(timeline, actions);
    hero.dataset.heroMotion = "running";
    window.addEventListener("pagehide", finish, { once: true });

    return reset;
  };

  try {
    media.add("(prefers-reduced-motion: no-preference)", start);
    if (!hero.matches('[data-hero-motion="running"]')) finish();
  } catch {
    finish();
  }
}
