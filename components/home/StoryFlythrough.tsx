'use client';

/* Section 03 — "The story starts on Railway Road".
   Server-renders the v2 heritage timeline (readable by search engines, and the
   version reduced-motion / no-WebGL visitors keep). Capable browsers upgrade it to
   the scroll-driven 3D fly-through: a tall track with a sticky full-screen stage;
   three.js loads only when the visitor nears the section. */

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { PROJECTS } from '@/lib/projects';
import { prefersReducedMotion } from '../Motion';
import { T } from '../Lang';
import type { FlyHandle } from '@/lib/flythrough';
import './story-flythrough.css';

const TIMELINE = [
  { y: '1971', h: 'Nasir Mansion', p: '60,000 sq ft on Railway Road No. 2 — 48 shops, 43 offices, and the group’s first name on a façade.', gold: true },
  { y: '1982', h: 'Shahab Flats', p: 'Kohat Road. 42 apartments across a multi-tower residential complex — the move into housing.' },
  { y: '1998', h: 'The Deans Hotel site', p: 'Mr. Nasir Jamal brings together family capital and an investor network to win the historic 57-kanal site at public auction.', gold: true },
  { y: '2004', h: 'Karachi', p: 'Deans Shopping Mall opens on Tariq Road — 350 retail units, and a national footprint.' },
  { y: '2006–08', h: 'University Road', p: 'Deans Apartments and Deans Complex establish the group in premium Peshawar residential.' },
  { y: 'Today', h: 'Six companies', p: 'Development, industry, fitness, energy and — new as of 2026 — hospitality, led by Chairman & Chief Executive Mr. Nasir Jamal.', gold: true },
];

const LEDE = 'In 1971 Mr. Jamal ud Din Khan built Nasir Mansion on Railway Road, Peshawar Cantt, and named it after his son. Fifty-five years later the family is still building on the same principle: put the name on the building, then live up to it.';

/* Can this browser run the 3D journey? Checked once per page load (a WebGL probe isn't free). */
let canGL: boolean | null = null;
function canRunGL() {
  if (canGL === null) {
    try {
      const c = document.createElement('canvas');
      canGL = !prefersReducedMotion() && !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch { canGL = false; }
  }
  return canGL;
}
const noSubscribe = () => () => {};

function StaticStory() {
  return (
    <div className="wrap">
      <div className="sec-head" data-reveal>
        <div className="eyebrow">Section 03</div>
        <h2 id="story-title"><T en="The story starts on Railway Road" ur="ہماری کہانی" /></h2>
        <span className="note">Heritage · 1971 to today</span>
      </div>
      <div className="story">
        <div data-reveal>
          <p className="lede">{LEDE}</p>
          <div className="frame">
            <Image src="/img/projects/nasir-mansion-aerial.jpg" alt="Nasir Mansion, Peshawar Cantt" width={1651} height={953}
              sizes="(max-width: 900px) 100vw, 40vw" />
          </div>
        </div>
        <div className="timeline" data-reveal-group="tl">
          {TIMELINE.map(t => (
            <div className={`tl${t.gold ? ' gold' : ''}`} key={t.y} data-reveal>
              <div className="y">{t.y}</div><h4>{t.h}</h4><p>{t.p}</p>
            </div>
          ))}
        </div>
      </div>
      <p style={{ marginTop: 'var(--space-4)' }}>
        <Link className="text-link" href="/about">The full story <span className="arrow">→</span></Link>
      </p>
    </div>
  );
}

function FlyStage({ trackRef, stageRef, canvasRef }: {
  trackRef: React.RefObject<HTMLDivElement | null>; stageRef: React.RefObject<HTMLDivElement | null>; canvasRef: React.RefObject<HTMLCanvasElement | null>;
}) {
  return (
    <div className="sf-track" ref={trackRef}>
      <div className="sf-stage" ref={stageRef}>
        <canvas ref={canvasRef} aria-hidden />
        <div className="sf-vignette" aria-hidden />

        <div className="sf-intro">
          <div className="eyebrow on-dark">Section 03 · Heritage, 1971 to today</div>
          <h2 id="story-title"><T en="The story starts on Railway Road" ur="ہماری کہانی" /></h2>
          <p>{LEDE}</p>
          <div className="sf-cue">Scroll to travel 1971 → today<i /></div>
        </div>

        <div className="sf-card" role="status" aria-live="polite">
          <div className="sf-top"><div className="sf-no"><b>01</b> / {PROJECTS.length}</div><span className="sf-pill">Completed</span></div>
          <h3 className="sf-name">Nasir Mansion</h3>
          <div className="sf-kind" />
          <div className="sf-loc" />
        </div>

        <nav className="sf-rail" aria-label="Jump to a development">
          {PROJECTS.map((p, i) => (
            <button type="button" key={p.slug} data-k={i + 1} aria-label={`Go to ${p.name}`}><span>{p.name}</span><i /></button>
          ))}
        </nav>

        <div className="sf-outro">
          <h3>Built for more.</h3>
          <p>Fifty-five years, eleven landmarks, three cities — and the next chapter already rising.</p>
          <div className="sf-btns">
            <Link className="cta primary" href="/about">The full story <span className="arrow">→</span></Link>
            <Link className="cta ghost on-dark" href="/developments">All 11 projects</Link>
            <button className="cta ghost on-dark" type="button" data-sf-replay>Replay</button>
          </div>
        </div>

        <a className="sf-skip" href="#after-story">Skip the story <span aria-hidden>↓</span></a>
        <div className="sf-progress" aria-hidden><i /></div>
      </div>
    </div>
  );
}

export default function StoryFlythrough() {
  // server (and first client paint) render the static timeline; capable browsers then upgrade
  const capable = useSyncExternalStore(noSubscribe, canRunGL, () => false);
  const [failed, setFailed] = useState(false);
  const mode = capable && !failed ? 'gl' : 'static';
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (mode !== 'gl') return;
    const track = trackRef.current, stage = stageRef.current, canvas = canvasRef.current;
    if (!track || !stage || !canvas) return;
    let handle: FlyHandle | null = null;
    let cancelled = false;
    let visible = false;

    const run = new IntersectionObserver(([e]) => { visible = e.isIntersecting; handle?.setRunning(visible); });
    // dark header while the stage is under it (track crosses the top ~100px of the viewport)
    const html = document.documentElement;
    const under = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) html.dataset.header = 'dark'; else delete html.dataset.header;
    }, { rootMargin: '0px 0px -88% 0px' });
    under.observe(track);
    const boot = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      boot.disconnect();
      try {
        const { createFlythrough } = await import('@/lib/flythrough');
        if (cancelled) return;
        handle = createFlythrough({ stage, track, canvas, coarse: window.matchMedia('(pointer: coarse)').matches });
        stage.classList.add('ready');
        handle.setRunning(visible);
      } catch {
        if (!cancelled) setFailed(true);   // WebGL context failed: keep the timeline
      }
    }, { rootMargin: '150% 0px' });          // start loading ~1.5 screens before it arrives
    boot.observe(track);
    run.observe(track);

    return () => {
      cancelled = true; boot.disconnect(); run.disconnect(); under.disconnect(); handle?.destroy();
      delete html.dataset.header;
    };
  }, [mode]);

  return (
    <section id="story" className={`story-fly is-${mode}`} aria-labelledby="story-title">
      {mode === 'gl' ? <FlyStage trackRef={trackRef} stageRef={stageRef} canvasRef={canvasRef} /> : <StaticStory />}
      <div id="after-story" />
    </section>
  );
}
