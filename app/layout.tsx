import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Instrument_Sans, Instrument_Serif, Noto_Nastaliq_Urdu } from 'next/font/google';
import { LangProvider } from '@/components/Lang';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import VariantSwitch from '@/components/VariantSwitch';
import { Suspense } from 'react';
import { RevealObserver } from '@/components/Motion';
import './globals.css';

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display', axes: ['opsz'] });
const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-sans' });
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: 'italic', variable: '--font-serif' });
const urdu = Noto_Nastaliq_Urdu({ subsets: ['arabic'], weight: ['400', '500'], variable: '--font-urdu', preload: false });

export const metadata: Metadata = {
  title: { default: 'Deans Group of Companies — Building Landmarks Since 1971', template: '%s · Deans Group of Companies' },
  description: 'Deans Group of Companies — six companies building landmarks across Peshawar, Islamabad and Karachi since 1971.',
  icons: { icon: '/img/logos/deans-group.png' },
};

export const viewport: Viewport = { themeColor: '#101314', colorScheme: 'light' };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${serif.variable} ${urdu.variable}`}>
      <head>
        {/* scroll-reveal hides content only when JS is running, so it never stays hidden without it */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <LangProvider>
          <SiteHeader />
          {children}
          <SiteFooter />
        </LangProvider>
        <RevealObserver />
        <Suspense><VariantSwitch /></Suspense>
      </body>
    </html>
  );
}
