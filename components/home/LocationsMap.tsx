'use client';

/* Section 05 — "The Deans Landscape".
   Real geographic map (MapLibre GL + OpenFreeMap vector tiles, recoloured to the
   v2 palette), loaded only when the section approaches. If the library, style or
   tiles can't load within 8 s, the stylised CSS-3D map from v2 takes over so the
   section never breaks. */

import 'maplibre-gl/dist/maplibre-gl.css';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Map as MLMap, Marker, Popup, LngLatBounds, StyleSpecification, LayerSpecification } from 'maplibre-gl';
import { PROJECTS, projectHref, type Project } from '@/lib/projects';

const STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';
const CITY_ORDER = ['Peshawar', 'Islamabad', 'Karachi'] as const;

/* recolour the stock style: neutral basemap, brand green kept for pins / active states */
const PALETTE = {
  bg: '#F0EEE8', bg2: '#F7F6F2', line: '#E4E1DA', ink: '#14181A', inkSoft: '#4B5359', muted: '#7C8388',
  tint: '#E6F1EA', water: '#DCE6E6', waterLine: '#B9C7C7',
};

export function themeStyle(style: StyleSpecification, palette: typeof PALETTE = PALETTE): StyleSpecification {
  const { bg: BG, bg2: BG2, line: LINE, ink: INK, inkSoft: INKSOFT, muted: MUTED, tint: BRANDTINT, water: WATER, waterLine: WATERLINE } = palette;
  const layers = style.layers.map(layer => {
    const L = { ...layer, paint: { ...(('paint' in layer && layer.paint) || {}) }, layout: { ...(('layout' in layer && layer.layout) || {}) } } as
      LayerSpecification & { paint: Record<string, unknown>; layout: Record<string, unknown>; 'source-layer'?: string };
    const id = L.id.toLowerCase(), sl = (L['source-layer'] || '').toLowerCase();
    const orig = ('paint' in layer && layer.paint ? layer.paint : {}) as Record<string, unknown>;
    if (L.type === 'background') { L.paint['background-color'] = BG; return L; }
    if (sl === 'water') {
      if (L.type === 'fill') L.paint['fill-color'] = WATER;
      if (L.type === 'line') L.paint['line-color'] = WATERLINE;
    }
    if (sl === 'waterway' && L.type === 'line') L.paint['line-color'] = WATERLINE;
    if ((sl === 'landcover' || sl === 'landuse' || sl === 'park') && L.type === 'fill') {
      L.paint['fill-color'] = /park|wood|grass|forest|farmland|cemetery|nature|golf/.test(id) ? BRANDTINT : BG2;
      L.paint['fill-opacity'] = (orig['fill-opacity'] as number | undefined) ?? 0.7;
    }
    if (sl === 'building') {
      if (L.type === 'fill') { L.paint['fill-color'] = LINE; L.paint['fill-opacity'] = 0.5; }
      if (L.type === 'line') L.paint['line-color'] = LINE;
    }
    if (sl === 'boundary' && L.type === 'line') { L.paint['line-color'] = MUTED; L.paint['line-dasharray'] = [2, 2]; }
    if (sl === 'transportation' || sl === 'transportation_name') {
      if (L.type === 'line') {
        const major = /motorway|trunk|primary/.test(id);
        L.paint['line-color'] = major ? INKSOFT : MUTED;
        if (!major) L.paint['line-opacity'] = (orig['line-opacity'] as number | undefined) ?? 0.5;
      }
      if (L.type === 'symbol') { L.paint['text-color'] = INKSOFT; L.paint['text-halo-color'] = BG; L.paint['text-halo-width'] = 1.2; }
    }
    if (sl === 'place' && L.type === 'symbol') { L.paint['text-color'] = INK; L.paint['text-halo-color'] = BG; L.paint['text-halo-width'] = 1.4; }
    if (sl === 'poi' || sl === 'housenumber' || id.includes('poi')) L.layout.visibility = 'none';
    return L;
  });
  return { ...style, layers };
}

