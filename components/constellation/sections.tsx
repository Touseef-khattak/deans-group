'use client';

/* The readable half of the Constellation home page: solid sections that scroll normally between
   the particle scenes. Facts and copy are carried over from the Version A home page. */
import Image from 'next/image';
import Link from '@/components/HardLink';
import NewsletterForm from '@/components/home/NewsletterForm';
import { NAV } from '@/lib/nav';
import { PROJECTS, projectHref } from '@/lib/projects';
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';

export function Head({ no, eyebrow, title, note }: { no: string; eyebrow: string; title: ReactNode; note?: string }) {
  return (
    <header className="cst-head" data-in>
      <span className="cst-num">{no}</span>
      <div>
        <p className="cst-eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      {note && <p className="cst-note">{note}</p>}
    </header>
  );
}

/* ------------------------------------------------------------ 02 figures */
const FIGURES = [
  { k: 'Established', from: 1930, to: 1971, dec: 0, suffix: '' },
  { k: 'Square feet delivered', from: 0, to: 2, dec: 1, suffix: ' M' },
  { k: 'Homes in development', from: 0, to: 663, dec: 0, suffix: '' },
  { k: 'Companies', from: 0, to: 6, dec: 0, suffix: '' },
];

function Figure({ from, to, dec, suffix }: Omit<(typeof FIGURES)[number], 'k'>) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 1800), eased = 1 - Math.pow(1 - t, 3);
        el.textContent = (from + (to - from) * eased).toFixed(dec) + suffix;
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [from, to, dec, suffix]);
  return <b ref={ref}>{to.toFixed(dec) + suffix}</b>;
}

