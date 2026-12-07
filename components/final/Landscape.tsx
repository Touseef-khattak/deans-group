'use client';

/* The Deans Landscape: a real map styled in the night palette of "Constellation" (deep green, gold
   borders, glowing cities, arcs of light) with the project directory and fly-to behaviour of
   "The Ascent". Zoomed out it shows the three cities; zoomed in, the individual projects. */
import 'maplibre-gl/dist/maplibre-gl.css';
import Image from 'next/image';
import Link from 'next/link';
import type { Map as MLMap, Marker, GeoJSONSource } from 'maplibre-gl';
import { useEffect, useRef, useState } from 'react';
import { themeStyle } from '@/components/home/LocationsMap';
import { PROJECTS, projectHref, type Project } from '@/lib/projects';

const STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';
const CITIES = ['Peshawar', 'Islamabad', 'Karachi'] as const;
const PALETTE = {
  bg: '#10261B', bg2: '#142D20', line: '#244635', ink: '#E9EFE9', inkSoft: '#9C8454', muted: '#476B57',
  tint: '#18382A', water: '#0A1B13', waterLine: '#2A5340',
};
const CITY_ZOOM = 8; // below this the map shows cities, above it projects
const count = (n: number) => `${n} ${n === 1 ? 'project' : 'projects'}`;

type LngLat = [number, number];
const centre = (city: Project['city']): LngLat => {
  const list = PROJECTS.filter(p => p.city === city);
  return [list.reduce((s, p) => s + p.lng, 0) / list.length, list.reduce((s, p) => s + p.lat, 0) / list.length];
};
/* a curved route between two cities */
const arc = (a: LngLat, b: LngLat, bend: number): LngLat[] => {
  const mid: LngLat = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend];
  return Array.from({ length: 81 }, (_, i) => {
    const t = i / 80, u = 1 - t;
    return [u * u * a[0] + 2 * u * t * mid[0] + t * t * b[0], u * u * a[1] + 2 * u * t * mid[1] + t * t * b[1]];
  });
};

type Api = { project: (p: Project) => void; city: (c: Project['city']) => void; all: () => void };

