'use client';

/* Variant B, "Constellation": one particle field carries the whole home page. Logo loader, hero
   buildings, the 1971-to-today story, a night map and a closing logo are all the same cloud,
   re-formed by scroll position. All copy is real HTML above the canvas. */
import Image from 'next/image';
import Link from '@/components/HardLink';
import gsap from 'gsap';
import Lenis from 'lenis';
import { useCallback, useEffect, useRef, useState } from 'react';
import { PROJECTS, projectHref } from '@/lib/projects';
import type { Engine } from './engine';
import { CITIES } from './map-data';
import './constellation.css';

const LOGO = '/img/logos/deans-group.png';
const SEEN = 'deans-constellation-intro';
const bySlug = (slug: string) => PROJECTS.find(p => p.slug === slug)!;
const FEATURED = [bySlug('heights'), bySlug('shopping-mall')];

// engine shapes: 0 stars, 1 logo, 2.. buildings in this order, then the map
const SOURCES = [
  { src: bySlug('heights').image, mode: 'cut' as const },
  { src: bySlug('shopping-mall').image, mode: 'cut' as const },
  { src: '/img/projects/nasir-mansion-aerial.jpg', mode: 'frame' as const },
  { src: bySlug('shahab-flats').image, mode: 'frame' as const },
];
const SHAPE = { stars: 0, logo: 1, heights: 2, mall: 3, nasir: 4, shahab: 5, map: 6 };
const heroShape = (i: number) => (i === 0 ? SHAPE.heights : SHAPE.mall);

const inHand = PROJECTS.filter(p => p.status === 'run').length;
const STORY = [
  { mark: '1971', shape: SHAPE.nasir, p: bySlug('nasir-mansion'), image: '/img/projects/nasir-mansion-aerial.jpg',
    title: 'It began on Railway Road', text: bySlug('nasir-mansion').kind },
  { mark: '1982', shape: SHAPE.shahab, p: bySlug('shahab-flats'), image: bySlug('shahab-flats').image,
    title: 'The move into housing', text: bySlug('shahab-flats').kind },
  { mark: '2004', shape: SHAPE.mall, p: bySlug('shopping-mall'), image: bySlug('shopping-mall').image,
    title: 'A national footprint', text: 'Deans Shopping Mall, Main Tariq Road, Karachi — 350 retail units.' },
  { mark: 'Today', shape: SHAPE.heights, p: bySlug('heights'), image: bySlug('heights').image,
    title: `${inHand} developments in hand`, text: 'Across Peshawar and Islamabad, including Deans Heights — five residential blocks in Hayatabad.' },
];

/* one keyframe per page section, in order */
const MAP_KEY = STORY.length + 1, END_KEY = STORY.length + 2;
const RAIL = [{ label: 'Landmarks', key: 0 }, ...STORY.map((s, i) => ({ label: s.mark, key: i + 1 })),
  { label: 'Map', key: MAP_KEY }, { label: 'Contact', key: END_KEY }];
const PLACE = (k: number): [number, number] => (k === MAP_KEY ? [2.4, 0.2] : k === END_KEY ? [0, 1.15] : [0, 0.55]);

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Phase = 'loading' | 'intro' | 'ready' | 'still';

