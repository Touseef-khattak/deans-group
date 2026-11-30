'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Reveals every [data-reveal] element on the page as it scrolls into view.
    Elements inside the same [data-reveal-group] are staggered. Re-runs on navigation. */
export function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const instant = prefersReducedMotion() || !('IntersectionObserver' in window);
    const seen = new WeakSet<Element>();
    const io = instant ? null : new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io!.unobserve(e.target); } });
    }, { threshold: 0.15 });

    // picks up elements present now and any rendered later (client-only sections)
    const scan = () => {
      const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not(.in)')).filter(el => !seen.has(el));
      if (!els.length) return;
      els.forEach(el => seen.add(el));
      if (instant) { els.forEach(el => el.classList.add('in')); return; }
      const groups = new Map<Element, HTMLElement[]>();
      els.forEach(el => {
        const host = el.closest('[data-reveal-group]') ?? el;
        groups.set(host, [...(groups.get(host) ?? []), el]);
      });
      groups.forEach(list => list.forEach((el, i) => { el.style.transitionDelay = `${i * 90}ms`; }));
      els.forEach(el => io!.observe(el));
    };
    scan();
    let raf = 0;
    const mo = new MutationObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(scan); });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io?.disconnect(); mo.disconnect(); cancelAnimationFrame(raf); };
  }, [pathname]);
  return null;
}

/** Counts up to `to` once visible. */
export function Counter({ to, decimals = 0, prefix = '', suffix = '' }:
  { to: number; decimals?: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  // server-renders the final figure (crawlers / no-JS see the real number); resets to 0 just before counting
  const [val, setVal] = useState(to);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (prefersReducedMotion()) return;
    const r = el.getBoundingClientRect();
    if (r.top > window.innerHeight) setVal(0); else return; // already on screen at load: just show it
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const step = (t: number) => {
        const p = Math.min(1, (t - start) / 1200);
        setVal(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <span ref={ref}>{prefix}{val.toFixed(decimals)}{suffix}</span>;
}
