import gsap from "gsap";

const densities = [
  { tier: "base", query: null },
  { tier: "tablet", query: "(min-width: 48rem) and (min-height: 30rem)" },
  { tier: "desktop", query: "(min-width: 62rem) and (orientation: landscape) and (hover: hover) and (pointer: fine)" },
] as const;

// Start every density at the same clock origin, with the ambient loops already in phase.
const phaseOrigin = 14;
const ease = "sine.inOut";

function referenceTranslation(node: HTMLElement, x: number, y: number) {
  const diameter = Number(node.style.getPropertyValue("--sky-size"));
  // The bounding boxes are square, so both axes follow the same responsive reference unit.
  return { xPercent: x * 100 / diameter, yPercent: y * 100 / diameter };
}

export function createHeroAtmosphere(sky: HTMLElement) {
  const select = (kind: string) => sky.querySelectorAll<HTMLElement>(`[data-ambient-kind="${kind}"]`);
  const stars = select("star");
  const dust = select("dust");
  const haze = select("haze");
  const meteor = select("shooting")[0];
  const tracks: { timeline: gsap.core.Timeline; media: MediaQueryList | null }[] = [];
  const listeners = new AbortController();
  let playing = false;
  const synchronize = () => {
    for (const { timeline, media } of tracks) {
      timeline.paused(!playing || media?.matches === false);
    }
  };

  const scope = gsap.context(() => {
    for (const { tier, query } of densities) {
      const timeline = gsap.timeline({ paused: true });
      const media = query ? matchMedia(query) : null;
      media?.addEventListener("change", synchronize, { signal: listeners.signal });
      tracks.push({ timeline, media });

      stars.forEach((star, index) => {
        if (star.dataset.ambientTier !== tier) return;
        const cycle = 6 + index * 0.65;
        const shimmer = gsap.timeline({ repeat: -1, defaults: { ease } });
        shimmer
          .fromTo(star, { opacity: 0.25, scale: 0.8 }, {
            opacity: 0.86, scale: 1.14, duration: cycle * 0.13, immediateRender: false,
          }, cycle * 0.24)
          .to(star, { opacity: 0.34, scale: 0.94, duration: cycle * 0.18 })
          .to(star, { opacity: 0.25, scale: 0.8, duration: cycle * 0.45 });
        timeline.add(shimmer, phaseOrigin - index * 1.9);
      });

      dust.forEach((particle, index) => {
        if (particle.dataset.ambientTier !== tier) return;
        const duration = 8 + ((index * 7) % 17) * 7 / 16;
        const phase = (index * 2.37) % phaseOrigin;
        timeline.fromTo(particle, { ...referenceTranslation(particle, -4, 4), opacity: 0.17 }, {
          ...referenceTranslation(particle, 9, -9),
          opacity: 0.55 - (index % 5) * 0.023,
          duration,
          ease,
          yoyo: true,
          repeat: -1,
          immediateRender: false,
        }, phaseOrigin - phase);
      });

      haze.forEach((orb, index) => {
        if (orb.dataset.ambientTier !== tier) return;
        timeline.fromTo(orb, { xPercent: 0, yPercent: 0, opacity: 0.12 }, {
          ...referenceTranslation(orb, 8, -12),
          opacity: 0.32,
          duration: 13,
          ease,
          yoyo: true,
          repeat: -1,
          immediateRender: false,
        }, phaseOrigin - index * 3);
      });

      if (meteor?.dataset.ambientTier === tier) {
        const cycle = 22;
        const passes = gsap.timeline({ repeat: -1, repeatDelay: cycle * 0.53 });
        passes
          .fromTo(meteor, referenceTranslation(meteor, -20, 20), {
            ...referenceTranslation(meteor, 65, -28), duration: cycle * 0.05, ease: "none", immediateRender: false,
          }, cycle * 0.42)
          .fromTo(meteor, { opacity: 0 }, {
            opacity: 0.65, duration: cycle * 0.01, ease: "sine.out", immediateRender: false,
          }, cycle * 0.42)
          .to(meteor, { opacity: 0, duration: cycle * 0.04, ease }, cycle * 0.43);
        timeline.add(passes, phaseOrigin);
      }

      timeline.seek(phaseOrigin);
    }
  }, sky);

  return {
    setPlaying(value: boolean) {
      playing = value;
      synchronize();
    },
    destroy() {
      listeners.abort();
      scope.revert();
      for (const node of sky.querySelectorAll<HTMLElement>("[data-ambient-kind]")) {
        node.style.removeProperty("transform");
        node.style.removeProperty("opacity");
      }
    },
  };
}