export function Figures() {
  return (
    <section className="cst-solid cst-figures" id="cst-figures" data-nav="The group" data-solid>
      <Head no="02" eyebrow="The group at a glance" title={<>Built over <em>five decades</em></>} />
      <div className="cst-fig-grid">
        {FIGURES.map(f => <div key={f.k} data-in><Figure {...f} /><span>{f.k}</span></div>)}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ 04 latest developments */
const LATEST = [
  { slug: 'heights', note: '5 blocks · 350 apartments · 935,000 sq ft.' },
  { slug: 'complex', note: '3 blocks · 216 apartments · 700,000 sq ft.' },
  { slug: 'commercial-center', note: '110 offices across 8 floors, 49 ground/lower-ground shops.' },
];

/* the card leans toward the pointer and a gold glow follows it */
const tilt = (e: ReactPointerEvent<HTMLElement>) => {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget, r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  el.style.setProperty('--rx', `${(0.5 - y) * 9}deg`);
  el.style.setProperty('--ry', `${(x - 0.5) * 11}deg`);
  el.style.setProperty('--gx', `${x * 100}%`);
  el.style.setProperty('--gy', `${y * 100}%`);
};
const level = (e: ReactPointerEvent<HTMLElement>) => {
  e.currentTarget.style.setProperty('--rx', '0deg');
  e.currentTarget.style.setProperty('--ry', '0deg');
};

export function Latest() {
  return (
    <section className="cst-solid" id="cst-latest" data-nav="Latest" data-solid>
      <Head no="04" eyebrow="Latest developments" title={<>Currently <em>on site</em></>} note="Across Peshawar." />
      <div className="cst-latest">
        {LATEST.map(({ slug, note }) => {
          const p = PROJECTS.find(x => x.slug === slug)!;
          return (
            <div className="cst-tilt-wrap" key={slug} data-in>
              <Link className="cst-tilt" href={projectHref(slug)} onPointerMove={tilt} onPointerLeave={level}>
                <span className="cst-media"><Image src={p.image} alt={p.name} fill sizes="(max-width: 900px) 100vw, 33vw" /></span>
                <span className="cst-card-body">
                  <span className="cst-eyebrow">{p.location}</span>
                  <h3>{p.name}</h3>
                  <span className="cst-sub">{note}</span>
                  <span className="cst-more">View project →</span>
                </span>
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ 05 portfolio */
const FILTERS = ['All', 'Peshawar', 'Islamabad', 'Karachi'] as const;

/* a short shower of gold sparks from the point where the pointer enters a tile */
const burst = (e: ReactPointerEvent<HTMLElement>) => {
  if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = e.currentTarget, r = el.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  for (let i = 0; i < 26; i++) {
    const spark = document.createElement('i');
    spark.className = 'cst-spark';
    spark.style.left = `${x}px`;
    spark.style.top = `${y}px`;
    el.appendChild(spark);
    const angle = Math.random() * Math.PI * 2, dist = 30 + Math.random() * 110;
    spark.animate(
      [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(angle) * dist}px,${Math.sin(angle) * dist}px) scale(0)`, opacity: 0 }],
      { duration: 600 + Math.random() * 500, easing: 'cubic-bezier(.16,1,.3,1)' },
    ).onfinish = () => spark.remove();
  }
};

export function Portfolio() {
  const [city, setCity] = useState<(typeof FILTERS)[number]>('All');
  const list = city === 'All' ? PROJECTS : PROJECTS.filter(p => p.city === city);
  return (
    <section className="cst-solid" id="cst-portfolio" data-nav="Portfolio" data-solid>
      <Head no="05" eyebrow="Portfolio" title={<>Eleven addresses, <em>three cities</em></>} />
      <div className="cst-filters" role="group" aria-label="Filter by city">
        {FILTERS.map(f => (
          <button type="button" key={f} aria-pressed={city === f} onClick={() => setCity(f)}>
            {f}<sup>{f === 'All' ? PROJECTS.length : PROJECTS.filter(p => p.city === f).length}</sup>
          </button>
        ))}
      </div>
      <div className="cst-grid">
        {list.map((p, i) => (
          <Link className="cst-tile" href={projectHref(p.slug)} key={`${city}-${p.slug}`} onPointerEnter={burst} style={{ animationDelay: `${i * 55}ms` }}>
            <Image src={p.image} alt="" fill sizes="(max-width: 700px) 50vw, 25vw" />
            <span><b>{p.name}</b>{p.city} · {p.statusLabel}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ 06 companies */
const COMPANIES = [
  { name: 'Deans Developers', note: 'The flagship: real estate', ring: 0, at: 0 },
  { name: 'Deans Industries', note: 'Industrial manufacturing', ring: 1, at: 0.6 },
  { name: 'Aurora Energy', note: 'With Deans Industries', ring: 0, at: 2.1 },
  { name: 'Electrify Solutions', note: 'Renewable energy and electrical goods', ring: 1, at: 2.7 },
  { name: 'Fitzone', note: 'Wellness', ring: 0, at: 4.2 },
  { name: 'Hospitality', note: 'New: serviced apartments and stays', ring: 1, at: 4.8 },
];

export function Companies() {
  const stage = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const [picked, setPicked] = useState(0);

  useEffect(() => {
    const el = stage.current!, stars = Array.from(el.querySelectorAll<HTMLElement>('.cst-star'));
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, turn = 0, last = performance.now(), visible = false;
    const place = () => stars.forEach((star, i) => {
      const c = COMPANIES[i], a = c.at + turn * (c.ring ? -0.7 : 1);
      const rx = c.ring ? 44 : 27, ry = c.ring ? 41 : 25;
      star.style.left = `${50 + Math.cos(a) * rx}%`;
      star.style.top = `${50 + Math.sin(a) * ry}%`;
    });
    const tick = (now: number) => {
      if (!held.current) turn += (now - last) * 0.00006;
      last = now;
      place();
      if (visible && !still) raf = requestAnimationFrame(tick);
    };
    place();
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !still) { last = performance.now(); raf = requestAnimationFrame(tick); }
    });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section className="cst-solid" id="cst-companies" data-nav="Companies" data-solid>
      <Head no="06" eyebrow="Deans Universe" title={<>Six companies, <em>one constellation</em></>} note="Choose a star." />
      <div className="cst-orbit" ref={stage} onPointerEnter={() => { held.current = true; }} onPointerLeave={() => { held.current = false; }}>
        <span className="cst-ring" /><span className="cst-ring outer" />
        <span className="cst-core"><Image src="/img/logos/deans-group.png" alt="Deans Group" width={900} height={508} /></span>
        {COMPANIES.map((c, i) => (
          <button type="button" className="cst-star" key={c.name} aria-pressed={picked === i}
            onPointerEnter={() => setPicked(i)} onFocus={() => setPicked(i)} onClick={() => setPicked(i)}>
            <i /><span>{c.name}</span>
          </button>
        ))}
      </div>
      <p className="cst-picked" aria-live="polite"><b>{COMPANIES[picked].name}</b>{COMPANIES[picked].note}</p>
      <p className="cst-center"><Link className="cst-link" href="/universe">Explore Deans Universe</Link></p>
    </section>
  );
}

/* ------------------------------------------------------------ 08 values and news */
const VALUES = [
  { h: 'Delivered, not promised', p: 'Two million square feet already standing and occupied. The portfolio is the argument.' },
  { h: 'Built in-house', p: 'Engineering, architecture, civil and MEP teams under one roof — most of them a decade or more with the group.' },
  { h: 'Financed properly', p: 'Institutional relationships with premier lenders and a consortium of financial partners behind every project.' },
  { h: 'Answerable', p: 'Named people, direct lines, and construction progress published monthly — especially for buyers who cannot visit the site.' },
];
const NEWS = [
  { tag: 'Group', date: '14 Aug 2026', h: 'Deans Heights: 5 blocks, 350 apartments, 935,000 sq ft in Hayatabad' },
  { tag: 'Regulation', date: '02 Aug 2026', h: 'What the latest non-resident property rules mean for overseas buyers' },
  { tag: 'Progress', date: '21 Jul 2026', h: 'Deans Complex: structure tops out across all three blocks' },
];

export function ValuesNews() {
  return (
    <section className="cst-solid" id="cst-news" data-nav="Values & news" data-solid>
      <Head no="08" eyebrow="Our core values" title={<>What we <em>hold to</em></>} />
      <ol className="cst-values">
        {VALUES.map((v, i) => <li key={v.h} data-in><span>{String(i + 1).padStart(2, '0')}</span><h3>{v.h}</h3><p>{v.p}</p></li>)}
      </ol>
      <h3 className="cst-subhead">News and what it means for investors</h3>
      <div className="cst-news">
        {NEWS.map(n => (
          <Link href="/news" key={n.h} data-in>
            <span>{n.date}</span><span className="cst-tag">{n.tag}</span><b>{n.h}</b><i aria-hidden="true">→</i>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ 09 newsletter and contact */
export function Newsletter() {
  return (
    <section className="cst-solid cst-subscribe" id="cst-contact" data-nav="Contact" data-solid>
      <Head no="09" eyebrow="Stay informed" title={<>Get the progress report <em>before the market does.</em></>} />
      <div className="cst-form-row">
        <p className="cst-note">Construction updates, new launches, and plain-language notes on the rules that affect overseas buyers. Monthly. No pricing, no pressure.</p>
        <NewsletterForm />
      </div>
      <div className="cst-ways">
        <Link href="/contact#whatsapp"><b>WhatsApp</b>Instant answers · live agent handoff</Link>
        <Link href="/contact"><b>Direct line</b>Named contacts, direct emails</Link>
        <Link href="/contact"><b>Site visit</b>In person or on video</Link>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ footer */
const column = (title: string, keys: string[]) => (
  <div><h4>{title}</h4>{keys.map(k => <Link key={k} href={NAV[k].href}>{NAV[k].en}</Link>)}</div>
);

export function Footer() {
  return (
    <footer className="cst-footer" data-solid>
      <div className="cst-skyline" role="img" aria-label="Deans Group buildings across Peshawar, Islamabad and Karachi" />
      <div className="cst-cols">
        <div>
          <Image src="/img/logos/deans-group.png" alt="Deans Group of Companies" width={900} height={508} />
          <p>Building landmarks across Peshawar, Islamabad and Karachi since Nasir Mansion, 1971.</p>
        </div>
        {column('Group', ['universe', 'developments', 'hospitality', 'solutions', 'industries', 'careers'])}
        {column('Company', ['about', 'news', 'blog', 'faq'])}
        <div><h4>Connect</h4><Link href="/contact">Contact &amp; offices</Link><Link href="/contact#whatsapp">WhatsApp</Link></div>
      </div>
      <p className="cst-legal">Deans Group of Companies · Peshawar · Islamabad · Karachi · No pricing published, by group policy</p>
    </footer>
  );
}
