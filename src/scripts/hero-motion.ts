import gsap from "gsap";

export function playHeroIntro(hero: HTMLElement): void {
  if (hero.dataset.heroMotion !== "pending") return;

  const mascot = hero.querySelector<HTMLElement>(".hero-mascota");
  const title = hero.querySelector<HTMLElement>(".hero-logo");
  const dialogue = hero.querySelector<HTMLElement>(".hero-dialogue");
  const lead = hero.querySelector<HTMLElement>(".hero-dialogue__lead");
  const command = hero.querySelector<HTMLElement>(".hero-dialogue__command");
  const sparks = hero.querySelectorAll<SVGElement>(".hero-spark");

  if (!mascot || !title || !dialogue || !lead || !command) {
    delete hero.dataset.heroMotion;
    return;
  }

  const media = gsap.matchMedia(hero);
  const reset = () => {
    window.removeEventListener("pagehide", finish);
    for (const target of [mascot, title, dialogue, lead, command, ...sparks]) {
      target.style.removeProperty("opacity");
      target.style.removeProperty("transform");
    }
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

    gsap.set(mascot, { y: 14, opacity: 0.88 });
    gsap.set(title, { y: 5, opacity: 0.92 });
    gsap.set(dialogue, { scale: 0.9, opacity: 0 });
    gsap.set([lead, command], { y: 4, opacity: 0 });
    hero.dataset.heroMotion = "running";
    window.addEventListener("pagehide", finish, { once: true });

    const timeline = gsap.timeline({ defaults: { ease: "power2.out" }, onComplete: finish });
    timeline
      .to(mascot, { y: 0, opacity: 1, duration: 0.85, ease: "power3.out" }, 0)
      .to(title, { y: 0, opacity: 1, duration: 0.6 }, 0)
      .to(dialogue, { scale: 1.04, opacity: 1, duration: 0.38 }, 0.64)
      .to(dialogue, { scale: 1, duration: 0.22, ease: "sine.inOut" }, 1.02)
      .to(lead, { y: 0, opacity: 1, duration: 0.3 }, 0.95)
      .to(command, { y: 0, opacity: 1, duration: 0.38 }, 1.12);

    sparks.forEach((spark, index) => {
      const start = 0.46 + index * 0.28;
      timeline
        .to(spark, { opacity: 0.85 - index * 0.08, scale: 1.12 + index * 0.08, duration: 0.2 }, start)
        .to(spark, { opacity: 0.26, scale: 1, duration: 0.43, ease: "sine.out" }, start + 0.2);
    });

    return reset;
  };

  try {
    media.add("(prefers-reduced-motion: no-preference)", start);
    if (!hero.matches('[data-hero-motion="running"]')) finish();
  } catch {
    finish();
  }
}
