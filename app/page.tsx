import Image from 'next/image';
import Link from 'next/link';
import HeroCards from '@/components/home/HeroCards';
import StoryFlythrough from '@/components/home/StoryFlythrough';
import ProjectViewer from '@/components/home/ProjectViewer';
import LocationsMap from '@/components/home/LocationsMap';
import NewsletterForm from '@/components/home/NewsletterForm';
import SkylineStrip from '@/components/SkylineStrip';
import { Counter } from '@/components/Motion';
import { T } from '@/components/Lang';
import { HERO_SLIDES, PROJECTS, projectHref } from '@/lib/projects';

const LATEST = ['heights', 'complex', 'commercial-center'] as const;
const LATEST_NOTES: Record<string, string> = {
  heights: '5 blocks · 350 apartments · 935,000 sq ft.',
  complex: '3 blocks · 216 apartments · 700,000 sq ft.',
  'commercial-center': '110 offices across 8 floors, 49 ground/lower-ground shops.',
};

const NEWS = [
  { tag: 'Group', ph: 'Deans Heights', date: '14 Aug 2026', h: 'Deans Heights: 5 blocks, 350 apartments, 935,000 sq ft in Hayatabad',
    p: 'The group’s largest residential undertaking — five blocks on 33 kanals beside Zarghoni Masjid, with an indoor pool, community hall and podium-level retail.' },
  { tag: 'Regulation', ph: 'Regulation', date: '02 Aug 2026', h: 'What the latest non-resident property rules mean for overseas buyers',
    p: 'Plain-language explanation of the remittance route, documentation and transfer process for Pakistanis in the UAE and Saudi Arabia.' },
  { tag: 'Progress', ph: 'Progress', date: '21 Jul 2026', h: 'Deans Complex: structure tops out across all three blocks',
    p: 'Monthly construction-progress reporting — the trust signal remote buyers ask for most often.' },
];

const VALUES = [
  { h: 'Delivered, not promised', p: 'Two million square feet already standing and occupied. The portfolio is the argument.', g: 'Evidence' },
  { h: 'Built in-house', p: 'Engineering, architecture, civil and MEP teams under one roof — most of them a decade or more with the group.', g: 'Self-performed' },
  { h: 'Financed properly', p: 'Institutional relationships with premier lenders and a consortium of financial partners behind every project.', g: 'Capitalised' },
  { h: 'Answerable', p: 'Named people, direct lines, and construction progress published monthly — especially for buyers who cannot visit the site.', g: 'Accountable' },
];

const BRANDS = ['Anchor tenant', 'Bank / lender', 'Retail brand', 'Consultant', 'Supplier', 'Institution', 'Hospitality', 'Contractor', 'Authority', 'Tenant', 'Partner', 'Partner'];

const SOCIALS = [
  { n: 'LinkedIn', h: 'Company page + showcase', lead: true },
  { n: 'Instagram', h: 'Sites & interiors' },
  { n: 'YouTube', h: 'Project tours & progress' },
  { n: 'Facebook', h: 'Community' },
  { n: 'TikTok', h: 'Short-form' },
];

function SecHead({ no, title, ur, note }: { no: string; title: string; ur?: string; note: string }) {
  return (
    <div className="sec-head" data-reveal>
      <div className="eyebrow">Section {no}</div>
      <h2><T en={title} ur={ur} /></h2>
      <span className="note">{note}</span>
    </div>
  );
}

