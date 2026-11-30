'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { NAV, type NavItem } from '@/lib/nav';
import { useLang, T } from './Lang';

const subscribeScroll = (cb: () => void) => {
  window.addEventListener('scroll', cb, { passive: true });
  return () => window.removeEventListener('scroll', cb);
};

function NavLink({ item, current, onClick }: { item: NavItem; current: boolean; onClick?: () => void }) {
  return (
    <Link href={item.href} aria-current={current ? 'page' : undefined} onClick={onClick}>
      <T en={item.en} ur={item.ur} />
    </Link>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const scrolled = useSyncExternalStore(subscribeScroll, () => window.scrollY > 40, () => false);
  const solid = !isHome || scrolled; // transparent over the home hero until scrolled; always solid elsewhere
  const [open, setOpen] = useState(false);
  const { ur, toggle } = useLang();
  const wrapRef = useRef<HTMLDivElement>(null);

  // expose header height so inner pages can pad below it
  useEffect(() => {
    const el = wrapRef.current; if (!el) return;
    const set = () => document.documentElement.style.setProperty('--header-h', el.offsetHeight + 'px');
    set();
    const ro = new ResizeObserver(set); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const isCurrent = (item: NavItem) => item.href === '/' ? isHome : pathname.startsWith(item.href);
  const close = () => setOpen(false);

  return (
    <div id="site-header" ref={wrapRef}>
      {ur && (
        <div className="urdu-note">
          اردو — مکمل اردو ایڈیشن تیاری میں · This preview shows the right-to-left Urdu layout; production Urdu copy is natively written.
        </div>
      )}
      <div className="util">
        <div className="wrap">
          <span className="locs">Peshawar{' · '}Islamabad{' · '}Karachi</span>
          <div className="u-right">
            {(['about', 'blog', 'faq', 'news', 'contact'] as const).map(k => (
              <Link key={k} href={NAV[k].href}><T en={k === 'about' ? 'About' : NAV[k].en} ur={NAV[k].ur} /></Link>
            ))}
            <button className="btn-mini" type="button" aria-pressed={ur} onClick={toggle}
              title="Switch the site between English and Urdu">EN | اردو</button>
          </div>
        </div>
      </div>
      <header className={`site-header${isHome ? ' over-hero' : ''}${solid ? ' solid' : ''}`}>
        <div className="wrap bar">
          <button className="burger" type="button" aria-expanded={open} aria-controls="mobnav" onClick={() => setOpen(v => !v)}>
            Menu
          </button>
          <nav className="navset left" aria-label="Primary">
            {(['universe', 'developments', 'hospitality'] as const).map(k => <NavLink key={k} item={NAV[k]} current={isCurrent(NAV[k])} />)}
          </nav>
          <Link className="wordmark" href="/" aria-label="Deans Group of Companies — home">
            <Image className="brandmark" src="/img/logos/deans-group.png" alt="Deans Group of Companies" width={900} height={508} preload />
          </Link>
          <nav className="navset right" aria-label="Primary, continued">
            {(['solutions', 'industries', 'careers'] as const).map(k => <NavLink key={k} item={NAV[k]} current={isCurrent(NAV[k])} />)}
          </nav>
        </div>
        <div className={`mob-scrim${open ? ' open' : ''}`} onClick={close} />
        <nav className={`mobnav${open ? ' open' : ''}`} id="mobnav" aria-label="Mobile" inert={!open}>
          {Object.values(NAV).map(item => <NavLink key={item.key} item={item} current={isCurrent(item)} onClick={close} />)}
        </nav>
      </header>
    </div>
  );
}
