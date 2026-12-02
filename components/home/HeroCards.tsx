'use client';

/* Hero — "timed card opening" slider, rebuilt for Deans.
   The active project fills the hero; the queue waits as cards on the right.
   On each step the next card grows to full-bleed while the caption swaps
   between two buffers (so the outgoing text can animate out as the new one
   animates in). Autoplays with a progress bar, pauses when off-screen or
   in a background tab, and can be paused, swiped, keyed (←/→) or jumped by
   clicking a card. Reduced-motion: no autoplay, instant transitions. */

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { projectHref, type HeroSlide } from '@/lib/projects';
import { prefersReducedMotion } from '../Motion';
import './hero-cards.css';

const DWELL = 4500; // ms each slide stays before auto-advancing

function Details({ slide, index, hidden }: { slide: HeroSlide; index: 0 | 1; hidden?: boolean }) {
  return (
    <div className="hc-details" data-details={index} aria-hidden={hidden || undefined} inert={hidden}>
      <div className="hc-line"><div className="eyebrow on-dark hc-eyebrow">{slide.eyebrow}</div></div>
      <h2 className="hc-title">
        <span className="hc-line"><span className="hc-t1">{slide.title[0]}</span></span>
        <span className="hc-line"><span className="hc-t2">{slide.title[1]}</span></span>
      </h2>
      <p className="hc-desc">{slide.body}</p>
      <div className="hc-cta hero-cta-row">
        <a className="cta primary hc-view" href={projectHref(slide.slug)}>View project <span className="arrow" aria-hidden>→</span></a>
        <a className="cta ghost on-dark" href="#story">Watch our story</a>
      </div>
    </div>
  );
}

