import type { Metadata } from 'next';
import { Cormorant_Garamond } from 'next/font/google';
import Ascent from '@/components/ascent/Ascent';

const display = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500'], style: ['normal', 'italic'], variable: '--font-ascent' });

export const metadata: Metadata = { title: 'The Ascent prototype — Deans Group', robots: { index: false, follow: false } };

export default function AscentPage() {
  return <div className={display.variable}><Ascent /></div>;
}
