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
        const shimmer = gsap.timeline({ repeat: -1, repeatDelay: 2.1 + index * 0.9 + delay });
        shimmer
          .to(star, {
            opacity: 0.89 - index * 0.041,
            scale: 1.12 - index * 0.013,
            duration: 1 + index * 0.08,
            ease: "sine.inOut",
          })
          .to(star, { opacity: 0.23, scale: 1, duration: 1.28 + index * 0.05, ease: "sine.inOut" });
        timeline.add(shimmer, 0.6 + delay + index * 1.07);
      });

      select("dust").forEach((particle, index) => {
        const duration = 8.9 + index * 1.26 + delay;
        const drift = gsap.timeline({ repeat: -1, repeatDelay: 0.85 + index * 0.36 });
        drift
          .fromTo(particle, { x: 0, y: 0 }, {
            x: `${5.8 + index * 0.44}vw`, y: `-${3.4 + index * 0.3}vh`, duration, ease: "none",
          }, 0)
          .fromTo(particle, { opacity: 0 }, {
            opacity: 0.71 + index * 0.035, duration: 1.3 + index * 0.2, ease: "sine.inOut",
          }, 0)
          .to(particle, { opacity: 0, duration: 2.6, ease: "sine.inOut" }, duration - 2.6);
        timeline.add(drift, 0.4 + delay + index * 1.1);
      });

      select("haze").forEach((orb, index) => {
        const start = 0.65 + delay + index * 2.2;
        timeline
          .to(orb, {
            x: index % 2 === 0 ? "-2.6vw" : "1.9vw",
            y: `${1.9 + index * 0.65}vh`,
            duration: 14.4 + delay + index * 3.2,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          }, start)
          .to(orb, {
            opacity: 0.54 - index * 0.07,
            duration: 4.1 + index * 0.8,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            repeatDelay: 0.75 + index * 0.4,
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