export default function HeroCards({ slides }: { slides: HeroSlide[] }) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = rootRef.current; if (!el) return;
    const reduced = prefersReducedMotion();
    const D = (s: number) => (reduced ? 0 : s);
    const n = slides.length;

    const cards = Array.from(el.querySelectorAll<HTMLElement>('.hc-card'));
    const labels = cards.map(c => c.querySelector<HTMLElement>('.hc-card-label')!);
    const cardBtns = cards.map(c => c.querySelector<HTMLButtonElement>('.hc-card-btn')!);
    const details = [0, 1].map(i => el.querySelector<HTMLElement>(`[data-details="${i}"]`)!);
    const pag = el.querySelector<HTMLElement>('.hc-pagination')!;
    const indicator = el.querySelector<HTMLElement>('.hc-indicator i')!;
    const progress = el.querySelector<HTMLElement>('.hc-progress i')!;
    const num = el.querySelector<HTMLElement>('.hc-num b')!;
    const playBtn = el.querySelector<HTMLButtonElement>('[data-hc-play]')!;

    let order = slides.map((_, i) => i);
    let front = 0;
    let busy = false;
    let playing = !reduced;
    let inView = true;
    let timer = 0;
    let L = { W: 0, H: 0, cardW: 0, cardH: 0, gap: 0, top: 0, left: 0, mobile: false };

    const measure = () => {
      const W = el.clientWidth, H = el.clientHeight, mobile = W < 760;
      const cardW = mobile ? 104 : Math.round(Math.min(220, Math.max(150, W * 0.13)));
      // on phones, lift the cards and controls clear of the review switch while it is on the page;
      // short screens give up card height for it, so the headline does not move under the header
      const reserve = mobile && document.querySelector('.vsw') ? 34 : 0;
      const cardH = Math.round(cardW * (mobile ? 1.4 : 1.5)) - (H < 700 ? reserve : 0);
      const gap = mobile ? 12 : Math.round(cardW * 0.16);
      const top = mobile ? H - cardH - 78 - reserve : H - cardH - 118;
      const left = mobile ? 20 : Math.round(Math.max(W * 0.55, W - 4.2 * (cardW + gap)));
      L = { W, H, cardW, cardH, gap, top, left, mobile };
    };
    const slot = (j: number) => ({ x: L.left + j * (L.cardW + L.gap), y: L.top, width: L.cardW, height: L.cardH, borderRadius: 8 });
    const full = () => ({ x: 0, y: 0, width: L.W, height: L.H, borderRadius: 0 });

    const placeAll = () => {
      order.forEach((c, j) => {
        if (j === 0) { gsap.set(cards[c], { ...full(), zIndex: 20, opacity: 1 }); gsap.set(labels[c], { opacity: 0 }); }
        else { gsap.set(cards[c], { ...slot(j - 1), zIndex: 30, opacity: 1 }); gsap.set(labels[c], { opacity: 1 }); }
        cardBtns[c].tabIndex = j === 0 ? -1 : 0;
      });
      // caption block bottom-aligns with the card row (desktop) or sits just above it (phone)
      const detailsBottom = L.mobile ? L.H - L.top + 22 : L.H - (L.top + L.cardH);
      const detailsWidth = L.mobile ? L.W - 40 : L.left - parseFloat(getComputedStyle(el).getPropertyValue('--hc-gutter') || '64') - 56;
      details.forEach(d => gsap.set(d, { bottom: detailsBottom, width: detailsWidth }));
      gsap.set(pag, { left: L.left, top: L.top + L.cardH + (L.mobile ? 20 : 30) });
    };

    const setMeta = (active: number) => {
      num.textContent = String(active + 1).padStart(2, '0');
      gsap.to(progress, { scaleX: (active + 1) / n, duration: D(0.6), ease: 'power2.out' });
    };

    const fill = (d: HTMLElement, s: HeroSlide) => {
      d.querySelector('.hc-eyebrow')!.textContent = s.eyebrow;
      d.querySelector('.hc-t1')!.textContent = s.title[0];
      d.querySelector('.hc-t2')!.textContent = s.title[1];
      d.querySelector('.hc-desc')!.textContent = s.body;
      d.querySelector<HTMLAnchorElement>('.hc-view')!.href = projectHref(s.slug);
    };

    const stopTimer = () => { window.clearTimeout(timer); gsap.killTweensOf(indicator); };
    const schedule = () => {
      stopTimer();
      if (!playing || !inView || document.hidden) { gsap.set(indicator, { scaleX: 0 }); return; }
      gsap.fromTo(indicator, { scaleX: 0 }, { scaleX: 1, duration: DWELL / 1000, ease: 'none' });
      timer = window.setTimeout(() => go(rot(1), 1), DWELL);
    };
    const rot = (k: number) => { k = ((k % n) + n) % n; return order.slice(k).concat(order.slice(0, k)); };

    async function go(next: number[], dir: 1 | -1) {
      if (busy || next[0] === order[0]) return;
      busy = true; stopTimer();
      const old = order; order = next;
      const active = order[0], prev = old[0];
      setMeta(active);

      // caption: swap buffers
      front = 1 - front;
      const inEl = details[front], outEl = details[1 - front];
      fill(inEl, slides[active]);
      inEl.removeAttribute('aria-hidden'); inEl.inert = false;
      outEl.setAttribute('aria-hidden', 'true'); outEl.inert = true;
      gsap.set(inEl, { zIndex: 22, x: dir * 60, opacity: 0 });
      gsap.set(outEl, { zIndex: 12 });
      gsap.to(outEl, { opacity: 0, x: -dir * 40, duration: D(0.4), ease: 'power2.in' });
      gsap.to(inEl, { x: 0, opacity: 1, duration: D(0.65), ease: 'power2.out', delay: D(0.15) });
      gsap.fromTo(inEl.querySelectorAll('.hc-line > *'), { yPercent: 110 }, { yPercent: 0, duration: D(0.8), ease: 'power3.out', stagger: D(0.07), delay: D(0.15) });
      gsap.fromTo(inEl.querySelectorAll('.hc-desc, .hc-cta'), { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: D(0.6), stagger: D(0.06), delay: D(0.35) });

      // cards: the chosen card grows to full-bleed; the queue slides along
      gsap.set(cards[prev], { zIndex: 10 });
      gsap.set(cards[active], { zIndex: 20, opacity: 1 });
      cardBtns[active].tabIndex = -1;
      gsap.to(labels[active], { opacity: 0, duration: D(0.25) });
      const grow = gsap.to(cards[active], { ...full(), duration: D(0.9), ease: 'power2.inOut' });

      order.slice(1).forEach((c, j) => {
        if (c === prev) return;                     // placed after the grow completes
        const oldSlot = old.indexOf(c) - 1;
        const to = slot(j);
        cardBtns[c].tabIndex = 0;
        if (j <= oldSlot || j === oldSlot + 1) {
          gsap.to(cards[c], { ...to, duration: D(0.75), delay: D(j * 0.05), ease: 'power3.inOut' });
        } else {                                    // wrapped to the back of the queue: fade across
          gsap.to(cards[c], { opacity: 0, duration: D(0.25), onComplete: () => {
            gsap.set(cards[c], to);
            gsap.to(cards[c], { opacity: 1, duration: D(0.45), delay: D(0.35) });
          } });
        }
      });

      await grow;
      const prevSlot = order.indexOf(prev) - 1;
      gsap.set(cards[prev], { ...slot(prevSlot), zIndex: 30, opacity: 0, x: slot(prevSlot).x + (reduced ? 0 : 40) });
      gsap.set(labels[prev], { opacity: 1 });
      gsap.to(cards[prev], { opacity: 1, x: slot(prevSlot).x, duration: D(0.5), ease: 'power2.out' });
      cardBtns[prev].tabIndex = 0;
      busy = false;
      schedule();
    }

    const goTo = (i: number) => { const k = order.indexOf(i); if (k > 0) go(rot(k), 1); };
    const next = () => go(rot(1), 1);
    const prevSlide = () => go(rot(-1), -1);

    /* ---------- wiring */
    const onPrev = () => prevSlide();
    const onNext = () => next();
    const btnPrev = el.querySelector<HTMLButtonElement>('[data-hc-prev]')!;
    const btnNext = el.querySelector<HTMLButtonElement>('[data-hc-next]')!;
    btnPrev.addEventListener('click', onPrev);
    btnNext.addEventListener('click', onNext);
    const cardHandlers = cardBtns.map((b, i) => { const h = () => goTo(i); b.addEventListener('click', h); return h; });

    const syncPlay = () => {
      playBtn.setAttribute('aria-pressed', String(!playing));
      playBtn.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
      playBtn.dataset.state = playing ? 'playing' : 'paused';
    };
    const onPlay = () => { playing = !playing; syncPlay(); schedule(); };
    playBtn.addEventListener('click', onPlay);
    syncPlay();

    const onKey = (e: KeyboardEvent) => {
      if (!inView) return;
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prevSlide();
    };
    window.addEventListener('keydown', onKey);

    let sx = 0, sy = 0, tracking = false;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || (e.target as HTMLElement).closest('a, button')) return;
      tracking = true; sx = e.clientX; sy = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      if (!tracking) return; tracking = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) { if (dx < 0) next(); else prevSlide(); }
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', () => { tracking = false; });

    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (!busy) schedule(); }, { threshold: 0.35 });
    io.observe(el);
    const onVis = () => { if (!busy) schedule(); };
    document.addEventListener('visibilitychange', onVis);

    const ro = new ResizeObserver(() => { measure(); if (!busy) placeAll(); });
    ro.observe(el);

    /* ---------- intro */
    measure();
    placeAll();
    setMeta(0);
    el.classList.add('ready');
    if (!reduced) {
      const queue = order.slice(1).map(c => cards[c]);
      gsap.from(queue, { x: `+=${Math.round(L.W * 0.5)}`, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.08, delay: 0.25 });
      gsap.from(pag, { y: 24, opacity: 0, duration: 0.7, delay: 0.7, ease: 'power2.out' });
      gsap.from(details[0].querySelectorAll('.hc-line > *'), { yPercent: 110, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.1 });
      gsap.from(details[0].querySelectorAll('.hc-desc, .hc-cta'), { y: 24, opacity: 0, duration: 0.7, stagger: 0.08, delay: 0.4 });
    }
    schedule();

    return () => {
      stopTimer();
      io.disconnect(); ro.disconnect();
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVis);
      btnPrev.removeEventListener('click', onPrev);
      btnNext.removeEventListener('click', onNext);
      playBtn.removeEventListener('click', onPlay);
      cardBtns.forEach((b, i) => b.removeEventListener('click', cardHandlers[i]));
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
      gsap.killTweensOf([...cards, ...labels, ...details, pag, progress, indicator]);
      details.forEach(d => gsap.killTweensOf(d.querySelectorAll('*')));
    };
  }, [slides]);

  return (
    <section className="hero-cards" ref={rootRef} aria-roledescription="carousel" aria-label="Featured developments">
      <h1 className="sr-only">Deans Group of Companies — building landmarks in Peshawar, Islamabad and Karachi since 1971</h1>

      <div className="hc-stage">
        {slides.map((s, i) => (
          <div className="hc-card" key={s.slug} aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}: Deans ${s.title[1]}`}>
            <Image src={s.image} alt="" fill sizes="100vw" preload={i === 0} fetchPriority={i === 0 ? 'high' : 'low'} />
            <div className="hc-card-label" aria-hidden>
              <i />
              <span className="pl">{s.eyebrow.split(' · ')[0]}</span>
              <span className="nm">{s.title[1]}</span>
            </div>
            <button className="hc-card-btn" type="button" aria-label={`Show Deans ${s.title[1]}`} />
          </div>
        ))}
        <div className="hc-scrim" aria-hidden />
      </div>

      <Details slide={slides[0]} index={0} />
      <Details slide={slides[1]} index={1} hidden />

      <div className="hc-pagination">
        <button type="button" className="hc-arrow" data-hc-prev aria-label="Previous development">‹</button>
        <button type="button" className="hc-arrow" data-hc-next aria-label="Next development">›</button>
        <button type="button" className="hc-arrow hc-play" data-hc-play aria-label="Pause slideshow">
          <span className="i-pause" aria-hidden /><span className="i-play" aria-hidden />
        </button>
        <div className="hc-progress" aria-hidden><i /></div>
        <div className="hc-num" aria-hidden><b>01</b> / {String(slides.length).padStart(2, '0')}</div>
      </div>

      <div className="hc-indicator" aria-hidden><i /></div>
    </section>
  );
}
