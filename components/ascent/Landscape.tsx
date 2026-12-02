'use client';

/* Floor 3 of The Ascent, "The Deans Landscape": the same real map and behaviour as Version A,
   recoloured like an architect's site plan. Click a city to open its projects and fly there;
   click a project or pin to glide to it. */
import 'maplibre-gl/dist/maplibre-gl.css';
import Image from 'next/image';
import Link from '@/components/HardLink';
import type { Map as MLMap, Marker } from 'maplibre-gl';
import { useEffect, useRef, useState } from 'react';
import { themeStyle } from '@/components/home/LocationsMap';
import { PROJECTS, projectHref, type Project } from '@/lib/projects';

const STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';
const CITIES = ['Peshawar', 'Islamabad', 'Karachi'] as const;
const PALETTE = {
  bg: '#F1EBDD', bg2: '#F6F2E8', line: '#DDD3BC', ink: '#10301F', inkSoft: '#8C7546', muted: '#A99A78',
  tint: '#DDE3CF', water: '#CFD9D2', waterLine: '#A8BCB3',
};
const count = (n: number) => `${n} ${n === 1 ? 'project' : 'projects'}`;

type Api = { project: (p: Project) => void; city: (c: Project['city']) => void; all: () => void };

export default function Landscape() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const markers = useRef<Record<string, Marker>>({});
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [openCity, setOpenCity] = useState<Project['city'] | null>('Peshawar');
  const [active, setActive] = useState<Project | null>(null);
  const [dropped, setDropped] = useState(false);

  useEffect(() => {
    const section = root.current!, host = canvas.current!;
    let map: MLMap | null = null, cancelled = false, settled = false, timer = 0;
    const fail = () => {
      if (settled || cancelled) return;
      settled = true; setStatus('failed'); map?.remove(); map = null;
    };

    async function start() {
      timer = window.setTimeout(fail, 10000);
      try {
        const [gl, res] = await Promise.all([import('maplibre-gl'), fetch(STYLE_URL)]);
        if (!res.ok) throw new Error('style');
        const style = themeStyle(await res.json(), PALETTE);
        if (cancelled || settled) return;
        gl.setWorkerUrl('/vendor/maplibre-gl-worker.js'); // see scripts/copy-vendor.mjs
        const m = new gl.Map({
          container: host, style, center: [69.5, 30.2], zoom: 4.4, attributionControl: false,
          // on touch screens one finger scrolls the page and two move the map, so the page never gets stuck
          cooperativeGestures: window.matchMedia('(pointer: coarse)').matches,
        });
        map = m;
        m.addControl(new gl.AttributionControl({ compact: true }));
        m.addControl(new gl.NavigationControl({ showCompass: false }), 'top-right');
        m.on('error', () => { /* isolated tile or glyph errors: keep the map */ });
        m.on('load', () => {
          if (cancelled || settled) return;
          settled = true; window.clearTimeout(timer);
          const bounds = (list: Project[]) => list.reduce((b, p) => b.extend([p.lng, p.lat]), new gl.LngLatBounds());
          // `essential` keeps the flights animating even when the system has reduced motion on
          const all = (duration: number) => m.fitBounds(bounds(PROJECTS), { padding: 70, maxZoom: 6, duration, essential: true });
          api.current = {
            project: p => {
              setActive(p); setOpenCity(p.city);
              m.flyTo({ center: [p.lng, p.lat], zoom: 14.5, curve: 1.4, speed: 0.8, essential: true });
            },
            city: c => {
              setActive(null);
              m.fitBounds(bounds(PROJECTS.filter(p => p.city === c)), { padding: 90, maxZoom: 13, linear: false, curve: 1.4, speed: 0.9, essential: true });
            },
            all: () => { setActive(null); all(1500); },
          };
          PROJECTS.forEach(p => {
            const el = document.createElement('button');
            el.type = 'button';
            el.className = 'asc-pin';
            el.setAttribute('aria-label', `Show ${p.name}`);
            // pins fall city by city
            el.style.setProperty('--delay', `${CITIES.indexOf(p.city) * 450 + (PROJECTS.indexOf(p) % 4) * 70}ms`);
            el.innerHTML = '<span class="asc-pin-body"><i></i></span><span class="asc-pin-label"></span>';
            el.querySelector('.asc-pin-label')!.textContent = p.name;
            el.addEventListener('click', () => api.current?.project(p));
            markers.current[p.slug] = new gl.Marker({ element: el, anchor: 'bottom' }).setLngLat([p.lng, p.lat]).addTo(m);
          });
          all(0);
          setStatus('ready');
        });
      } catch { fail(); }
    }

    // fetch the map shortly before the floor arrives; drop the pins once it is really on screen
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); start(); } }, { rootMargin: '900px 0px' });
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); setDropped(true); } }, { threshold: 0.45 });
    near.observe(section);
    seen.observe(host);

    return () => {
      cancelled = true;
      near.disconnect(); seen.disconnect(); window.clearTimeout(timer);
      map?.remove(); api.current = null; markers.current = {};
    };
  }, []);

  useEffect(() => {
    Object.entries(markers.current).forEach(([slug, marker]) => marker.getElement().classList.toggle('active', slug === active?.slug));
  }, [active, status]);

  return (
    <section className="asc-land" data-floor ref={root}>
      <header>
        <p className="asc-eyebrow">Floor 3 · The Landscape</p>
        <h2>The Deans <em>landscape</em></h2>
      </header>

      <div className="asc-land-body">
        <div className={`asc-mapframe${dropped && status === 'ready' ? ' dropped' : ''}`}>
          <div className="asc-map" ref={canvas} data-lenis-prevent-wheel />
          {status !== 'ready' && (
            <p className="asc-map-note" role="status">
              {status === 'loading' ? 'Drawing the site plan…' : 'The live map could not be loaded. The projects are listed beside it.'}
            </p>
          )}
          {active && (
            <div className="asc-mapcard" key={active.slug}>
              <span><Image src={active.image} alt={active.name} fill sizes="260px" /></span>
              <div>
                <p className="asc-eyebrow">{active.city}</p>
                <h3>{active.name}</h3>
                <p>{active.location} · {active.statusLabel}</p>
                <Link href={projectHref(active.slug)}>View project</Link>
              </div>
            </div>
          )}
        </div>

        <div className="asc-places" data-lenis-prevent-wheel>
          {CITIES.map(city => {
            const list = PROJECTS.filter(p => p.city === city), open = openCity === city;
            return (
              <div key={city} className={open ? 'open' : undefined}>
                <button type="button" className="asc-city" aria-expanded={open}
                  onClick={() => { setOpenCity(city); api.current?.city(city); }}>
                  <b>{city}</b><span>{count(list.length)}</span>
                </button>
                {open && (
                  <ul>
                    {list.map(p => (
                      <li key={p.slug}>
                        <button type="button" aria-pressed={active?.slug === p.slug} onClick={() => api.current?.project(p)}>
                          {p.name}<span>{p.statusLabel}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
          <button type="button" className="asc-reset" onClick={() => api.current?.all()}>All of Pakistan</button>
        </div>
      </div>
    </section>
  );
}
