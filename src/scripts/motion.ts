import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import type { Background } from "./background";

gsap.registerPlugin(ScrollTrigger, SplitText);

export interface MotionOptions {
  reduce: boolean;
  finePointer: boolean;
  background: Background | null;
}

export type Teardown = () => void;

function trackNav(signal: AbortSignal): (y: number) => void {
  const nav = document.getElementById("nav");
  let on = false;
  const update = (y: number) => {
    const next = y > 40;
    if (next !== on) {
      on = next;
      nav?.classList.toggle("scrolled", on);
    }
  };
  update(scrollY);
  addEventListener("scroll", () => update(scrollY), { passive: true, signal });
  return update;
}

function observeVisuals(): Teardown {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) entry.target.classList.toggle("run", entry.isIntersecting);
    },
    { rootMargin: "60px" },
  );
  for (const visual of document.querySelectorAll(".visual")) io.observe(visual);
  return () => io.disconnect();
}

function bindAnchors(lenis: Lenis, signal: AbortSignal) {
  for (const link of document.querySelectorAll<HTMLAnchorElement>("a[href*='#']")) {
    link.addEventListener(
      "click",
      (event) => {
        const url = new URL(link.href);
        if (url.origin !== location.origin || url.pathname !== location.pathname || url.hash.length < 2) return;
        const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (!target) return;
        event.preventDefault();
        lenis.scrollTo(target, { offset: target.classList.contains("proj") ? -100 : -20, duration: 1.4 });
      },
      { signal },
    );
  }
}

function scrollProgress(): number {
  const max = document.documentElement.scrollHeight - innerHeight;
  return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
}

function heroIntro() {
  const tiles = gsap.utils.toArray<HTMLElement>(".stage .tile");
  const visuals = gsap.utils.toArray<HTMLElement>(".stage .tile .visual");
  if (tiles.length > 0) {
    gsap.set(tiles, { clipPath: "inset(100% 0% 0% 0% round 18px)" });
    gsap.set(visuals, { scale: 1.18 });
  }
  return () => {
    const title = document.getElementById("hero-title");
    const tl = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.1 });
    tl.from(".nav-inner", { y: -20, autoAlpha: 0, duration: 1 }, 0);
    if (!title) return;
    const split = SplitText.create(title, { type: "lines", mask: "lines" });
    tl.from(".hero .eyebrow", { y: 16, autoAlpha: 0, duration: 1 }, 0.1)
      .from(split.lines, { yPercent: 110, duration: 1.2, stagger: 0.08 }, 0.15)
      .from(".flow-step, .flow-arrow", { y: 16, autoAlpha: 0, duration: 0.9, stagger: 0.07 }, 0.4)
      .from(".hero-ctas, .hero-note", { y: 20, autoAlpha: 0, duration: 1, stagger: 0.08 }, 0.5);
    if (tiles.length > 0) {
      tl.to(
        tiles,
        {
          clipPath: "inset(0% 0% 0% 0% round 18px)",
          duration: 1.4,
          ease: "expo.inOut",
          stagger: 0.12,
          clearProps: "clipPath",
        },
        0.2,
      ).to(visuals, { scale: 1, duration: 1.8, ease: "expo.out", stagger: 0.12, clearProps: "transform" }, 0.45);
      gsap.to(".stage", {
        yPercent: -8,
        autoAlpha: 0.3,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
      });
    }
    gsap.to(".hero-copy", {
      yPercent: -16,
      autoAlpha: 0.2,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
    });
  };
}

