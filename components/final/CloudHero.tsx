'use client';

/* Hero: a still image of Deans Trade Centre. Scrolling brings clouds in at the sides, parts them,
   zooms into the centre of the building and reveals the headline. */
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import { projectHref } from '@/lib/projects';

export default function CloudHero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root.current!);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(root);
      // pin below the fixed header, not behind it
      const headerHeight = () => document.getElementById('site-header')?.offsetHeight ?? 0;
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: () => `top ${headerHeight()}px`, end: '+=170%', pin: true, scrub: 0.7, invalidateOnRefresh: true } })
        // clouds gather at the sides, then part
        .fromTo(q('.fx-cloud'), { opacity: 0 }, { opacity: 1, duration: 0.22, ease: 'power1.out' }, 0)
        .fromTo(q('.fx-cloud.left'), { xPercent: -14, scale: 1 }, { xPercent: 0, duration: 0.25, ease: 'none' }, 0)
        .fromTo(q('.fx-cloud.right'), { xPercent: 14, scale: 1 }, { xPercent: 0, duration: 0.25, ease: 'none' }, 0)
        .to(q('.fx-cloud.left'), { xPercent: -105, scale: 1.3, duration: 0.6, ease: 'power1.in' }, 0.25)
        .to(q('.fx-cloud.right'), { xPercent: 105, scale: 1.3, duration: 0.6, ease: 'power1.in' }, 0.25)
        // into the building
        .fromTo(q('.fx-hero-image'), { scale: 1 }, { scale: 1.28, duration: 1, ease: 'power1.inOut' }, 0.2)
        // then the words
        .fromTo(q('.fx-hero-shade'), { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.85)
        .fromTo(q('.fx-hero-copy > *'), { opacity: 0, y: 44 }, { opacity: 1, y: 0, stagger: 0.09, duration: 0.3, ease: 'power2.out' }, 0.95)
        .fromTo(q('.fx-hero-cue'), { opacity: 1 }, { opacity: 0, duration: 0.15 }, 0)
        .to({}, { duration: 0.3 });
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="fx-hero" ref={root} aria-label="Deans Trade Centre">
      <div className="fx-hero-image">
        <Image src="/img/home/trade-centre-hero.jpg" alt="Deans Trade Centre, Peshawar, seen from across the road" fill sizes="100vw" loading="eager" />
      </div>
      <div className="fx-cloud left" aria-hidden="true" />
      <div className="fx-cloud right" aria-hidden="true" />
      <div className="fx-hero-shade" />
      <div className="fx-hero-copy">
        <p className="fx-eyebrow">Deans Trade Centre · Peshawar</p>
        <h1>Building landmarks <em>since 1971</em></h1>
        <p>From Railway Road to Tariq Road, a family name carried on the façade of every address.</p>
        <Link className="fx-btn gold" href={projectHref('trade-centre')}>Discover the Trade Centre</Link>
      </div>
      <p className="fx-hero-cue" aria-hidden="true">Scroll</p>
    </section>
  );
}
