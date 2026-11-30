import Link from 'next/link';
import Image from 'next/image';
import { NAV } from '@/lib/nav';
import { T } from './Lang';
import SkylineStrip from './SkylineStrip';

const col = (keys: string[]) => keys.map(k => (
  <Link key={k} href={NAV[k].href}><T en={NAV[k].en} ur={NAV[k].ur} /></Link>
));

/* cached at build/revalidation time — Cache Components forbids reading the clock while prerendering */
async function currentYear() {
  'use cache';
  return new Date().getFullYear();
}

export default async function SiteFooter() {
  const year = await currentYear();
  return (
    <footer className="site">
      <SkylineStrip />
      <div className="wrap">
        <div className="cols">
          <div>
            <div className="fm"><Image src="/img/logos/deans-group.png" alt="Deans Group of Companies" width={900} height={508} /></div>
            <p>Building landmarks across Peshawar, Islamabad and Karachi since Nasir Mansion, 1971.</p>
          </div>
          <div><h5>Group</h5>{col(['universe', 'developments', 'hospitality', 'solutions', 'industries', 'careers'])}</div>
          <div><h5>Company</h5>{col(['about', 'news', 'blog', 'faq'])}</div>
          <div>
            <h5>Connect</h5>
            <Link href="/contact">Contact &amp; offices</Link>
            <Link href="/contact#whatsapp">WhatsApp</Link>
            {/* social URLs pending from the client */}
            <a href="#" aria-disabled="true">LinkedIn</a>
            <a href="#" aria-disabled="true">Instagram</a>
            <a href="#" aria-disabled="true">YouTube</a>
          </div>
        </div>
        <div className="legal">
          <span>© {year} Deans Group of Companies</span>
          <span>English / اردو</span>
          <span>No pricing published — by group policy</span>
          <span>Peshawar · Islamabad · Karachi</span>
        </div>
      </div>
    </footer>
  );
}