/* ------------------------------------------------------------ stylised fallback (v2) */
const PK_PATH = 'M337.2,69.1 L353.4,81 L359.9,100.5 L396,110.8 L374.8,132.2 L350.4,135.9 L317.1,129.7 L306.4,140.7 L314.1,163 L321.7,180.2 L339.4,192.7 L320.7,207.4 L321.1,225.6 L299.8,251.1 L286.1,276.9 L263.1,303.6 L237.6,301.6 L213.5,328.3 L227.8,339.7 L230.3,359.3 L242.7,372.2 L247,394 L198.7,393.9 L184.1,410.9 L168.1,404.5 L161.5,386.2 L144.6,366.8 L104.2,371.6 L68.5,372.1 L37.7,375.6 L45.9,346.1 L77.6,333 L75.7,321.3 L65.3,317.1 L64.6,294.7 L43.7,283.6 L34.9,268.2 L24,254.8 L60.7,267.8 L82.7,264 L95.8,267.3 L100.2,261.7 L115.5,263.9 L144,253.3 L144.8,231.7 L157,217.3 L173.3,217.4 L175.7,210.2 L192.5,206.9 L200.6,209.3 L209.2,202.1 L208,186.9 L217.3,171.5 L231.2,165.1 L222.6,148.3 L243.5,149.1 L249.5,139.9 L248.6,130.1 L259.5,119.4 L257,106.8 L251.8,96 L264.6,84.9 L288.2,79.6 L313.3,76.7 L324.5,72 L337.2,69.1 Z';
const live = (city: Project['city']) => PROJECTS.filter(p => p.city === city).length;
const CITIES = [
  { id: 'psh', name: 'Peshawar', x: 257.6, y: 148.4, h: 96, live: live('Peshawar') },
  { id: 'isb', name: 'Islamabad', x: 291, y: 156.8, h: 68, live: live('Islamabad') },
  { id: 'khi', name: 'Karachi', x: 158.4, y: 381.2, h: 62, live: live('Karachi') },
];
const cityCount = (n: number) => `${n} ${n === 1 ? 'project' : 'projects'}`;

