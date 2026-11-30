import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="main" className="inner">
      <section className="page-hero">
        <div className="wrap">
          <div className="eyebrow">404</div>
          <h1>This address isn’t on our map.</h1>
          <p className="lede">The page may have moved while the new website is being built.</p>
          <p style={{ marginTop: 'var(--space-4)', display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            <Link className="cta primary" href="/">Back to the home page</Link>
            <Link className="cta ghost" href="/contact">Contact us</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
