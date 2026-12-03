import gsap from "gsap";

const densities = [
  { tier: "base", query: null, delay: 0 },
  { tier: "tablet", query: "(min-width: 48rem) and (min-height: 30rem)", delay: 0.85 },
  { tier: "desktop", query: "(min-width: 62rem) and (orientation: landscape) and (hover: hover) and (pointer: fine)", delay: 1.4 },
] as const;

export function createHeroAtmosphere(sky: HTMLElement) {
  const tracks: { timeline: gsap.core.Timeline; media: MediaQueryList | null }[] = [];
  const listeners = new AbortController();
  let playing = false;
  const synchronize = () => {
    for (const { timeline, media } of tracks) {
      timeline.paused(!playing || media?.matches === false);
    }
  };

  const scope = gsap.context(() => {
    for (const { tier, query, delay } of densities) {
      const timeline = gsap.timeline({ paused: true });
      const select = (kind: string) => sky.querySelectorAll<HTMLElement>(
        `[data-ambient-tier="${tier}"][data-ambient-kind="${kind}"]`,
      );
      const media = query ? matchMedia(query) : null;
      media?.addEventListener("change", synchronize, { signal: listeners.signal });
      tracks.push({ timeline, media });

      select("star").forEach((star, index) => {
        const rise = 0.87 + index * 0.12;
        const fall = 1.28 + index * 0.09;
        const period = 6.3 + index * 0.89 + delay * 0.8;
        const shimmer = gsap.timeline({ repeat: -1, repeatDelay: period - rise - fall });
        shimmer
          .to(star, {
            opacity: 0.85 - index * 0.04,
            scale: 1.2 - index * 0.017,
            duration: rise,
            ease: "sine.inOut",
          })
          .to(star, { opacity: 0.25, scale: 1, duration: fall, ease: "sine.inOut" });
        timeline.add(shimmer, 0.18 + delay + index * 0.81);
      });

      select("dust").forEach((particle, index) => {
        const variation = (index * 5) % 9;
        const duration = 8.35 + variation * 0.58 + delay;
        const rightmostStart = Math.max(
          parseFloat(particle.style.getPropertyValue("--sky-x")),
          parseFloat(particle.style.getPropertyValue("--sky-stacked-x")),
        );
        const travel = Math.min(8.1 + variation * 0.53, 99 - rightmostStart);
        const drift = gsap.timeline({ repeat: -1, repeatDelay: 0.58 + (index % 4) * 0.36 });
        drift
          .fromTo(particle, { x: 0, y: 0 }, {
            x: `${travel}vw`,
            y: `-${travel * (0.55 + (variation % 3) * 0.04)}vw`,
            duration,
            ease: "none",
          }, 0)
          .fromTo(particle, { opacity: 0 }, {
            opacity: 0.61 + ((index * 3) % 7) * 0.045,
            duration: 0.92 + (index % 4) * 0.28,
            ease: "sine.inOut",
          }, 0)
          .to(particle, { opacity: 0, duration: 2.4, ease: "sine.inOut" }, duration - 2.4);
        timeline.add(drift, 0.13 + delay * 0.54 + (index % 5) * 0.62 + Math.floor(index / 5) * 0.39);
      });

      select("haze").forEach((orb, index) => {
        const start = 0.24 + delay + index * 0.82;
        const glow = gsap.timeline({ repeat: -1 });
        glow
          .to(orb, {
            opacity: 0.32 - index * 0.03 - delay * 0.022,
            duration: 2.25 + index * 0.8 + delay * 0.2,
            ease: "sine.inOut",
          })
          .to(orb, { opacity: 0.12, duration: 4.5 + delay, ease: "sine.inOut" })
          .to(orb, { opacity: 0.19, duration: 2.2 + index * 0.45, ease: "sine.inOut" });
        timeline.add(glow, start)
          .to(orb, {
            x: index % 2 === 0 ? "-3.8vw" : "3.1vw",
            y: index % 2 === 0 ? "-1.4vw" : "1.7vw",
            duration: 10.8 + delay + index * 3.4,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          }, start);
      });

      const meteor = select("shooting")[0];
      if (meteor) {
        const passes = gsap.timeline({ repeat: -1 });
        for (const [start, distance, level] of [[29, 7.8, 0.76], [66, 7.15, 0.64], [107, 8.15, 0.7]]) {
          passes
            .fromTo(meteor, { x: 0, y: 0 }, {
              x: `${distance}vw`, y: "4.1vh", duration: 1.06, ease: "none", immediateRender: false,
            }, start)
            .fromTo(meteor, { opacity: 0 }, {
              opacity: level, duration: 0.24, ease: "sine.out", immediateRender: false,
            }, start)
            .to(meteor, { opacity: 0, duration: 0.58, ease: "sine.inOut" }, start + 0.48);
        }
        timeline.add(passes, 0);
      }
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
