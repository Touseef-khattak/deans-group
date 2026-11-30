'use client';

/* Section 07 — "Take hold of the building".
   WebGL building explorer (ported from Deans-development) inside the v2 viewer frame.
   The three.js scene is a separate chunk that loads when the section approaches and
   only renders while on screen. Without WebGL it shows the project photograph. */

import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { PROJECTS, VIEWER_PROJECTS, projectHref } from '@/lib/projects';
import { prefersReducedMotion } from '../Motion';

const BuildingScene = dynamic(() => import('./BuildingScene'), {
  ssr: false,
  loading: () => <div className="v-loading">Loading 3D model…</div>,
});

let glOk: boolean | null = null;
const hasWebGL = () => {
  if (glOk === null) {
    try { const c = document.createElement('canvas'); glOk = !!(c.getContext('webgl2') || c.getContext('webgl')); }
    catch { glOk = false; }
  }
  return glOk;
};
const noSubscribe = () => () => {};

export default function ProjectViewer() {
  const [idx, setIdx] = useState(0);
  const [interacted, setInteracted] = useState(false);
  const [hintHidden, setHintHidden] = useState(false);
  const [near, setNear] = useState(false);     // mount the scene once the section approaches
  const [onScreen, setOnScreen] = useState(false);
  const gl = useSyncExternalStore(noSubscribe, hasWebGL, () => true);
  const reduced = useSyncExternalStore(noSubscribe, prefersReducedMotion, () => false);
  const stageRef = useRef<HTMLDivElement>(null);
  const needleRef = useRef<HTMLSpanElement>(null);
  const p = VIEWER_PROJECTS[idx];
  const photo = PROJECTS.find(x => x.slug === p.slug)?.image;

  useEffect(() => {
    const el = stageRef.current; if (!el) return;
    const io1 = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io1.disconnect(); } }, { rootMargin: '400px 0px' });
    const io2 = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io1.observe(el); io2.observe(el);
    return () => { io1.disconnect(); io2.disconnect(); };
  }, []);

  useEffect(() => {
    if (!interacted) return;
    const t = window.setTimeout(() => setHintHidden(true), 4000);
    return () => window.clearTimeout(t);
  }, [interacted]);

  const select = (i: number) => { setIdx(i); setInteracted(false); setHintHidden(false); };
  const turnNeedle = useCallback((deg: number) => {
    if (needleRef.current) needleRef.current.style.transform = `translateX(-50%) rotate(${-deg}deg)`;
  }, []);

  return (
    <div className="viewer" data-reveal>
      <div className="v-head" role="tablist" aria-label="Projects">
        {VIEWER_PROJECTS.map((vp, i) => (
          <button key={vp.slug} type="button" role="tab" aria-selected={i === idx} aria-controls="viewer-panel"
            className={`tab${i === idx ? ' active' : ''}`} onClick={() => select(i)}>
            <div className="t-no">{vp.no}</div>
            <div className="t-name">{vp.name}</div>
            <div className="t-kind">{vp.kind}</div>
          </button>
        ))}
      </div>
      <div className="v-body" id="viewer-panel" role="tabpanel">
        <div id="stage" ref={stageRef} dir="ltr" role="img" aria-label={`3D model of ${p.name}. Drag to orbit, scroll or pinch to zoom.`}>
          {gl ? (
            near && <BuildingScene slug={p.slug} active={onScreen} autoRotate={!interacted && !reduced}
              onInteract={() => setInteracted(true)} onAzimuth={turnNeedle} />
          ) : (
            photo && <Image className="v-photo" src={photo} alt="" fill sizes="(max-width: 900px) 100vw, 60vw" />
          )}
          <div className="dim" aria-hidden /><div className="dim-label" aria-hidden>{p.dim}</div>
          {gl && <div className="compass" aria-hidden><i>N</i><span className="needle" ref={needleRef} /></div>}
          {gl && <div className={`hint${hintHidden ? ' hide' : ''}`}><span className="dot" /><span>Drag to orbit · full 360°<span className="hint-more"> · every elevation</span></span></div>}
        </div>
        <aside className="spec" aria-live="polite">
          <div className="s-eyebrow">{p.no}</div>
          <h3>{p.name}</h3>
          <div className="s-loc">{p.kind} · {p.place}</div>
          <span className={`status ${p.status}`}>{p.statusLabel}</span>
          <dl>
            {p.specs.map(([k, val, hl]) => <div className="srow" key={k}><dt>{k}</dt><dd className={hl ? 'hl' : undefined}>{val}</dd></div>)}
          </dl>
          <div className="s-links">
            <Link className="primary" href={projectHref(p.slug)}>Project details</Link>
            <Link href="/contact">Download brochure</Link>
            <Link href="/contact#whatsapp">Ask on WhatsApp</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
