/* Temporary placeholder for the pages still to be rebuilt. Each one moves to its own
   route folder (e.g. app/developments/page.tsx) as it is built, and drops out of here. */

import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { PENDING_PAGES } from '@/lib/nav';

export function generateStaticParams() {
  return PENDING_PAGES.map(p => ({ slug: p.href.slice(1) }));
}

const find = (slug: string) => PENDING_PAGES.find(p => p.href === `/${slug}`);

export async function generateMetadata(props: PageProps<'/[slug]'>): Promise<Metadata> {
  const { slug } = await props.params;
  return { title: find(slug)?.en ?? 'Not found' };
}

export default async function PendingPage(props: PageProps<'/[slug]'>) {
  const { slug } = await props.params;
  const page = find(slug);
  if (!page) notFound();
  return (
    <main id="main" className="inner">
      <section className="page-hero">
        <div className="wrap">
          <div className="eyebrow">Deans Group of Companies</div>
          <h1>{page.en}</h1>
          <p className="lede">This page is being rebuilt as part of the new website. The home page is first; the rest follow section by section.</p>
          <p style={{ marginTop: 'var(--space-4)' }}><Link className="cta primary" href="/">Back to the home page</Link></p>
        </div>
      </section>
    </main>
  );
}