export default function Home() {
  return (
    <main id="main" className="home">
      <HeroCards slides={HERO_SLIDES} />

      {/* ============ GROUP AT A GLANCE ============ */}
      <div className="stat-band">
        <div className="wrap">
          <div><div className="k">Established</div><div className="v">1971</div></div>
          <div><div className="k">Delivered</div><div className="v"><Counter to={2} decimals={1} suffix=" M" /> <small>sq ft</small></div></div>
          <div><div className="k">In development</div><div className="v"><Counter to={663} /> <small>homes</small></div></div>
          <div><div className="k">Companies</div><div className="v"><Counter to={6} prefix="0" /> <small>SBUs</small></div></div>
        </div>
      </div>

      {/* ============ LATEST DEVELOPMENTS ============ */}
      <section className="wrap first">
        <SecHead no="01" title="Latest developments" note="Currently on site across Peshawar and Islamabad." />
        <div className="cards" data-reveal-group="dev">
          {LATEST.map(slug => {
            const p = PROJECTS.find(x => x.slug === slug)!;
            return (
              <Link className="card" href={projectHref(slug)} key={slug} data-reveal>
                <div className="media"><Image src={p.image} alt={p.name} width={800} height={600} sizes="(max-width: 900px) 100vw, 33vw" /></div>
                <div className="body">
                  <div className="meta"><span>{p.location}</span><span className="status-tag run">{p.statusLabel}</span></div>
                  <h4>{p.name}</h4>
                  <p>{LATEST_NOTES[slug]}</p>
                  <div className="more">View project →</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ============ DEANS UNIVERSE TEASER ============ */}
      <section className="wrap">
        <div className="teaser" data-reveal>
          <div>
            <div className="eyebrow" style={{ marginBottom: 8 }}>Deans Universe</div>
            <h3 style={{ maxWidth: '34ch' }}>Six companies, one directory.</h3>
          </div>
          <div className="t-stats">
            <div>Developers<b>Flagship</b></div>
            <div>Industries<b>+ Aurora</b></div>
            <div>Electrify<b>Renewable</b></div>
            <div>Fitzone<b>Wellness</b></div>
            <div>Hospitality<b>New</b></div>
          </div>
          <Link className="cta ghost" href="/universe">Explore Deans Universe →</Link>
        </div>
      </section>

      {/* ============ NEWS ============ */}
      <section className="wrap">
        <SecHead no="02" title="News & what it means for investors" ur="خبریں" note="Announcements and regulation, explained plainly." />
        <div className="cards" data-reveal-group="news">
          {NEWS.map(n => (
            <Link className="card editorial" href="/news" key={n.h} data-reveal>
              <div className="media placeholder"><span>{n.ph}</span></div>
              <div className="body">
                <div className="meta"><span>{n.date}</span><span className="status-tag run">{n.tag}</span></div>
                <h4>{n.h}</h4>
                <p>{n.p}</p>
                <div className="more">Read →</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ============ STORY — FLY-THROUGH ============ */}
      <StoryFlythrough />

      {/* ============ BRANDS ============ */}
      <section className="wrap">
        <SecHead no="04" title="Built with, and for" note="Partners, tenants and institutions across all companies." />
        <div className="brands" data-reveal-group="brands">
          {BRANDS.map((b, i) => <div className="brand" key={i} data-reveal>{b}</div>)}
        </div>
      </section>

      {/* ============ LOCATIONS MAP ============ */}
      <section className="wrap" id="locations">
        <SecHead no="05" title="The Deans Landscape" ur="مقامات" note="Click a project to fly in." />
        <LocationsMap />
      </section>

      {/* ============ VALUES ============ */}
      <section className="wrap">
        <SecHead no="06" title="Our core values" note="What we hold to, on every project." />
        <div className="values" data-reveal-group="val">
          {VALUES.map((v, i) => (
            <div className="value" key={v.h} data-reveal>
              <div className="vno">{String(i + 1).padStart(2, '0')}</div><h4>{v.h}</h4><p>{v.p}</p><div className="glyph">{v.g}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ============ 3D PORTFOLIO VIEWER ============ */}
      <section className="wrap" id="portfolio">
        <SecHead no="07" title="Take hold of the building" ur="منصوبے" note="Full 360° orbit, on every project." />
        <p className="lede" style={{ marginBottom: 'var(--space-5)' }} data-reveal>
          Every Deans project is a three-dimensional model on this site. Drag it, turn it, study each elevation the way its
          architects did — before it is in the ground, and long after it is finished.
        </p>
        <ProjectViewer />
        <p style={{ marginTop: 'var(--space-4)' }}><Link className="text-link" href="/developments">All 11 projects <span className="arrow">→</span></Link></p>
      </section>

      {/* ============ SOCIALS ============ */}
      <section className="wrap" style={{ paddingBottom: 0 }}>
        <SecHead no="08" title="Follow the build" note="LinkedIn-led, with progress on every channel." />
        <div className="socials" data-reveal-group="soc">
          {/* channel URLs pending from the client */}
          {SOCIALS.map(s => (
            <a className={`soc${s.lead ? ' lead' : ''}`} href="#" aria-disabled="true" key={s.n} data-reveal>
              <span className="n">{s.n}</span><span className="h">{s.h}</span>
            </a>
          ))}
        </div>
      </section>

      <SkylineStrip />

      {/* ============ NEWSLETTER ============ */}
      <div className="newsletter" id="newsletter">
        <div className="wrap">
          <div data-reveal>
            <h2>Get the progress report <em>before the market does.</em></h2>
            <p>Construction updates, new launches, and plain-language notes on the rules that affect overseas buyers.
              Monthly. No pricing, no pressure.</p>
          </div>
          <NewsletterForm />
        </div>
      </div>

      {/* ============ CONTACT STRIP ============ */}
      <div className="contactstrip">
        <div className="wrap">
          <h2>Speak to a person, <em>not a portal.</em></h2>
          <div className="ways">
            <Link className="way" href="/contact#whatsapp"><div className="k">WhatsApp</div><div className="v">Instant answers · live agent handoff</div></Link>
            <Link className="way" href="/contact"><div className="k">Direct line</div><div className="v">Named contacts, direct emails</div></Link>
            <Link className="way" href="/contact"><div className="k">Site visit</div><div className="v">In person or on video</div></Link>
          </div>
        </div>
      </div>
    </main>
  );
}
