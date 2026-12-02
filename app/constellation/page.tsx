import type { Metadata } from 'next';
import ParticleStage from '@/components/constellation/ParticleStage';

export const metadata: Metadata = { title: 'Constellation prototype — Deans Group', robots: { index: false, follow: false } };

export default function ConstellationPage() {
  return <ParticleStage />;
}