export default function ParticleStage() {
  const root = useRef<HTMLElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const lenis = useRef<Lenis | null>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const hero = useRef(0);
  const [phase, setPhase] = useState<Phase>('loading');
  const phaseRef = useRef<Phase>('loading');
  const [active, setActive] = useState(0);

  const go = useCallback((p: Phase) => { phaseRef.current = p; setPhase(p); }, []);

  const sections = () => Array.from(root.current!.querySelectorAll<HTMLElement>('[data-key]'));
  const scrollToKey = (k: number) => {
    const top = sections()[k].offsetTop;
    if (lenis.current) lenis.current.scrollTo(top, { duration: 1.8 });
    else window.scrollTo({ top });
  };

  const playIntro = useCallback(() => {
    const e = engine.current; if (!e) return;
    timeline.current?.kill();
    lenis.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    hero.current = 0; setActive(0);
    e.uniforms.uPhoto.value = 0;
    e.uniforms.uProgress.value = 0;
    e.setPair(SHAPE.stars, SHAPE.logo);
    e.place(...PLACE(0));
    e.setArcs(0);
    go('intro');
    const tl = gsap.timeline();
    tl.to(e.uniforms.uProgress, { value: 1, duration: 2.1, ease: 'none' })
      .to({}, { duration: 0.8 })
      .add(() => { e.setPair(SHAPE.logo, SHAPE.heights); e.setPhoto(SHAPE.heights); e.uniforms.uProgress.value = 0; })
      .fromTo(e.uniforms.uProgress, { value: 0 }, { value: 1, duration: 2.2, ease: 'none', immediateRender: false })
      .to(e.uniforms.uPhoto, { value: 1, duration: 1.3, ease: 'power2.inOut' }, '-=0.35')
      .add(() => { go('ready'); sessionStorage.setItem(SEEN, '1'); }, '-=1.1');
    timeline.current = tl;
  }, [go]);

  /* hero picker: dissolve one landmark into the other */
  const pick = (i: number) => {
    if (i === hero.current) return;
    const e = engine.current, from = heroShape(hero.current), to = heroShape(i);
    hero.current = i; setActive(i);
    if (!e) return;
    timeline.current?.kill();
    const tl = gsap.timeline();
    tl.to(e.uniforms.uPhoto, { value: 0, duration: 0.55, ease: 'power2.in' })
      .add(() => { e.setPair(from, to); e.setPhoto(to); e.uniforms.uProgress.value = 0; })
      .fromTo(e.uniforms.uProgress, { value: 0 }, { value: 1, duration: 2.3, ease: 'none', immediateRender: false })
      .to(e.uniforms.uPhoto, { value: 1, duration: 1.3, ease: 'power2.inOut' }, '-=0.35');
    timeline.current = tl;
  };

  const skip = () => timeline.current?.progress(1);

  useEffect(() => {
    const el = root.current!;
    let cancelled = false, smooth = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    if (!reduced) lenis.current = new Lenis({ lerp: 0.09 });

    const list = sections();
    const panels = list.map(s => s.querySelector<HTMLElement>('.cst-panel')!);
    const marks = Array.from(el.querySelectorAll<HTMLElement>('.cst-rail button'));
    const labels = Array.from(el.querySelectorAll<HTMLElement>('.cst-city'));

    /* scroll position expressed in keyframes: 2.5 is half way from section 2 to section 3 */
    const position = () => {
      const y = window.scrollY, last = list.length - 1;
      for (let i = last; i >= 0; i--) {
        const top = list[i].offsetTop;
        if (y >= top - 1) return i === last ? last : i + clamp((y - top) / (list[i + 1].offsetTop - top));
      }
      return 0;
    };

    const frame = (time: number) => {
      lenis.current?.raf(time * 1000);
      const e = engine.current, phaseNow = phaseRef.current;
      if (phaseNow === 'still') return;
      const p = position();
      smooth = reduced ? p : lerp(smooth, p, 0.16);

      panels.forEach((panel, i) => {
        const o = phaseNow === 'ready' ? clamp(1 - (Math.abs(smooth - i) - 0.18) / 0.22) : 0;
        panel.style.opacity = String(o);
        panel.style.visibility = o > 0.01 ? 'visible' : 'hidden';
        panel.style.transform = `translateY(${(i - smooth) * 60}px)`;
      });
      marks.forEach((m, i) => m.setAttribute('aria-current', String(i === Math.round(smooth))));
      if (!e || phaseNow !== 'ready') return;

      // at the very top the hero picker owns the particles; scrolling hands them to the scroll position
      if (timeline.current?.isActive()) {
        if (smooth < 0.04) return;
        timeline.current.progress(1);
      }

      const shapes = [heroShape(hero.current), ...STORY.map(s => s.shape), SHAPE.map, SHAPE.logo];
      const i = Math.min(shapes.length - 2, Math.floor(smooth)), f = clamp(smooth - i);
      const a = shapes[i], b = shapes[i + 1];
      // hold, fade the photo back to particles, travel, sharpen into the next
      e.setPair(a, b);
      e.uniforms.uProgress.value = clamp((f - 0.22) / 0.56);
      const arriving = f >= 0.5;
      const alpha = arriving ? clamp((f - 0.74) / 0.18) : 1 - clamp((f - 0.08) / 0.18);
      e.uniforms.uPhoto.value = e.setPhoto(arriving ? b : a) ? alpha : 0;

      const t = clamp((f - 0.22) / 0.56), from = PLACE(i), to = PLACE(i + 1);
      e.place(lerp(from[0], to[0], t), lerp(from[1], to[1], t));
      const onMap = clamp(1 - Math.abs(smooth - MAP_KEY) / 0.3);
      e.setArcs(onMap);
      labels.forEach((label, c) => {
        const at = e.cityOnScreen(c);
        label.style.opacity = String(onMap);
        label.style.transform = `translate(${at.x}px,${at.y}px)`;
      });
    };
    gsap.ticker.add(frame);

    (async () => {
      try {
        const { createEngine } = await import('./engine');
        const e = await createEngine(hostRef.current!, LOGO, SOURCES);
        if (cancelled) { e.dispose(); return; }
        engine.current = e;
        if (reduced || sessionStorage.getItem(SEEN)) {
          e.setPair(SHAPE.heights, SHAPE.heights);
          e.setPhoto(SHAPE.heights);
          e.uniforms.uProgress.value = 1;
          e.uniforms.uPhoto.value = 1;
          e.place(...PLACE(0));
          go('ready');
        } else playIntro();
      } catch (err) {
        console.error(err);
        if (!cancelled) go('still'); // no WebGL: ordinary page with images
      }
    })();

    return () => {
      cancelled = true;
      gsap.ticker.remove(frame);
      timeline.current?.kill();
      engine.current?.dispose(); engine.current = null;
      lenis.current?.destroy(); lenis.current = null;
      history.scrollRestoration = 'auto';
    };
  }, [go, playIntro]);

  // hold the page still while the loader and intro run
  useEffect(() => {
    const locked = phase === 'loading' || phase === 'intro';
    document.documentElement.style.overflow = locked ? 'hidden' : '';
    if (locked) lenis.current?.stop(); else lenis.current?.start();
    return () => { document.documentElement.style.overflow = ''; };
  }, [phase]);

  const project = FEATURED[active];
  const still = phase === 'still';

  return (
    <main id="main" className={`cst is-${phase}`} ref={root}>
      <div className="cst-sky" aria-hidden="true" />
      <div className="cst-canvas" ref={hostRef} aria-hidden="true" />
      <div className="cst-shade" aria-hidden="true" />

      <div className="cst-loader" aria-hidden={phase === 'ready'}>
        {phase === 'loading' && <p role="status">Gathering light…</p>}
        {phase === 'intro' && <button type="button" onClick={skip}>Skip intro</button>}
      </div>

      <header className="cst-top">
        <button type="button" className="cst-brand" onClick={() => scrollToKey(0)}>Deans <span>Group of Companies</span></button>
        <nav aria-label="Primary">
          <Link href="/developments">Developments</Link>
          <Link href="/contact">Contact</Link>
          {!still && <button type="button" onClick={playIntro}>Replay intro</button>}
        </nav>
      </header>

      <nav className="cst-rail" aria-label="Page sections">
        {RAIL.map(r => <button type="button" key={r.label} onClick={() => scrollToKey(r.key)}><span>{r.label}</span></button>)}
      </nav>

      {CITIES.map(c => <span className="cst-city" key={c.name} aria-hidden="true"><b>{c.name}</b></span>)}

      <section className="cst-section" data-key="0">
        {still && <Image className="cst-still" src={project.image} alt={project.name} width={1200} height={800} />}
        <div className="cst-panel cst-hero">
          <div key={project.slug} className="cst-title" aria-live="polite">
            <p className="cst-eyebrow">{project.city} · {project.statusLabel}</p>
            <h1>{project.name}</h1>
            <p className="cst-sub">{project.location}</p>
            <Link className="cst-link" href={projectHref(project.slug)}>View project</Link>
          </div>
          <div className="cst-picker" role="group" aria-label="Choose a development">
            {FEATURED.map((p, i) => (
              <button type="button" key={p.slug} aria-pressed={i === active} onClick={() => pick(i)}>
                <span>{String(i + 1).padStart(2, '0')}</span>{p.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {STORY.map((s, i) => (
        <section className="cst-section" data-key={i + 1} key={s.mark}>
          {still && <Image className="cst-still" src={s.image} alt={s.p.name} width={1200} height={800} />}
          <div className="cst-panel">
            <div className="cst-story">
              <p className="cst-year">{s.mark}</p>
              <div>
                <p className="cst-eyebrow">{s.p.name} · {s.p.city}</p>
                <h2>{s.title}</h2>
                <p className="cst-text">{s.text}</p>
                <Link className="cst-link" href={projectHref(s.p.slug)}>View project</Link>
              </div>
            </div>
          </div>
        </section>
      ))}

      <section className="cst-section" data-key={MAP_KEY}>
        <div className="cst-panel cst-map">
          <p className="cst-eyebrow">The Deans landscape</p>
          <h2>Eleven addresses, three cities</h2>
          <ul>
            {CITIES.map(c => (
              <li key={c.name}><span>{c.name}</span><span>{PROJECTS.filter(p => p.city === c.name).length}</span></li>
            ))}
          </ul>
          <Link className="cst-link" href="/#locations">Explore the live map</Link>
        </div>
      </section>

      <section className="cst-section" data-key={END_KEY}>
        <div className="cst-panel cst-end">
          <h2>Speak to a person, <em>not a portal.</em></h2>
          <div className="cst-ways">
            <Link href="/contact#whatsapp"><b>WhatsApp</b>Instant answers · live agent handoff</Link>
            <Link href="/contact"><b>Direct line</b>Named contacts, direct emails</Link>
            <Link href="/contact"><b>Site visit</b>In person or on video</Link>
          </div>
          <p className="cst-legal">Deans Group of Companies · Peshawar · Islamabad · Karachi</p>
        </div>
      </section>
    </main>
  );
}
