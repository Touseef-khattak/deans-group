import type { Metadata } from 'next';
import Home from '@/components/final/Home';

export const metadata: Metadata = { title: 'All sections (review)', robots: { index: false, follow: false } };

export default function FullPage() {
  return <Home full />;
}
