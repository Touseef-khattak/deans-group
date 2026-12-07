'use client';

/* The sections shared by both final homepages: five decades, latest developments, core values
   and the rooftop contact. */
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react';
import { PROJECTS, projectHref } from '@/lib/projects';

/* ------------------------------------------------------------ five decades */
const FIGURES = [
  { k: 'Established', from: 1930, to: 1971, dec: 0, suffix: '' },
  { k: 'Square feet delivered', from: 0, to: 2, dec: 1, suffix: ' M' },
  { k: 'Homes in development', from: 0, to: 663, dec: 0, suffix: '' },
  { k: 'Companies', from: 0, to: 6, dec: 0, suffix: '' },
];

function Figure({ from, to, dec, suffix }: Omit<(typeof FIGURES)[number], 'k'>) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 1800), eased = 1 - Math.pow(1 - t, 3);
        el.textContent = (from + (to - from) * eased).toFixed(dec) + suffix;
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [from, to, dec, suffix]);
  return <b ref={ref}>{to.toFixed(dec) + suffix}</b>;
}

export function Decades() {
  return (
    <section className="fx-sec fx-dark fx-decades">
      <div className="fx-wrap">
        <header data-reveal>
          <p className="fx-eyebrow">The group at a glance</p>
          <h2>Built over <em>five decades</em></h2>
        </header>
        <div className="fx-figures" data-reveal-group="figures">
          {FIGURES.map(f => <div key={f.k} data-reveal><Figure {...f} /><span>{f.k}</span></div>)}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ latest developments */
const LATEST = ['heights', 'complex', 'commercial-center', 'apartments-one', 'arcade', 'medicine-center']
  .map(slug => PROJECTS.find(p => p.slug === slug)!);

export function Latest() {
  const [at, setAt] = useState(0);
  const touch = useRef(0);
  const go = (step: number) => setAt(i => (i + step + LATEST.length) % LATEST.length);
  const end = (e: TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touch.current;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };
  const project = LATEST[at];
  return (
    <section className="fx-sec fx-light fx-latest" aria-roledescription="carousel" aria-label="Latest developments">
      <div className="fx-wrap">
        <div data-reveal>
          <h2>Latest <em>Developments</em></h2>
          <p>Residences, offices and retail now taking shape across Peshawar and Islamabad, each planned around the way people will live and work in it.</p>
          <Link className="fx-link" href="/developments">View all projects</Link>
        </div>
        <div data-reveal>
          <div className="fx-slides" onTouchStart={e => { touch.current = e.touches[0].clientX; }} onTouchEnd={end}>
            <div className="fx-track" style={{ transform: `translateX(${-at * 100}%)` }}>
              {LATEST.map((p, i) => (
                <Link className="fx-slide" href={projectHref(p.slug)} key={p.slug} aria-hidden={i !== at || undefined} tabIndex={i === at ? 0 : -1}>
                  <Image src={p.image} alt={p.name} fill sizes="(max-width: 900px) 100vw, 60vw" />
                </Link>
              ))}
            </div>
          </div>
          <div className="fx-slide-bar">
            <div aria-live="polite">
              <h3>{project.name}</h3>
              <span>{project.location} · {project.statusLabel}</span>
            </div>
            <div className="fx-arrows">
              <button type="button" onClick={() => go(-1)} aria-label="Previous development">←</button>
              <button type="button" onClick={() => go(1)} aria-label="Next development">→</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ core values (PLACEHOLDER TEXT) */
const icon = (paths: ReactNode) => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths}</svg>
);
/* Draft values until the client sends their own five. */
const VALUES = [
  { title: 'Integrity', icon: icon(<><path d="M24 5l15 6v11c0 10-6 17-15 21-9-4-15-11-15-21V11z" /><path d="M17 24l5 5 10-11" /></>),
    points: ['Straight dealing', 'Clear documentation', 'Promises kept in writing'] },
  { title: 'Craftsmanship', icon: icon(<><path d="M6 40h36M10 40V18l14-10 14 10v22" /><path d="M19 40V27h10v13M16 21h4M28 21h4" /></>),
    points: ['In-house engineering', 'Considered materials', 'Details that last'] },
  { title: 'Delivery', icon: icon(<><circle cx="24" cy="24" r="17" /><path d="M24 13v12l8 5" /></>),
    points: ['Planned milestones', 'Progress published', 'Handover with care'] },
  { title: 'Innovation', icon: icon(<><path d="M18 35h12M20 41h8" /><path d="M24 6a12 12 0 00-7 22c2 2 2 4 2 7h10c0-3 0-5 2-7a12 12 0 00-7-22z" /></>),
    points: ['Smarter building methods', 'Energy-aware design', 'Digital buyer updates'] },
  { title: 'Community', icon: icon(<><circle cx="16" cy="17" r="6" /><circle cx="33" cy="19" r="5" /><path d="M5 40c0-8 5-12 11-12s11 4 11 12M28 31c2-2 3-2 5-2 6 0 10 4 10 11" /></>),
    points: ['Spaces people share', 'Local partnerships', 'Care beyond handover'] },
];

export function CoreValues() {
  return (
    <section className="fx-values">
      <Image src="/img/home/values-backdrop.jpg" alt="" fill sizes="100vw" />
      <div className="fx-wrap">
        <h2 data-reveal>Our Core Values</h2>
        <ul data-reveal-group="values">
          {VALUES.map(v => (
            <li key={v.title} data-reveal>
              {v.icon}
              <h3>{v.title}</h3>
              <ul>{v.points.map(p => <li key={p}>{p}</li>)}</ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ rooftop contact (no sun) */
// left and right edge of each building in the 1600px skyline artwork
const CUTS = [0, 232, 385, 545, 632, 798, 955, 1122, 1297, 1455, 1600];

export function Rooftop() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root.current!);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(root);
      // everything is measured from under the fixed header
      const headerHeight = () => document.getElementById('site-header')?.offsetHeight ?? 0;
      gsap.fromTo(q('.fx-block'), { yPercent: 135 }, { yPercent: 0, stagger: 0.09, duration: 0.4, ease: 'power2.out',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: () => `top ${headerHeight() + 160}px`, scrub: 0.6, invalidateOnRefresh: true } });
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: () => `top ${headerHeight()}px`, end: '+=110%', pin: true, scrub: 0.6, invalidateOnRefresh: true } })
        .fromTo(q('.fx-dusk'), { opacity: 0 }, { opacity: 1, duration: 1, ease: 'none' }, 0)
        .fromTo(q('.fx-skyline'), { filter: 'brightness(1) saturate(1)' }, { filter: 'brightness(0.62) saturate(0.85)', duration: 0.8, ease: 'none' }, 0.2)
        .fromTo(q('.fx-stars'), { opacity: 0 }, { opacity: 0.8, duration: 0.4 }, 0.6)
        .fromTo(q('.fx-contact > *'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.3 }, 0.35)
        .to({}, { duration: 0.2 });
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="fx-roof" ref={root}>
      <div className="fx-day" />
      <div className="fx-dusk" />
      <div className="fx-stars" aria-hidden="true" />
      <div className="fx-contact">
        <p className="fx-eyebrow">Rooftop</p>
        <h2>Speak to a person, <em>not a portal.</em></h2>
        <div className="fx-ways">
          <Link href="/contact#whatsapp"><b>WhatsApp</b>Instant answers · live agent handoff</Link>
          <Link href="/contact"><b>Direct line</b>Named contacts, direct emails</Link>
          <Link href="/contact"><b>Site visit</b>In person or on video</Link>
        </div>
      </div>
      <div className="fx-skyline" role="img" aria-label="Deans Group buildings across Peshawar, Islamabad and Karachi">
        {CUTS.slice(0, -1).map((x, i) => {
          const w = CUTS[i + 1] - x;
          return <span className="fx-block" key={x} style={{ width: `${w / 16}%`, backgroundSize: `${(1600 / w) * 100}% 100%`, backgroundPositionX: `${(x / (1600 - w)) * 100}%` }} />;
        })}
      </div>
    </section>
  );
}
