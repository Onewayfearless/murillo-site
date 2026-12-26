"use client";
import { useEffect } from "react";

/**
 * Site-wide scroll motion:
 *  [data-reveal]      → gets .in when it scrolls into view (CSS does the animation)
 *  [data-count]       → number counts up when seen ("13+", "5.0★", "100+")
 *  [data-scroll]      → gets --p (0→1) as it moves through the screen
 *  [data-sticky]      → gets --p (0→1) while its sticky inner part is pinned
 *  [data-hs]          → horizontal scroll scene: --p and --dist (px the track must move)
 *  <html>             → --vel (scroll speed, for the marquee skew) and --sp (page progress)
 */
export default function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) root.classList.add("rm");
    root.classList.add("js");

    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.classList.add("in");
          if (el.dataset.count != null) countUp(el, reduce);
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );

    let scrollEls: HTMLElement[] = [];
    let stickyEls: HTMLElement[] = [];
    let hsEls: HTMLElement[] = [];
    const scan = () => {
      document.querySelectorAll("[data-reveal],[data-count]").forEach((el) => {
        if (!seen.has(el)) {
          seen.add(el);
          io.observe(el);
        }
      });
      scrollEls = Array.from(document.querySelectorAll<HTMLElement>("[data-scroll]"));
      stickyEls = Array.from(document.querySelectorAll<HTMLElement>("[data-sticky]"));
      hsEls = Array.from(document.querySelectorAll<HTMLElement>("[data-hs]"));
      measure();
      tick();
    };

    const measure = () => {
      for (const el of hsEls) {
        const track = el.querySelector<HTMLElement>(".hs-track");
        if (!track) continue;
        const dist = Math.max(0, track.scrollWidth - window.innerWidth + 40);
        el.style.setProperty("--dist", String(dist));
        el.style.height = window.innerWidth > 820 ? `${window.innerHeight + dist}px` : "";
      }
    };

    let lastY = window.scrollY;
    let vel = 0;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const vh = window.innerHeight;
      const y = window.scrollY;
      vel = vel * 0.8 + (y - lastY) * 0.2;
      lastY = y;
      root.style.setProperty("--vel", Math.max(-40, Math.min(40, vel)).toFixed(2));
      const max = document.documentElement.scrollHeight - vh;
      root.style.setProperty("--sp", (max > 0 ? y / max : 0).toFixed(4));
      for (const el of scrollEls) {
        const r = el.getBoundingClientRect();
        const p = (vh - r.top) / (vh + r.height);
        el.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(4));
      }
      for (const el of [...stickyEls, ...hsEls]) {
        const r = el.getBoundingClientRect();
        const len = r.height - vh;
        const p = len > 0 ? -r.top / len : 0;
        el.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(4));
      }
      if (Math.abs(vel) > 0.05 && !raf) raf = requestAnimationFrame(tick); // let the skew settle
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    scan();
    const mo = new MutationObserver(() => scan());
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("load", onResize);
    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onResize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <div className="progress" aria-hidden="true" />;
}

function countUp(el: HTMLElement, reduce: boolean) {
  const raw = el.dataset.count || el.textContent || "";
  const m = raw.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
  if (!m) return;
  const [, pre, num, post] = m;
  const target = parseFloat(num);
  const decimals = num.includes(".") ? num.split(".")[1].length : 0;
  if (reduce) return;
  const start = performance.now();
  const dur = 1400;
  const step = (t: number) => {
    const k = Math.min(1, (t - start) / dur);
    const e = 1 - Math.pow(1 - k, 3);
    el.textContent = pre + (target * e).toFixed(decimals) + post;
    if (k < 1) requestAnimationFrame(step);
  };
  el.textContent = pre + (0).toFixed(decimals) + post;
  requestAnimationFrame(step);
}