function marquee(lenis: Lenis) {
  const track = document.querySelector(".marquee-track");
  if (!track) return;
  const loop = gsap.to(track, { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
  let target = 1;
  lenis.on("scroll", (instance: Lenis) => {
    const speed = 1 + Math.min(Math.abs(instance.velocity) * 0.25, 6);
    const signed = (instance.velocity < 0 ? -1 : 1) * speed;
    if (Math.abs(signed - target) > 0.25) {
      target = signed;
      gsap.to(loop, { timeScale: signed, duration: 0.4, overwrite: true });
    }
  });
  ScrollTrigger.create({
    trigger: ".marquee",
    start: "top bottom",
    end: "bottom top",
    onToggle: (self) => (self.isActive ? loop.resume() : loop.pause()),
  });
}

function pointerEffects(lenis: Lenis, signal: AbortSignal) {
  const stage = document.querySelector<HTMLElement>(".stage");
  if (stage) {
    gsap.set(stage, { transformPerspective: 1600 });
    const sx = gsap.quickTo(stage, "rotationY", { duration: 1.2, ease: "power3.out" });
    const sy = gsap.quickTo(stage, "rotationX", { duration: 1.2, ease: "power3.out" });
    let heroVisible = true;
    ScrollTrigger.create({
      trigger: ".hero",
      start: "top top",
      end: "bottom top",
      onToggle: (self) => {
        heroVisible = self.isActive;
      },
    });
    addEventListener(
      "pointermove",
      (event) => {
        if (!heroVisible) return;
        sx((event.clientX / innerWidth - 0.5) * 5);
        sy((0.5 - event.clientY / innerHeight) * 4);
      },
      { passive: true, signal },
    );
  }

  let scrollGen = 0;
  lenis.on("scroll", () => {
    scrollGen++;
  });
  for (const card of document.querySelectorAll<HTMLElement>(".tilt")) {
    gsap.set(card, { transformPerspective: 1100 });
    const rx = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3.out" });
    const ry = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3.out" });
    const amp = card.closest(".feature") ? 3 : 6;
    let rect: DOMRect | null = null;
    let gen = -1;
    card.addEventListener(
      "pointermove",
      (event) => {
        if (!rect || gen !== scrollGen) {
          rect = card.getBoundingClientRect();
          gen = scrollGen;
        }
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        ry((px - 0.5) * amp * 2);
        rx((0.5 - py) * amp * 2);
        card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
      },
      { signal },
    );
    card.addEventListener(
      "pointerleave",
      () => {
        rect = null;
        rx(0);
        ry(0);
      },
      { signal },
    );
  }

  for (const el of document.querySelectorAll<HTMLElement>(".magnetic")) {
    const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
    let rect: DOMRect | null = null;
    el.addEventListener(
      "pointerenter",
      () => {
        rect = el.getBoundingClientRect();
      },
      { signal },
    );
    el.addEventListener(
      "pointermove",
      (event) => {
        if (!rect) return;
        x((event.clientX - rect.left - rect.width / 2) * 0.25);
        y((event.clientY - rect.top - rect.height / 2) * 0.35);
      },
      { signal },
    );
    el.addEventListener(
      "pointerleave",
      () => {
        rect = null;
        x(0);
        y(0);
      },
      { signal },
    );
  }
}

export function setupPage({ reduce, finePointer, background }: MotionOptions): Teardown {
  const abort = new AbortController();
  const { signal } = abort;
  const stopVisuals = observeVisuals();
  const onNav = trackNav(signal);

  if (reduce) {
    return () => {
      abort.abort();
      stopVisuals();
    };
  }

  const lenis = new Lenis({ autoRaf: false, lerp: 0.1, smoothWheel: true });
  const raf = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  lenis.on("scroll", (instance: Lenis) => {
    ScrollTrigger.update();
    onNav(instance.scroll);
    background?.notifyScroll();
  });
  bindAnchors(lenis, signal);
  background?.setScrollProgress(scrollProgress(), true);

  let alive = true;
  const ctx = gsap.context(() => {
    if (background) {
      for (const section of document.querySelectorAll<HTMLElement>("[data-scene]")) {
        const index = Number(section.dataset["scene"]);
        ScrollTrigger.create({
          trigger: section,
          start: "top 55%",
          end: "bottom 55%",
          onEnter: () => background.setScene(index),
          onEnterBack: () => background.setScene(index),
        });
      }
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => background.setScrollProgress(self.progress),
      });
    }

    const playIntro = heroIntro();

    for (const el of gsap.utils.toArray<HTMLElement>(".reveal")) {
      gsap.from(el, {
        y: 26,
        autoAlpha: 0,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" },
      });
    }
    const staggered = gsap.utils.toArray<HTMLElement>(".stagger");
    if (staggered.length > 0) {
      gsap.set(staggered, { autoAlpha: 0, y: 60 });
      ScrollTrigger.batch(staggered, {
        start: "top 90%",
        onEnter: (els) =>
          gsap.to(els, {
            y: 0,
            autoAlpha: 1,
            duration: 1.2,
            ease: "expo.out",
            stagger: 0.09,
            overwrite: true,
            clearProps: "transform",
          }),
      });
    }

    marquee(lenis);
    if (finePointer) pointerEffects(lenis, signal);

    document.fonts.ready.then(() => {
      if (!alive) return;
      ctx.add(() => {
        playIntro();
        for (const heading of document.querySelectorAll<HTMLElement>(".split")) {
          const split = SplitText.create(heading, { type: "lines,words", mask: "lines" });
          gsap.from(split.words, {
            yPercent: 110,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.03,
            scrollTrigger: { trigger: heading, start: "top 85%" },
          });
        }
        ScrollTrigger.refresh();
      });
    });
  });

  return () => {
    alive = false;
    abort.abort();
    stopVisuals();
    ctx.revert();
    gsap.ticker.remove(raf);
    lenis.destroy();
  };
}
