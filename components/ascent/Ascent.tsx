'use client';

/* Variant C, "The Ascent": the page is a lift ride up a Deans tower. Line drawings become
   finished buildings, projects pass as lit windows, and the rooftop looks over the skyline at dusk.
   Every element's CSS default is its finished state; GSAP only adds the way there. */
import Image from 'next/image';
import Link from '@/components/HardLink';
import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { useEffect, useRef, useState } from 'react';
import { PROJECTS, projectHref } from '@/lib/projects';
import logoLines from '@/public/ascent/logo-lines.json';
import buildingLines from '@/public/ascent/complex-lines.json';
import Landscape from './Landscape';
import './ascent.css';

const SEEN = 'deans-ascent-intro';
const bySlug = (slug: string) => PROJECTS.find(p => p.slug === slug)!;
const FLOORS = [
  { no: 'G', name: 'Arrival' }, { no: '1', name: 'Heritage' }, { no: '2', name: 'Portfolio' },
  { no: '3', name: 'Landscape' }, { no: '4', name: 'The Group' }, { no: 'R', name: 'Rooftop' },
];
const STATS = [
  { k: 'Established', to: 1971, from: 1930, dec: 0, suffix: '' },
  { k: 'Delivered, sq ft', to: 2, from: 0, dec: 1, suffix: ' M' },
  { k: 'Homes in development', to: 663, from: 0, dec: 0, suffix: '' },
  { k: 'Companies', to: 6, from: 0, dec: 0, suffix: '' },
];
const HERITAGE = [
  { year: '1971', slug: 'nasir-mansion', title: 'It began on Railway Road', text: bySlug('nasir-mansion').kind },
  { year: '1982', slug: 'shahab-flats', title: 'The move into housing', text: bySlug('shahab-flats').kind },
  { year: '2004', slug: 'shopping-mall', title: 'A national footprint', text: 'Deans Shopping Mall, Main Tariq Road, Karachi — 350 retail units.' },
];
const COMPANIES = [
  { name: 'Deans Developers', note: 'Flagship', logo: 'deans-developers.png' },
  { name: 'Deans Industries', note: 'Industrial manufacturing', logo: 'deans-industries.png' },
  { name: 'Aurora Energy', note: 'With Deans Industries', logo: 'aurora-energy.jpg' },
  { name: 'Electrify Solutions', note: 'Renewable', logo: 'electrify-solutions.png' },
  { name: 'Fitzone', note: 'Wellness', logo: 'fitzone.png' },
  { name: 'Hospitality', note: 'New', logo: null },
];
const VALUES = [
  ['Delivered, not promised', 'Two million square feet already standing and occupied.'],
  ['Built in-house', 'Engineering, architecture, civil and MEP teams under one roof.'],
  ['Financed properly', 'Premier lenders and a consortium of financial partners behind every project.'],
  ['Answerable', 'Named people, direct lines, and progress published monthly.'],
];
// left and right edge of each building in the 1600px skyline artwork
const CUTS = [0, 232, 385, 545, 632, 798, 955, 1122, 1297, 1455, 1600];

