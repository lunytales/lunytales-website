import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Timeline = gsap.core.Timeline;
type Section = "discovery" | "stories" | "steps";
type Cue = {
  section: HTMLElement;
  trigger: HTMLElement;
  finish: () => void;
  reveal: () => void;
};

const easeOut = "power3.out";
const fullCover = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";
const part = (root: HTMLElement, name: string) =>
  root.querySelector<HTMLElement>(`[data-motion="${name}"]`);
const parts = (root: HTMLElement, name: string) =>
  Array.from(root.querySelectorAll<HTMLElement>(`[data-motion="${name}"]`));

function rise(timeline: Timeline, targets: HTMLElement[], y: number, duration: number, at: number): void {
  if (!targets.length) return;

  timeline.fromTo(targets, { y, opacity: 0 }, {
    y: 0, opacity: 1, ease: easeOut, duration, stagger: .045,
  }, at);
}

function floatIn(timeline: Timeline, surface: HTMLElement, from: {
  x?: number;
  y: number;
  scale: number;
  rotation?: number;
  duration: number;
  rebound?: boolean;
}, at: number): void {
  // Individual CSS transform properties compose with the existing hover effects.
  const translate = `${from.x ?? 0}px ${from.y}px`;
  const moveTime = from.rebound ? from.duration - .2 : from.duration;
  timeline
    .fromTo(surface, { "--entrance-translate": translate, "--entrance-rotate": `${from.rotation ?? 0}deg` }, {
      "--entrance-translate": "0px 0px", "--entrance-rotate": "0deg", duration: from.duration, ease: easeOut,
    }, at)
    .fromTo(surface, { opacity: 0 }, { opacity: 1, duration: .26, ease: "power2.out" }, at)
    .fromTo(surface, { "--entrance-scale": from.scale }, {
      "--entrance-scale": from.rebound ? 1.024 : 1, duration: moveTime, ease: easeOut,
    }, at);

  if (from.rebound) {
    timeline.to(surface, { "--entrance-scale": 1, duration: .2, ease: "sine.inOut" }, at + moveTime);
  }
}

function animateCard(timeline: Timeline, kind: Section, item: HTMLElement, index: number, wide: boolean, at: number): void {
  const surface = part(item, "surface");
  if (!surface) return;

  const direction = index % 2 === 0 ? -1 : 1;
  const text = parts(item, "detail");
  const art = part(item, "art");

  if (kind === "discovery") {
    floatIn(timeline, surface, {
      y: wide ? 56 : 44, scale: .88, rotation: direction * (wide ? 5 : 3.5), duration: .8, rebound: true,
    }, at);
    // These cards have text only, so the supporting note follows the card's entrance.
    rise(timeline, text, 13, .36, at + .19);
    return;
  }

  if (kind === "stories") {
    const mask = part(item, "mask");
    const slit = direction < 0
      ? "polygon(0% 0%, 12% 0%, 0% 100%, 0% 100%)"
      : "polygon(88% 0%, 100% 0%, 100% 100%, 100% 100%)";

    floatIn(timeline, surface, {
      y: wide ? 70 : 52, scale: .95, rotation: (index - 1) * (wide ? 4.5 : 2.5), duration: .82,
    }, at);

    if (art && mask) {
      timeline
        .fromTo(mask, { clipPath: slit }, { clipPath: fullCover, duration: .79, ease: "power2.inOut" }, at + .08)
        .fromTo(art, { scale: 1.14 }, { scale: 1, duration: .9, ease: easeOut }, at + .08);
    }
    rise(timeline, text, 17, .4, at + .43);
    return;
  }

  const side = index - 1;
  const bounds = surface.getBoundingClientRect();
  const edgeRoom = side < 0 ? bounds.left : document.documentElement.clientWidth - bounds.right;
  const x = wide ? side * Math.min(52, Math.max(0, edgeRoom - 8)) : 0;
  floatIn(timeline, surface, { x, y: x ? 14 : wide ? 38 : 37, scale: .94, duration: .76 }, at);
  rise(timeline, text, 12, .39, at + .19);
  if (art) {
    timeline.fromTo(art, { scale: .76, rotation: side * 15 + (side === 0 ? 10 : 0), opacity: 0 }, {
      scale: 1, rotation: 0, opacity: 1, duration: .53, ease: "back.out(1.4)",
    }, at + .16);
  }
}

function sectionAt(hash: string): HTMLElement | null {
  if (!hash) return null;
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)))?.closest("[data-motion-section]") ?? null;
  } catch {
    return null;
  }
}