export default function Landscape() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const markers = useRef<Record<string, Marker>>({});
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [openCity, setOpenCity] = useState<Project['city'] | null>('Peshawar');
  const [active, setActive] = useState<Project | null>(null);

  useEffect(() => {
    const section = root.current!, host = canvas.current!;
    let map: MLMap | null = null, cancelled = false, settled = false, timer = 0, raf = 0, visible = false;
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
        // borders in gold, as on the Constellation map
        style.layers.forEach(layer => {
          if (layer.type === 'line' && 'source-layer' in layer && layer['source-layer'] === 'boundary') {
            layer.paint = { ...layer.paint, 'line-color': '#D9BE84', 'line-opacity': 0.75, 'line-dasharray': [1, 1.6] };
          }
        });
        if (cancelled || settled) return;
        gl.setWorkerUrl('/vendor/maplibre-gl-worker.js'); // see scripts/copy-vendor.mjs
        const m = new gl.Map({
          container: host, style, center: [70, 30], zoom: 4.6, attributionControl: false,
          // on touch screens one finger scrolls the page and two move the map
          cooperativeGestures: window.matchMedia('(pointer: coarse)').matches,
        });
        map = m;
        m.addControl(new gl.AttributionControl({ compact: true }));
        m.addControl(new gl.NavigationControl({ showCompass: false }), 'top-right');
        m.on('error', () => { /* isolated tile or glyph errors: keep the map */ });
        m.on('load', () => {
          if (cancelled || settled) return;
          settled = true; window.clearTimeout(timer);

          const [psh, isb, khi] = CITIES.map(centre);
          const routes = [arc(psh, isb, 0.55), arc(psh, khi, 0.16), arc(isb, khi, -0.16)];
          m.addSource('routes', { type: 'geojson', data: { type: 'FeatureCollection', features: routes.map(c => ({ type: 'Feature' as const, properties: {}, geometry: { type: 'LineString' as const, coordinates: c } })) } });
          m.addLayer({ id: 'route-glow', type: 'line', source: 'routes', maxzoom: CITY_ZOOM, paint: { 'line-color': '#F2D79B', 'line-width': 7, 'line-blur': 7, 'line-opacity': 0.45 } });
          m.addLayer({ id: 'route-line', type: 'line', source: 'routes', maxzoom: CITY_ZOOM, paint: { 'line-color': '#F6E3B4', 'line-width': 1.2, 'line-opacity': 0.8 } });
          const lights = (t: number) => ({ type: 'FeatureCollection' as const, features: routes.map((c, i) => ({ type: 'Feature' as const, properties: {}, geometry: { type: 'Point' as const, coordinates: c[Math.floor(((t + i / 3) % 1) * 80)] } })) });
          m.addSource('lights', { type: 'geojson', data: lights(0) });
          m.addLayer({ id: 'light', type: 'circle', source: 'lights', maxzoom: CITY_ZOOM, paint: { 'circle-radius': 4, 'circle-color': '#FFF4D6', 'circle-blur': 0.35, 'circle-stroke-width': 6, 'circle-stroke-color': 'rgba(255,224,150,0.25)' } });
          if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            const run = (now: number) => {
              if (visible && m.getZoom() < CITY_ZOOM) (m.getSource('lights') as GeoJSONSource).setData(lights((now / 4200) % 1));
              raf = requestAnimationFrame(run);
            };
            raf = requestAnimationFrame(run);
          }

          const bounds = (list: Project[]) => list.reduce((b, p) => b.extend([p.lng, p.lat]), new gl.LngLatBounds());
          // `essential` keeps the flights animating even when the system has reduced motion on
          const all = (duration: number) => m.fitBounds(bounds(PROJECTS), { padding: 70, maxZoom: 6, duration, essential: true });
          api.current = {
            project: p => {
              setActive(p); setOpenCity(p.city);
              m.flyTo({ center: [p.lng, p.lat], zoom: 15, curve: 1.4, speed: 0.8, essential: true });
            },
            city: c => {
              setActive(null);
              m.fitBounds(bounds(PROJECTS.filter(p => p.city === c)), { padding: 90, maxZoom: 13, linear: false, curve: 1.4, speed: 0.9, essential: true });
            },
            all: () => { setActive(null); all(1500); },
          };

          CITIES.forEach(city => {
            const el = document.createElement('button');
            el.type = 'button';
            el.className = `fx-cityglow${city === 'Peshawar' ? ' left' : ''}`;
            el.setAttribute('aria-label', `Show projects in ${city}`);
            el.innerHTML = '<i></i><span></span>';
            el.querySelector('span')!.textContent = city;
            el.addEventListener('click', () => { setOpenCity(city); api.current?.city(city); });
            new gl.Marker({ element: el, anchor: 'center' }).setLngLat(centre(city)).addTo(m);
          });
          PROJECTS.forEach(p => {
            const el = document.createElement('button');
            el.type = 'button';
            el.className = 'fx-pin';
            el.setAttribute('aria-label', `Show ${p.name}`);
            el.innerHTML = '<i></i><span></span>';
            el.querySelector('span')!.textContent = p.name;
            el.addEventListener('click', () => api.current?.project(p));
            markers.current[p.slug] = new gl.Marker({ element: el, anchor: 'center' }).setLngLat([p.lng, p.lat]).addTo(m);
          });
          const level = () => host.classList.toggle('near', m.getZoom() >= CITY_ZOOM);
          m.on('zoom', level);
          all(0);
          level();
          setStatus('ready');
        });
      } catch { fail(); }
    }

    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); start(); } }, { rootMargin: '800px 0px' });
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    near.observe(section);
    seen.observe(section);

    return () => {
      cancelled = true;
      near.disconnect(); seen.disconnect(); window.clearTimeout(timer); cancelAnimationFrame(raf);
      map?.remove(); api.current = null; markers.current = {};
    };
  }, []);

  useEffect(() => {
    Object.entries(markers.current).forEach(([slug, marker]) => marker.getElement().classList.toggle('active', slug === active?.slug));
  }, [active, status]);

  return (
    <section className="fx-sec fx-dark fx-land" id="locations" ref={root}>
      <div className="fx-wrap">
        <header data-reveal>
          <p className="fx-eyebrow">The Deans Landscape</p>
          <h2>Where Deans <em>builds</em></h2>
        </header>
        <div className="fx-land-body">
          <div className="fx-mapframe">
            <div className="fx-map" ref={canvas} data-lenis-prevent-wheel />
            {status !== 'ready' && (
              <p className="fx-map-note" role="status">
                {status === 'loading' ? 'Loading the map…' : 'The live map could not be loaded. The projects are listed beside it.'}
              </p>
            )}
            {active && (
              <div className="fx-mapcard" key={active.slug}>
                <span><Image src={active.image} alt={active.name} fill sizes="130px" /></span>
                <div>
                  <p className="fx-eyebrow">{active.city}</p>
                  <h3>{active.name}</h3>
                  <p>{active.location} · {active.statusLabel}</p>
                  <Link className="fx-link" href={projectHref(active.slug)}>View project</Link>
                </div>
              </div>
            )}
          </div>

          <div className="fx-places" data-lenis-prevent-wheel>
            {CITIES.map(city => {
              const list = PROJECTS.filter(p => p.city === city), open = openCity === city;
              return (
                <div key={city} className={open ? 'open' : undefined}>
                  <button type="button" className="fx-city" aria-expanded={open}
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
            <button type="button" className="fx-btn outline" onClick={() => api.current?.all()}>All of Pakistan</button>
          </div>
        </div>
      </div>
    </section>
  );
}
