'use client';

/* REVIEW ONLY: floating switch between the three design directions. Remove this component, its
   use in app/layout.tsx and the losing variants once the client has chosen. */
import { usePathname } from 'next/navigation';
import './variant-switch.css';

const VARIANTS = [
  { href: '/', id: 'A', name: 'Editorial' },
  { href: '/constellation', id: 'B', name: 'Constellation' },
  { href: '/ascent', id: 'C', name: 'The Ascent' },
];

export default function VariantSwitch() {
  const path = usePathname();
  // inner pages belong to version A
  const current = VARIANTS.find(v => v.href !== '/' && path.startsWith(v.href)) ?? VARIANTS[0];
  return (
    <nav className="vsw" aria-label="Design versions">
      <span className="vsw-label">Design</span>
      {VARIANTS.map(v => (
        // a full page load on purpose, so each version starts clean (see HardLink)
        <a key={v.id} href={v.href} aria-current={v.id === current.id ? 'page' : undefined}>
          <b>{v.id}</b><span>{v.name}</span>
        </a>
      ))}
    </nav>
  );
}
