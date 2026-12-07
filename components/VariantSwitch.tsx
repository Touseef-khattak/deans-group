'use client';

/* REVIEW ONLY: switch between the two final homepages. Remove this component, its use in
   app/layout.tsx and the losing page once the client has chosen. */
import { usePathname } from 'next/navigation';
import { REPLAY_EVENT } from './final/Intro';
import './variant-switch.css';

const VERSIONS = [
  { href: '/', id: '1', name: 'As per brief' },
  { href: '/full', id: '2', name: 'All sections' },
];

export default function VariantSwitch() {
  const path = usePathname();
  return (
    <nav className="vsw" aria-label="Homepage versions">
      <span className="vsw-label">Version</span>
      {VERSIONS.map(v => (
        // a full page load on purpose, so each version starts clean
        <a key={v.id} href={v.href} aria-current={path === v.href ? 'page' : undefined}>
          <b>{v.id}</b><span>{v.name}</span>
        </a>
      ))}
      {VERSIONS.some(v => v.href === path) && (
        <button type="button" onClick={() => window.dispatchEvent(new Event(REPLAY_EVENT))}>↻ Replay intro</button>
      )}
    </nav>
  );
}
