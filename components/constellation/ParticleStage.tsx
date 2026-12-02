'use client';

/* Variant B, "Constellation". A full home page that alternates two kinds of section:
   particle scenes (transparent, the canvas behind shows through: hero, story, map, finale) and
   solid content sections that scroll normally over it. All copy is real HTML. */
import Image from 'next/image';
import Link from '@/components/HardLink';
import gsap from 'gsap';
import Lenis from 'lenis';
import { useCallback, useEffect, useRef, useState } from 'react';
import { PROJECTS, projectHref } from '@/lib/projects';
import type { Engine } from './engine';
import { CITIES } from './map-data';
import { Companies, Figures, Footer, Latest, Newsletter, Portfolio, ValuesNews } from './sections';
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
];
const SHAPE = { stars: 0, logo: 1, heights: 2, mall: 3, nasir: 4, map: 5 };
const heroShape = (i: number) => (i === 0 ? SHAPE.heights : SHAPE.mall);

const inHand = PROJECTS.filter(p => p.status === 'run').length;
/* side: where the text sits; the building takes the other half */
const STORY = [
  { mark: '1971', shape: SHAPE.nasir, p: bySlug('nasir-mansion'), image: '/img/projects/nasir-mansion-aerial.jpg', side: 'left',
    title: 'It began on Railway Road', text: bySlug('nasir-mansion').kind },
  { mark: '2004', shape: SHAPE.mall, p: bySlug('shopping-mall'), image: bySlug('shopping-mall').image, side: 'right',
    title: 'A national footprint', text: 'Deans Shopping Mall, Main Tariq Road, Karachi — 350 retail units.' },
  { mark: 'Today', shape: SHAPE.heights, p: bySlug('heights'), image: bySlug('heights').image, side: 'left',
    title: `${inHand} developments in hand`, text: 'Across Peshawar and Islamabad, including Deans Heights — five residential blocks in Hayatabad.' },
];