export default function Ascent() {
  const root = useRef<HTMLElement>(null);
  const lenis = useRef<Lenis | null>(null);
  const intro = useRef<gsap.core.Timeline | null>(null);
  const [floor, setFloor] = useState(0);
  const [run, setRun] = useState(0); // bump to replay the intro

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, SplitText);
    const el = root.current!;
    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia(el);

    mm.add('(prefers-reduced-motion: reduce)', () => { gsap.set(q('.asc-loader'), { display: 'none' }); });

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const smooth = new Lenis({ lerp: 0.09 });
      lenis.current = smooth;
      smooth.on('scroll', ScrollTrigger.update);
      const tick = (t: number) => smooth.raf(t * 1000);
      gsap.ticker.add(tick);

      /* ---- arrival: drawing first, then scrolling "builds" the render over it ---- */
      const build = gsap.timeline({ scrollTrigger: { trigger: q('.asc-arrival')[0], start: 'top top', end: '+=140%', pin: true, scrub: 0.6 } });
      build
        .fromTo(q('.asc-render'), { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', ease: 'none', duration: 1 }, 0)
        .fromTo(q('.asc-scan'), { top: '100%' }, { top: '0%', ease: 'none', duration: 1 }, 0)
        .fromTo(q('.asc-scan'), { opacity: 0 }, { opacity: 1, duration: 0.05, immediateRender: false }, 0.01)
        .to(q('.asc-scan'), { opacity: 0, duration: 0.08 }, 1)
        .to(q('.asc-drawing'), { opacity: 0, duration: 0.25 }, 0.85)
        .fromTo(q('.asc-caption'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.25 }, 0.9)
        .to({}, { duration: 0.25 });

      /* ---- heritage ---- */
      q('.asc-stat b').forEach((node, i) => {
        const s = STATS[i], v = { n: s.from };
        gsap.to(v, { n: s.to, duration: 2, ease: 'power2.out', scrollTrigger: { trigger: node, start: 'top 85%' },
          onUpdate: () => { node.textContent = v.n.toFixed(s.dec) + s.suffix; } });
      });
      q('.asc-era').forEach(era => {
        const win = era.querySelector('.asc-window')!, img = win.querySelector('img')!;
        gsap.fromTo(win, { clipPath: 'inset(45% 30% 0% 30% round 999px 999px 0px 0px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 0px 0px)', ease: 'none', scrollTrigger: { trigger: era, start: 'top 90%', end: 'top 25%', scrub: true } });
        gsap.fromTo(img, { yPercent: -8, scale: 1.2 }, { yPercent: 8, scale: 1.2, ease: 'none', scrollTrigger: { trigger: era, start: 'top bottom', end: 'bottom top', scrub: true } });
        gsap.from(era.querySelectorAll('.asc-era-text > *'), { opacity: 0, y: 40, stagger: 0.1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: era, start: 'top 60%' } });
      });

      /* ---- portfolio: vertical scroll drives a horizontal walk past the windows ---- */
      const track = q('.asc-track')[0];
      const distance = () => track.scrollWidth - document.documentElement.clientWidth;
      const walk = gsap.to(track, { x: () => -distance(), ease: 'none',
        scrollTrigger: { trigger: q('.asc-portfolio')[0], start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.5, invalidateOnRefresh: true } });
      q('.asc-frame img').forEach(img => {
        gsap.fromTo(img, { xPercent: -7 }, { xPercent: 7, ease: 'none',
          scrollTrigger: { trigger: img.closest('.asc-card'), containerAnimation: walk, start: 'left right', end: 'right left', scrub: true } });
      });

      /* ---- group ---- */
      gsap.from(q('.asc-companies li'), { opacity: 0, x: -60, stagger: 0.08, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: q('.asc-companies')[0], start: 'top 80%' } });
      gsap.from(q('.asc-values > div'), { opacity: 0, y: 50, stagger: 0.12, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: q('.asc-values')[0], start: 'top 85%' } });

      /* ---- rooftop: the skyline rises building by building, then day turns to dusk ---- */
      const roof = q('.asc-roof')[0];
      gsap.fromTo(q('.asc-block'), { yPercent: 135 }, { yPercent: 0, stagger: 0.09, duration: 0.4, ease: 'power2.out',
        scrollTrigger: { trigger: roof, start: 'top 85%', end: 'top top', scrub: 0.6 } });
      gsap.timeline({ scrollTrigger: { trigger: roof, start: 'top top', end: '+=120%', pin: true, scrub: 0.6,
        onUpdate: self => el.toggleAttribute('data-dusk', self.progress > 0.34), onLeaveBack: () => el.removeAttribute('data-dusk') } })
        .fromTo(q('.asc-dusk'), { opacity: 0 }, { opacity: 1, duration: 1, ease: 'none' }, 0)
        .fromTo(q('.asc-sun'), { yPercent: 0 }, { yPercent: 420, duration: 1.1, ease: 'power1.in' }, 0)
        .fromTo(q('.asc-skyline'), { filter: 'brightness(1) saturate(1)' }, { filter: 'brightness(0.62) saturate(0.85)', duration: 0.8, ease: 'none' }, 0.2)
        .fromTo(q('.asc-stars'), { opacity: 0 }, { opacity: 0.8, duration: 0.4 }, 0.6)
        .fromTo(q('.asc-contact > *'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.3 }, 0.55)
        .to({}, { duration: 0.2 });

      return () => { gsap.ticker.remove(tick); smooth.destroy(); lenis.current = null; };
    });

    // floor indicator works with or without motion; created last so it sees the pinned heights
    const floors = q('[data-floor]').map((section, i) => ScrollTrigger.create({
      trigger: section.closest('.pin-spacer') ?? section, start: 'top 55%', end: 'bottom 55%',
      onToggle: self => { if (self.isActive) setFloor(i); },
    }));

    return () => { floors.forEach(f => f.kill()); mm.revert(); history.scrollRestoration = 'auto'; };
  }, []);

  /* loader and arrival drawing; separate so it can be replayed without rebuilding the scroll scenes */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(DrawSVGPlugin, SplitText);
    const el = root.current!, q = gsap.utils.selector(el);
    const skipLoader = run === 0 && sessionStorage.getItem(SEEN) === '1';
    let split: SplitText | null = null, cancelled = false;
    const ctx = gsap.context(() => {}, el);
    const lock = (on: boolean) => {
      document.documentElement.style.overflow = on ? 'hidden' : '';
      if (on) lenis.current?.stop(); else lenis.current?.start();
    };

    document.fonts.ready.then(() => {
      if (cancelled) return;
      ctx.add(() => {
        split = new SplitText(q('.asc-headline'), { type: 'words', mask: 'words' });
        const tl = gsap.timeline();
        if (skipLoader) tl.set(q('.asc-loader'), { display: 'none' });
        else {
          lock(true);
          tl.set(q('.asc-loader'), { display: 'grid' })
            .set(q('.asc-door'), { xPercent: 0 })
            .set(q('.asc-mark'), { opacity: 1, scale: 1 })
            .set(q('.asc-mark img'), { opacity: 0 })
            .set(q('.asc-mark svg'), { opacity: 1 })
            .set(q('.asc-mark-fill'), { opacity: 0 })
            .fromTo(q('.asc-mark-line'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.5, stagger: 0.012, ease: 'power2.inOut' })
            .to(q('.asc-mark-fill'), { opacity: 1, duration: 0.5 }, '-=0.35')
            .to(q('.asc-mark img'), { opacity: 1, duration: 0.5 }, '+=0.15')
            .to(q('.asc-mark svg'), { opacity: 0, duration: 0.5 }, '<')
            .to(q('.asc-mark'), { opacity: 0, scale: 1.06, duration: 0.45 }, '+=0.35')
            .to(q('.asc-door-l'), { xPercent: -101, duration: 1.1, ease: 'power4.inOut' })
            .to(q('.asc-door-r'), { xPercent: 101, duration: 1.1, ease: 'power4.inOut' }, '<')
            .set(q('.asc-loader'), { display: 'none' })
            .add(() => { lock(false); sessionStorage.setItem(SEEN, '1'); });
        }
        tl.fromTo(split.words, { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: 0.07, ease: 'power4.out' }, skipLoader ? 0.1 : '-=0.7')
          .fromTo(q('.asc-drawing path'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 2.4, stagger: 0.05, ease: 'power1.inOut' }, '<');
        intro.current = tl;
      });
    });

    return () => { cancelled = true; split?.revert(); ctx.revert(); lock(false); };
  }, [run]);

  const goTo = (i: number) => {
    const section = root.current!.querySelectorAll<HTMLElement>('[data-floor]')[i];
    const target = section.closest<HTMLElement>('.pin-spacer') ?? section;
    if (lenis.current) lenis.current.scrollTo(target, { duration: 2 });
    else target.scrollIntoView();
  };
  const replay = () => {
    if (lenis.current) lenis.current.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    setRun(r => r + 1);
  };

  return (
    <main id="main" className={`asc${floor === 2 || floor === 4 ? ' on-dark' : ''}${floor === 5 ? ' on-roof' : ''}`} ref={root}>
      <div className="asc-loader">
        <div className="asc-door asc-door-l" />
        <div className="asc-door asc-door-r" />
        <div className="asc-mark">
          <svg viewBox={`0 0 ${logoLines.w} ${logoLines.h}`} aria-hidden="true">
            {/* one even-odd path for the fill keeps the insides of letters open */}
            <path className="asc-mark-fill" d={logoLines.paths.join(' ')} fillRule="evenodd" />
            {logoLines.paths.map((d, i) => <path className="asc-mark-line" d={d} key={i} />)}
          </svg>
          <Image src="/img/logos/deans-group.png" alt="Deans Group of Companies" width={900} height={508} loading="eager" />
        </div>
        <button type="button" onClick={() => intro.current?.progress(1)}>Skip intro</button>
      </div>

      <header className="asc-top">
        <button type="button" className="asc-brand" onClick={() => goTo(0)}>
          <Image src="/img/logos/deans-group.png" alt="Deans Group of Companies" width={900} height={508} loading="eager" />
        </button>
        <nav aria-label="Primary">
          <Link href="/developments">Developments</Link>
          <Link href="/contact">Contact</Link>
          <button type="button" onClick={replay}>Replay intro</button>
        </nav>
      </header>

      <nav className="asc-lift" aria-label="Floors">
        <div className="asc-lift-no" aria-hidden="true">
          <div style={{ transform: `translateY(${-floor}em)` }}>{FLOORS.map(f => <span key={f.no}>{f.no}</span>)}</div>
        </div>
        {FLOORS.map((f, i) => (
          <button type="button" key={f.no} aria-current={i === floor} onClick={() => goTo(i)} aria-label={`Floor ${f.no}: ${f.name}`}>
            <span>{f.name}</span>
          </button>
        ))}
      </nav>

      {/* G */}
      <section className="asc-arrival" data-floor>
        <div className="asc-intro">
          <p className="asc-eyebrow">Peshawar · Islamabad · Karachi</p>
          <h1 className="asc-headline">Building landmarks since <em>1971</em></h1>
          <p className="asc-hint">Scroll to raise the building</p>
        </div>
        <figure className="asc-stage">
          <Image className="asc-render" src="/ascent/complex-cut.png" alt="Deans Complex, University Road, Peshawar" width={1168} height={912} loading="eager" sizes="(max-width: 900px) 100vw, 65vw" />
          <svg className="asc-drawing" viewBox={`0 0 ${buildingLines.w} ${buildingLines.h}`} aria-hidden="true">
            {buildingLines.paths.map((d, i) => <path d={d} key={i} />)}
          </svg>
          <span className="asc-scan" aria-hidden="true" />
          <figcaption className="asc-caption">
            <b>Deans Complex</b> University Road, Peshawar · 3 blocks · 216 apartments
            <Link href={projectHref('complex')}>View project</Link>
          </figcaption>
        </figure>
      </section>

      {/* 1 */}
      <section className="asc-heritage" data-floor>
        <p className="asc-eyebrow">Floor 1 · Heritage</p>
        <h2>Five decades, <em>still standing</em></h2>
        <div className="asc-stats">
          {STATS.map(s => <div className="asc-stat" key={s.k}><b>{s.to.toFixed(s.dec) + s.suffix}</b><span>{s.k}</span></div>)}
        </div>
        {HERITAGE.map(h => {
          const p = bySlug(h.slug);
          return (
            <article className="asc-era" key={h.year}>
              <div className="asc-window"><Image src={p.image} alt={p.name} fill sizes="(max-width: 900px) 90vw, 40vw" /></div>
              <div className="asc-era-text">
                <span className="asc-year">{h.year}</span>
                <p className="asc-eyebrow">{p.name} · {p.city}</p>
                <h3>{h.title}</h3>
                <p className="asc-body">{h.text}</p>
                <Link className="asc-link" href={projectHref(p.slug)}>View project</Link>
              </div>
            </article>
          );
        })}
      </section>

      {/* 2 */}
      <section className="asc-portfolio" data-floor>
        <div className="asc-track">
          <div className="asc-lead">
            <p className="asc-eyebrow">Floor 2 · Portfolio</p>
            <h2>Eleven addresses, <em>three cities</em></h2>
            <p className="asc-body">Keep scrolling to walk past them.</p>
          </div>
          {PROJECTS.map((p, i) => (
            <Link className="asc-card" href={projectHref(p.slug)} key={p.slug}>
              <div className="asc-frame"><Image src={p.image} alt="" fill sizes="(max-width: 700px) 80vw, 360px" /></div>
              <span className="asc-no">{String(i + 1).padStart(2, '0')}</span>
              <h3>{p.name}</h3>
              <p>{p.city} · {p.statusLabel}</p>
            </Link>
          ))}
          <div className="asc-lead">
            <h2><em>See them on the map</em></h2>
            <button type="button" className="asc-link" onClick={() => goTo(3)}>Go up to the landscape</button>
          </div>
        </div>
      </section>

      {/* 3 */}
      <Landscape />

      {/* 4 */}
      <section className="asc-group" data-floor>
        <p className="asc-eyebrow">Floor 4 · The Group</p>
        <h2>Six companies, <em>one name</em></h2>
        <ul className="asc-companies">
          {COMPANIES.map(c => (
            <li key={c.name}>
              <Link href="/universe">
                <h3>{c.name}</h3>
                <span>{c.note}</span>
                <i aria-hidden="true">{c.logo && <Image src={`/img/logos/${c.logo}`} alt="" fill sizes="150px" />}</i>
              </Link>
            </li>
          ))}
        </ul>
        <div className="asc-values">
          {VALUES.map(([h, p]) => <div key={h}><h4>{h}</h4><p>{p}</p></div>)}
        </div>
      </section>

      {/* R */}
      <section className="asc-roof" data-floor>
        <div className="asc-day" />
        <div className="asc-dusk" />
        <div className="asc-stars" aria-hidden="true" />
        <div className="asc-sun" aria-hidden="true" />
        <div className="asc-contact">
          <p className="asc-eyebrow">Rooftop</p>
          <h2>Speak to a person, <em>not a portal.</em></h2>
          <div className="asc-ways">
            <Link href="/contact#whatsapp"><b>WhatsApp</b>Instant answers · live agent handoff</Link>
            <Link href="/contact"><b>Direct line</b>Named contacts, direct emails</Link>
            <Link href="/contact"><b>Site visit</b>In person or on video</Link>
          </div>
        </div>
        <div className="asc-skyline" role="img" aria-label="Deans Group buildings across Peshawar, Islamabad and Karachi">
          {CUTS.slice(0, -1).map((x, i) => {
            const w = CUTS[i + 1] - x;
            return <span className="asc-block" key={x} style={{ width: `${w / 16}%`, backgroundSize: `${(1600 / w) * 100}% 100%`, backgroundPositionX: `${(x / (1600 - w)) * 100}%` }} />;
          })}
        </div>
        <div className="asc-ground">Deans Group of Companies · Peshawar · Islamabad · Karachi</div>
      </section>
    </main>
  );
}