function FallbackMap() {
  const [yaw, setYaw] = useState(-6);
  const [hi, setHi] = useState<string | null>(null);
  const drag = useRef<{ on: boolean; x: number }>({ on: false, x: 0 });
  const TILT = 42;
  return (
    <>
      <div className="mapstage" role="img" aria-label="Stylised map of Pakistan showing Deans projects in Peshawar, Islamabad and Karachi"
        onPointerDown={e => { drag.current = { on: true, x: e.clientX }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={e => { if (!drag.current.on) return; setYaw(y => y + (e.clientX - drag.current.x) * 0.3); drag.current.x = e.clientX; }}
        onPointerUp={() => { drag.current.on = false; }}>
        <div className="mapscene">
          <div className="plate" style={{ transform: `rotateX(${TILT}deg) rotateZ(${yaw}deg)` }}>
            {Array.from({ length: 10 }, (_, i) => (
              <div className="layer" key={i} style={{ transform: `translateZ(${-(10 - i) * 2}px)` }}>
                <svg viewBox="0 0 420 480"><path className="land deep" d={PK_PATH} /></svg>
              </div>
            ))}
            <div className="layer"><svg viewBox="0 0 420 480"><path className="land" d={PK_PATH} /></svg></div>
            {CITIES.map(c => (
              <div key={c.id} className={`pin${hi === c.id ? ' hi' : ''}`}
                style={{ left: c.x, top: c.y, ['--h' as string]: `${c.h}px`, transform: `translateZ(4px) rotateZ(${-yaw}deg) rotateX(${-TILT}deg)` }}>
                <span className="dotbase" /><span className="stalk" />
                <span className="head"><b>{c.name}</b> · <em>{cityCount(c.live)}</em></span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <aside className="map-legend">
        <div className="s-eyebrow">Site locations</div>
        <h3 style={{ margin: '6px 0 14px' }}>Where Deans builds</h3>
        {CITIES.map(c => (
          <div className="city-row" key={c.id} onMouseEnter={() => setHi(c.id)} onMouseLeave={() => setHi(null)}>
            <span className="cn">{c.name}</span><span className="cv">{cityCount(c.live)}</span>
          </div>
        ))}
        <div className="map-hint">Drag the map to rotate<br />Live map unavailable — showing the overview</div>
      </aside>
    </>
  );
}

/* ------------------------------------------------------------ live map */
export default function LocationsMap() {
  const [mode, setMode] = useState<'pending' | 'geo' | 'fallback'>('pending');
  const [active, setActive] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [openCity, setOpenCity] = useState<Project['city'] | null>('Peshawar');
  const api = useRef<{ flyTo: (p: Project) => void; flyToCity: (city: Project['city']) => void; reset: () => void; markers: Record<string, Marker> } | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current, container = canvasRef.current; if (!wrap || !container) return;
    let map: MLMap | null = null, settled = false, cancelled = false, failT = 0;
    const finish = (ok: boolean) => {
      if (settled || cancelled) return; settled = true; window.clearTimeout(failT);
      setMode(ok ? 'geo' : 'fallback');
      if (!ok) { map?.remove(); map = null; }
    };

    async function start() {
      failT = window.setTimeout(() => finish(false), 8000);
      try {
        const [maplibregl, res] = await Promise.all([import('maplibre-gl'), fetch(STYLE_URL)]);
        if (!res.ok) throw new Error('style');
        const style = themeStyle(await res.json());
        if (cancelled) return;
        maplibregl.setWorkerUrl('/vendor/maplibre-gl-worker.js'); // see scripts/copy-vendor.mjs
        const m = new maplibregl.Map({ container: container!, style, center: [69.5, 32.6], zoom: 4.8, attributionControl: false });
        map = m;
        m.addControl(new maplibregl.AttributionControl({ compact: true }));
        m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
        m.on('error', () => { /* isolated tile/glyph errors — keep the map alive */ });
        m.on('load', () => {
          if (!map) return;
          const bounds: LngLatBounds = new maplibregl.LngLatBounds();
          const markers: Record<string, Marker> = {};
          const popup: Popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 20, className: 'geo-popup' });
          // `essential` keeps the fly-in animating even when the OS has reduced motion on
          const fit = (duration: number) => map!.fitBounds(bounds, { padding: 60, maxZoom: 6, duration, essential: true });
          const flyToCity = (city: Project['city']) => {
            setActive(null); popup.remove();
            const cb = new maplibregl.LngLatBounds();
            PROJECTS.filter(p => p.city === city).forEach(p => cb.extend([p.lng, p.lat]));
            map!.fitBounds(cb, { padding: 90, maxZoom: 13, linear: false, curve: 1.4, speed: 0.9, essential: true });
          };
          const flyTo = (p: Project) => {
            setActive(p.slug); setOpenCity(p.city);
            map!.flyTo({ center: [p.lng, p.lat], zoom: 14.5, curve: 1.4, speed: 0.8, essential: true });
            const card = document.createElement('div');
            card.className = 'geo-popup-card';
            card.innerHTML = `<span class="s-eyebrow"></span><h4></h4><p></p><a class="more">View project →</a>`;
            card.querySelector('.s-eyebrow')!.textContent = p.city;
            card.querySelector('h4')!.textContent = p.name;
            card.querySelector('p')!.textContent = `${p.location} · ${p.statusLabel}`;
            card.querySelector('a')!.setAttribute('href', projectHref(p.slug));
            popup.setLngLat([p.lng, p.lat]).setDOMContent(card).addTo(map!);
          };
          PROJECTS.forEach(p => {
            const el = document.createElement('button');
            el.className = 'geo-pin'; el.type = 'button';
            el.setAttribute('aria-label', `Fly to ${p.name}`);
            el.innerHTML = '<span class="geo-pin-dot"></span><span class="geo-pin-label"></span>';
            el.querySelector('.geo-pin-label')!.textContent = p.name;
            el.addEventListener('click', () => flyTo(p));
            markers[p.slug] = new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([p.lng, p.lat]).addTo(map!);
            bounds.extend([p.lng, p.lat]);
          });
          fit(0);
          api.current = { flyTo, flyToCity, markers, reset: () => { setActive(null); popup.remove(); fit(1400); } };
          finish(true);
        });
      } catch { finish(false); }
    }

    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '300px 0px' });
    io.observe(wrap);
    return () => { cancelled = true; io.disconnect(); window.clearTimeout(failT); map?.remove(); api.current = null; };
  }, []);

  // mirror legend hover / active state onto the pins
  useEffect(() => {
    const m = api.current?.markers; if (!m) return;
    Object.entries(m).forEach(([slug, mk]) => {
      mk.getElement().classList.toggle('active', slug === active);
      mk.getElement().classList.toggle('hi', slug === hover);
    });
  }, [active, hover, mode]);

  if (mode === 'fallback') return <div className="mapwrap" data-reveal><FallbackMap /></div>;

  return (
    <div className="mapwrap" ref={wrapRef} data-reveal>
      <div className="mapstage is-geo">
        <div className="geomap" ref={canvasRef} />
        {mode === 'pending' && <div className="map-loading">Loading map…</div>}
      </div>
      <aside className="map-legend">
        <div className="s-eyebrow">Site locations</div>
        <h3 style={{ margin: '6px 0 14px' }}>Eleven addresses, three cities</h3>
        {CITY_ORDER.map(city => {
          const list = PROJECTS.filter(p => p.city === city), open = openCity === city;
          return (
            <div key={city} className={`loc-group${open ? ' open' : ''}`}>
              <button type="button" className="loc-city" aria-expanded={open}
                onClick={() => { setOpenCity(city); api.current?.flyToCity(city); }}>
                <span className="loc-name"><span className="chev" aria-hidden="true" />{city}</span>
                <span className="loc-count">{cityCount(list.length)}</span>
              </button>
              {open && list.map(p => (
                <button type="button" key={p.slug} className={`city-row${active === p.slug ? ' on' : ''}`}
                  onClick={() => api.current?.flyTo(p)} onMouseEnter={() => setHover(p.slug)} onMouseLeave={() => setHover(null)}>
                  <span className="cn">{p.name}</span><span className="cv">{p.statusLabel}</span>
                </button>
              ))}
            </div>
          );
        })}
        <button className="cta ghost" type="button" onClick={() => api.current?.reset()}
          style={{ marginTop: 16, width: '100%', justifyContent: 'center' }}>Reset to Pakistan</button>
        <div className="map-hint">Click a city or project above, or a pin, to fly in<br />
          <Link href="/developments">All developments →</Link></div>
      </aside>
    </div>
  );
}