type Place = [x: number, y: number, scale: number];
const HERO_PLACE: Place = [0, 0.55, 1];
const STORY_PLACES: Place[] = [HERO_PLACE, ...STORY.map<Place>(s => [s.side === 'left' ? 2.5 : -2.5, 0, 0.74])];
const MAP_PLACE: Place = [2.4, 0, 1];
const END_PLACE: Place = [0, 1.2, 0.85];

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
  const phaseRef = useRef<Phase>('loading');
  const [phase, setPhase] = useState<Phase>('loading');
  const [active, setActive] = useState(0);
  const [nav, setNav] = useState<{ id: string; label: string }[]>([]);
  const [here, setHere] = useState(0);

  const go = useCallback((p: Phase) => { phaseRef.current = p; setPhase(p); }, []);

  const scrollToId = (id: string) => {
    const el = document.getElementById(id)!;
    if (lenis.current) lenis.current.scrollTo(el, { duration: 1.6 });
    else el.scrollIntoView();
  };

  const playIntro = useCallback(() => {
    const e = engine.current; if (!e) return;
    timeline.current?.kill();
    lenis.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    hero.current = 0; setActive(0);
    e.setActive(true);
    e.uniforms.uPhoto.value = 0;
    e.uniforms.uProgress.value = 0;
    e.setPair(SHAPE.stars, SHAPE.logo);
    e.place(...HERO_PLACE);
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
    let cancelled = false, smooth = 0, current = -1;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    if (!reduced) lenis.current = new Lenis({ lerp: 0.09 });

    const all = <T extends Element = HTMLElement>(s: string) => Array.from(el.querySelectorAll<T & HTMLElement>(s));
    const named = all('[data-nav]'), solids = all('[data-solid]'), story = all('[data-story]');
    const mapScene = el.querySelector<HTMLElement>('[data-map]')!, endScene = el.querySelector<HTMLElement>('[data-end]')!;
    const labels = all('.cst-city'), bar = el.querySelector<HTMLElement>('.cst-bar i')!;
    setNav(named.map(s => ({ id: s.id, label: s.dataset.nav! })));

    // content blocks rise into place the first time they are seen
    const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in'); reveal.unobserve(entry.target); }
    }), { threshold: 0.15 });
    all('[data-in]').forEach(n => reveal.observe(n));

    const frame = (time: number) => {
      lenis.current?.raf(time * 1000);
      const vh = window.innerHeight, y = window.scrollY;
      bar.style.transform = `scaleX(${clamp(y / (document.documentElement.scrollHeight - vh))})`;
      let at = 0;
      named.forEach((s, i) => { if (s.offsetTop <= y + vh * 0.5) at = i; });
      if (at !== current) { current = at; setHere(at); }

      const e = engine.current, ready = phaseRef.current === 'ready';
      if (!e || !ready) return;

      // nothing to draw while a solid section fills the screen
      e.setActive(!solids.some(s => { const r = s.getBoundingClientRect(); return r.top <= 0 && r.bottom >= vh; }));

      const atEnd = y + vh > endScene.offsetTop;
      const atMap = !atEnd && y + vh > mapScene.offsetTop && y < mapScene.offsetTop + mapScene.offsetHeight;
      let onMap = 0, lift = 0; // lift: how far the pinned scene has already scrolled off the top

      if (atMap || atEnd) {
        // the map and the closing logo each assemble out of the stars as their section arrives
        if (timeline.current?.isActive()) timeline.current.progress(1);
        const scene = atEnd ? endScene : mapScene;
        lift = Math.max(0, y + vh - (scene.offsetTop + scene.offsetHeight));
        const t = clamp((y + vh - scene.offsetTop) / (vh * 1.1));
        e.setPair(SHAPE.stars, atEnd ? SHAPE.logo : SHAPE.map);
        e.uniforms.uProgress.value = t;
        e.uniforms.uPhoto.value = 0;
        e.place(...(atEnd ? END_PLACE : MAP_PLACE));
        onMap = atMap ? clamp((t - 0.75) / 0.25) : 0;
      } else {
        // story: each change happens during the one screen before the next scene arrives
        let target = 0;
        for (let i = 1; i < story.length; i++) target += clamp((y - (story[i].offsetTop - vh)) / vh);
        smooth = reduced ? target : lerp(smooth, target, 0.16);
        if (timeline.current?.isActive()) {
          if (smooth < 0.04) { e.setArcs(0); return; } // the hero picker owns the particles at the top
          timeline.current.progress(1);
        }
        const shapes = [heroShape(hero.current), ...STORY.map(s => s.shape)];
        const i = Math.min(shapes.length - 2, Math.floor(smooth)), f = clamp(smooth - i);
        const a = shapes[i], b = shapes[i + 1], t = clamp((f - 0.22) / 0.56);
        e.setPair(a, b);
        e.uniforms.uProgress.value = t;
        const arriving = f >= 0.5;
        const alpha = arriving ? clamp((f - 0.74) / 0.18) : 1 - clamp((f - 0.08) / 0.18);
        e.uniforms.uPhoto.value = e.setPhoto(arriving ? b : a) ? alpha : 0;
        const from = STORY_PLACES[i], to = STORY_PLACES[i + 1];
        e.place(lerp(from[0], to[0], t), lerp(from[1], to[1], t), lerp(from[2], to[2], t));
      }

      // the canvas leaves with its scene, so the particles never slide over the text or the footer
      hostRef.current!.style.transform = lift ? `translateY(${-lift}px)` : '';

      e.setArcs(onMap);
      labels.forEach((label, c) => {
        const point = e.cityOnScreen(c);
        label.style.opacity = String(onMap);
        label.style.transform = `translate(${point.x}px,${point.y - lift}px)`;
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
          e.place(...HERO_PLACE);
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
      reveal.disconnect();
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

      <div className="cst-loader" aria-hidden={phase === 'ready'}>
        {phase === 'loading' && <p role="status">Gathering light…</p>}
        {phase === 'intro' && <button type="button" onClick={skip}>Skip intro</button>}
      </div>

      <header className="cst-top">
        <button type="button" className="cst-brand" onClick={() => scrollToId('cst-home')}>Deans <span>Group of Companies</span></button>
        {nav[here] && <p className="cst-where" aria-hidden="true"><b>{String(here + 1).padStart(2, '0')} / {String(nav.length).padStart(2, '0')}</b>{nav[here].label}</p>}
        <nav aria-label="Primary">
          <button type="button" onClick={() => scrollToId('cst-portfolio')}>Portfolio</button>
          <button type="button" onClick={() => scrollToId('cst-companies')}>Companies</button>
          <button type="button" onClick={() => scrollToId('cst-contact')}>Contact</button>
          {!still && <button type="button" onClick={playIntro}>Replay intro</button>}
        </nav>
        <div className="cst-bar" aria-hidden="true"><i /></div>
      </header>

      <nav className="cst-rail" aria-label="Page sections">
        {nav.map((n, i) => (
          <button type="button" key={n.id} aria-current={i === here} onClick={() => scrollToId(n.id)}>
            <span>{n.label}</span><em>{String(i + 1).padStart(2, '0')}</em>
          </button>
        ))}
      </nav>

      {CITIES.map(c => <span className="cst-city" key={c.name} aria-hidden="true"><b>{c.name}</b></span>)}

      {/* 01 hero */}
      <section className="cst-scene cst-hero-scene" id="cst-home" data-nav="Landmarks" data-story>
        {still && <Image className="cst-still" src={project.image} alt={project.name} width={1200} height={800} />}
        <div className="cst-hero">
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
        <p className="cst-scrollcue" aria-hidden="true">Scroll</p>
      </section>

      <Figures />

      {/* 03 story */}
      <div id="cst-story" data-nav="Our story">
        {STORY.map((s, i) => (
          <section className={`cst-scene cst-chapter ${s.side}`} key={s.mark} data-story>
            {i === 0 && (
              <div className="cst-chapter-head">
                <span className="cst-num">03</span>
                <p className="cst-eyebrow">Our story, 1971 to today</p>
              </div>
            )}
            {still && <Image className="cst-still" src={s.image} alt={s.p.name} width={1200} height={800} />}
            <div className="cst-card">
              <p className="cst-year">{s.mark}</p>
              <p className="cst-eyebrow">{s.p.name} · {s.p.city}</p>
              <h2>{s.title}</h2>
              <p className="cst-text">{s.text}</p>
              <Link className="cst-link" href={projectHref(s.p.slug)}>View project</Link>
            </div>
          </section>
        ))}
      </div>

      <Latest />
      <Portfolio />
      <Companies />

      {/* 07 map */}
      <section className="cst-scene cst-map-scene" id="cst-map" data-nav="Map" data-map>
        <div className="cst-pin">
          <div className="cst-map">
            <span className="cst-num">07</span>
            <p className="cst-eyebrow">The Deans landscape</p>
            <h2>Where Deans <em>builds</em></h2>
            <ul>
              {CITIES.map(c => (
                <li key={c.name}><span>{c.name}</span><span>{PROJECTS.filter(p => p.city === c.name).length}</span></li>
              ))}
            </ul>
            <Link className="cst-link" href="/#locations">Explore the live map</Link>
          </div>
        </div>
      </section>

      <ValuesNews />
      <Newsletter />

      {/* closing logo */}
      <section className="cst-scene cst-end-scene" data-end>
        <div className="cst-pin">
          <div className="cst-end">
            <h2>Speak to a person, <em>not a portal.</em></h2>
            <button type="button" className="cst-link" onClick={() => scrollToId('cst-home')}>Back to the top</button>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
