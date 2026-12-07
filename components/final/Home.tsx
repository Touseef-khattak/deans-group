'use client';

/* The final homepage from the client's staging feedback. `full` adds the sections the brief did
   not mention, so the client can compare the two. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useCallback, useEffect, useRef } from 'react';
import StoryFlythrough from '@/components/home/StoryFlythrough';
import CloudHero from './CloudHero';
import { Brands, Companies, FollowAndSubscribe, Portfolio, Viewer } from './extras';
import Intro from './Intro';
import Landscape from './Landscape';
import { CoreValues, Decades, Latest, Rooftop } from './sections';
import './final.css';

export default function Home({ full = false }: { full?: boolean }) {
  const lenis = useRef<Lenis | null>(null);
  const locked = useRef(false);

  const lock = useCallback((on: boolean) => {
    locked.current = on;
    document.documentElement.style.overflow = on ? 'hidden' : '';
    if (on) lenis.current?.stop(); else lenis.current?.start();
    // the scrollbar is hidden while locked, so pinned scenes measured then are a scrollbar too wide
    if (!on) requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const smooth = new Lenis({ lerp: 0.09 });
    lenis.current = smooth;
    if (locked.current) smooth.stop();
    smooth.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => smooth.raf(t * 1000);
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); smooth.destroy(); lenis.current = null; };
  }, []);

  return (
    <main id="main" className="home fx">
      <Intro onLock={lock} />
      <CloudHero />
      <Decades />
      <Latest />
      {full && (
        <>
          <StoryFlythrough />
          <Portfolio />
          <Companies />
        </>
      )}
      <Landscape />
      {full && (
        <>
          <Viewer />
          <Brands />
        </>
      )}
      <CoreValues />
      {full && <FollowAndSubscribe />}
      <Rooftop />
    </main>
  );
}