export function mountHomeSectionMotion(): void {
  const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-motion-section]"));
  const seen = new WeakSet<HTMLElement>();
  const motion = gsap.matchMedia();
  const viewportHeight = () => document.documentElement.clientHeight;

  motion.add({
    allowed: "(prefers-reduced-motion: no-preference)",
    tablet: "(min-width: 768px)",
    desktop: "(min-width: 992px)",
  }, ({ conditions }) => {
    if (!conditions?.allowed) return;

    const cues = new Set<Cue>();
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    const anchored = sectionAt(location.hash);

    const arm = (
      section: HTMLElement,
      trigger: HTMLElement,
      compose: (timeline: Timeline) => void,
      members = [trigger],
    ): void => {
      const markSeen = () => members.forEach((member) => seen.add(member));
      // A cue is eligible only while its layout box is still below the viewport.
      if (members.some((member) => seen.has(member)) || section === anchored || trigger.getBoundingClientRect().top <= viewportHeight()) {
        markSeen();
        return;
      }

      // Own the inline styles for this cue so settling it leaves other cues armed.
      const context = gsap.context(() => {});
      let scroll: ScrollTrigger | undefined;
      let timeline: Timeline;
      const cue: Cue = {
        section,
        trigger,
        finish: () => {
          if (!cues.delete(cue)) return;
          scroll?.kill();
          context.revert();
        },
        reveal: () => {
          markSeen();
          cue.finish();
        },
      };
      cues.add(cue);

      try {
        context.add(() => {
          timeline = gsap.timeline({ paused: true, onComplete: cue.finish });
          compose(timeline);
        });
        scroll = ScrollTrigger.create({
          trigger,
          start: "top bottom+=36",
          end: "bottom top",
          once: true,
          onEnter(self) {
            markSeen();
            if (trigger.getBoundingClientRect().top < viewportHeight() * .58 || Math.abs(self.getVelocity()) > 3400) {
              cue.reveal();
            } else {
              timeline.play();
            }
          },
          onEnterBack: cue.reveal,
          onLeave: cue.reveal,
        });
        // The trigger can enter synchronously during creation.
        if (!cues.has(cue)) scroll.kill();
      } catch (error) {
        cue.finish();
        throw error;
      }
    };

    const cleanup = () => {
      listeners.abort();
      cues.forEach((cue) => cue.finish());
    };
    const revealSection = (section: HTMLElement | null) => {
      if (!section) return;
      for (const cue of cues) {
        if (cue.section === section) cue.reveal();
      }
    };
    const revealTarget = (event: Event) => {
      if (!(event.target instanceof Element)) return;
      for (const cue of cues) {
        if (!cue.trigger.contains(event.target)) continue;
        cue.reveal();
      }
    };

    try {
      for (const section of sections) {
        const kind = section.dataset.motionSection as Section;
        const heading = part(section, "heading");
        const items = parts(section, "item");
        const groupSize = conditions.desktop ? items.length : kind === "discovery" && conditions.tablet ? 2 : 1;
        const stagger = kind === "stories" ? .2 : kind === "discovery" ? .14 : .18;

        if (heading?.parentElement) {
          arm(section, heading.parentElement, (timeline) => rise(timeline, [heading], 34, .57, 0));
        }

        for (let start = 0; start < items.length; start += groupSize) {
          const row = items.slice(start, start + groupSize);
          const trigger = row[0];
          arm(section, trigger, (timeline) => {
            row.forEach((item, index) => animateCard(timeline, kind, item, start + index, groupSize > 1, index * stagger));
          }, row);
        }

        const actions = part(section, "actions");
        if (actions) {
          arm(section, actions, (timeline) => {
            parts(actions, "surface").forEach((link, index) => {
              floatIn(timeline, link, { y: 19, scale: .97, duration: .47 }, index * .09);
            });
          });
        }
      }

      document.addEventListener("focusin", revealTarget, options);
      document.addEventListener("pointerdown", revealTarget, options);
      document.addEventListener("click", (event) => {
        if (!(event.target instanceof Element)) return;
        const link = event.target.closest<HTMLAnchorElement>("a[href]");
        if (!link || link.target || event.defaultPrevented) return;
        const url = new URL(link.href);
        if (url.origin === location.origin && url.pathname === location.pathname && url.search === location.search) {
          revealSection(sectionAt(url.hash));
        }
      }, options);
      window.addEventListener("hashchange", () => revealSection(sectionAt(location.hash)), options);
      window.addEventListener("popstate", () => {
        revealSection(sectionAt(location.hash));
        for (const cue of cues) {
          if (cue.trigger.getBoundingClientRect().top <= viewportHeight()) {
            cue.reveal();
          }
        }
      }, options);
    } catch {
      cleanup();
    }

    return cleanup;
  });

  // A restored page stays complete, including when the browser uses its back/forward cache.
  window.addEventListener("pagehide", () => motion.revert(), { once: true });
}
