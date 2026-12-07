'use client';

/* Logo intro ("The Ascent" sequence) on Deans dark green: the logo is drawn in gold, settles into
   its true colours, then lift doors open on the hero. Plays on the first visit of a session, on every
   refresh, and when asked to replay; not when moving back to the homepage inside the site. */
import Image from 'next/image';
import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { useEffect, useRef, useState } from 'react';
import logoLines from '@/public/ascent/logo-lines.json';

const SEEN = 'deans-home-intro';
export const REPLAY_EVENT = 'deans:replay-intro';
let playedThisLoad = false;

export default function Intro({ onLock }: { onLock: (locked: boolean) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const [run, setRun] = useState(0); // bumped to start a replay
  const asked = useRef(false);

  useEffect(() => {
    const replay = () => { asked.current = true; setRun(r => r + 1); };
    window.addEventListener(REPLAY_EVENT, replay);
    return () => window.removeEventListener(REPLAY_EVENT, replay);
  }, []);

  useEffect(() => {
    const el = root.current!;
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const skip = !asked.current && (playedThisLoad || (!!sessionStorage.getItem(SEEN) && navigation?.type !== 'reload'));
    if (skip || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.style.display = 'none';
      return;
    }
    gsap.registerPlugin(DrawSVGPlugin);
    el.style.display = 'grid';
    // a refresh would otherwise restore the old scroll position behind the doors
    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    onLock(true);
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      timeline.current = gsap.timeline({
        // hidden, never unmounted: the pinned scroll scenes move the siblings around it, so React
        // could not insert it again for a replay
        onComplete: () => { asked.current = false; playedThisLoad = true; sessionStorage.setItem(SEEN, '1'); onLock(false); el.style.display = 'none'; },
      })
        .set(q('.fx-mark img'), { opacity: 0 })
        .set(q('.fx-mark-fill'), { opacity: 0 })
        .set(q('.fx-mark-line'), { opacity: 1 })
        .fromTo(q('.fx-mark-line'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.5, stagger: 0.012, ease: 'power2.inOut' })
        .to(q('.fx-mark-fill'), { opacity: 1, duration: 0.5 }, '-=0.35')
        .to(q('.fx-mark img'), { opacity: 1, duration: 0.55 }, '+=0.15')
        .to(q('.fx-mark svg'), { opacity: 0, duration: 0.55 }, '<')
        .to(q('.fx-mark, .fx-skip'), { opacity: 0, duration: 0.45 }, '+=0.45')
        .to(q('.fx-door-l'), { xPercent: -101, duration: 1.1, ease: 'power4.inOut' })
        .to(q('.fx-door-r'), { xPercent: 101, duration: 1.1, ease: 'power4.inOut' }, '<');
    }, el);
    return () => { ctx.revert(); onLock(false); };
  }, [onLock, run]);

  return (
    <div className="fx-intro" ref={root}>
      <div className="fx-door fx-door-l" />
      <div className="fx-door fx-door-r" />
      <div className="fx-mark">
        <svg viewBox={`0 0 ${logoLines.w} ${logoLines.h}`} aria-hidden="true">
          {/* one even-odd path for the fill keeps the insides of letters open */}
          <path className="fx-mark-fill" d={logoLines.paths.join(' ')} fillRule="evenodd" />
          {logoLines.paths.map((d, i) => <path className="fx-mark-line" d={d} key={i} />)}
        </svg>
        <Image src="/img/logos/deans-group.png" alt="Deans Group of Companies" width={900} height={508} loading="eager" />
      </div>
      <button type="button" className="fx-skip" onClick={() => timeline.current?.progress(1)}>Skip intro</button>
    </div>
  );
}
