'use client';

/* Sections that only the "all sections" homepage carries. News is left out of both versions, as
   the client asked. */
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import NewsletterForm from '@/components/home/NewsletterForm';
import ProjectViewer from '@/components/home/ProjectViewer';
import { PROJECTS, projectHref } from '@/lib/projects';

const FILTERS = ['All', 'Peshawar', 'Islamabad', 'Karachi'] as const;

export function Portfolio() {
  const [city, setCity] = useState<(typeof FILTERS)[number]>('All');
  const list = city === 'All' ? PROJECTS : PROJECTS.filter(p => p.city === city);
  return (
    <section className="fx-sec fx-light">
      <div className="fx-wrap">
        <header data-reveal>
          <p className="fx-eyebrow">Portfolio</p>
          <h2>Eleven addresses, <em>three cities</em></h2>
        </header>
        <div className="fx-filters" role="group" aria-label="Filter by city">
          {FILTERS.map(f => <button type="button" key={f} aria-pressed={city === f} onClick={() => setCity(f)}>{f}</button>)}
        </div>
        <div className="fx-grid">
          {list.map(p => (
            <Link className="fx-tile" href={projectHref(p.slug)} key={p.slug}>
              <span><Image src={p.image} alt="" fill sizes="(max-width: 700px) 50vw, 25vw" /></span>
              <h3>{p.name}</h3>
              <p>{p.city} · {p.statusLabel}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

const COMPANIES = [
  { name: 'Deans Developers', note: 'Flagship real estate', logo: 'deans-developers.png' },
  { name: 'Deans Industries', note: 'Industrial manufacturing', logo: 'deans-industries.png' },
  { name: 'Aurora Energy', note: 'With Deans Industries', logo: 'aurora-energy.jpg' },
  { name: 'Electrify Solutions', note: 'Renewable energy', logo: 'electrify-solutions.png' },
  { name: 'Fitzone', note: 'Wellness', logo: 'fitzone.png' },
  { name: 'Hospitality', note: 'New', logo: null },
];

export function Companies() {
  return (
    <section className="fx-sec fx-dark">
      <div className="fx-wrap">
        <header data-reveal>
          <p className="fx-eyebrow">Deans Universe</p>
          <h2>Six companies, <em>one name</em></h2>
        </header>
        <div className="fx-companies" data-reveal-group="co">
          {COMPANIES.map(c => (
            <Link href="/universe" key={c.name} data-reveal>
              <span className="fx-plate">{c.logo ? <Image src={`/img/logos/${c.logo}`} alt="" fill sizes="220px" /> : <em>Hospitality</em>}</span>
              <h3>{c.name}</h3>
              <p>{c.note}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Viewer() {
  return (
    <section className="fx-sec fx-light" id="portfolio">
      <div className="fx-wrap">
        <header data-reveal>
          <p className="fx-eyebrow">In three dimensions</p>
          <h2>Take hold of <em>the building</em></h2>
        </header>
        <ProjectViewer />
      </div>
    </section>
  );
}

const BRANDS = ['Anchor tenant', 'Bank / lender', 'Retail brand', 'Consultant', 'Supplier', 'Institution', 'Hospitality', 'Contractor', 'Authority', 'Tenant', 'Partner', 'Partner'];
const SOCIALS = [
  { n: 'LinkedIn', h: 'Company page + showcase' }, { n: 'Instagram', h: 'Sites & interiors' }, { n: 'YouTube', h: 'Project tours & progress' },
  { n: 'Facebook', h: 'Community' }, { n: 'TikTok', h: 'Short-form' },
];

export function Brands() {
  return (
    <section className="fx-sec fx-light">
      <div className="fx-wrap">
        <header data-reveal>
          <p className="fx-eyebrow">Partners, tenants and institutions</p>
          <h2>Built with, <em>and for</em></h2>
        </header>
        <div className="fx-brands">{BRANDS.map((b, i) => <div key={i}>{b}</div>)}</div>
      </div>
    </section>
  );
}

export function FollowAndSubscribe() {
  return (
    <>
      <section className="fx-sec fx-light">
        <div className="fx-wrap">
          <header data-reveal>
            <p className="fx-eyebrow">Social</p>
            <h2>Follow <em>the build</em></h2>
          </header>
          {/* channel URLs pending from the client */}
          <div className="fx-socials">{SOCIALS.map(s => <a href="#" aria-disabled="true" key={s.n}><b>{s.n}</b>{s.h}</a>)}</div>
        </div>
      </section>
      <section className="fx-sec fx-dark" id="newsletter">
        <div className="fx-wrap fx-subscribe">
          <div data-reveal>
            <h2>Get the progress report <em>before the market does.</em></h2>
            <p>Construction updates, new launches, and plain-language notes on the rules that affect overseas buyers. Monthly. No pricing, no pressure.</p>
          </div>
          <NewsletterForm />
        </div>
      </section>
    </>
  );
}
