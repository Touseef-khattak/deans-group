import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Poppins, Noto_Nastaliq_Urdu } from 'next/font/google';
import { LangProvider } from '@/components/Lang';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import VariantSwitch from '@/components/VariantSwitch';
import { Suspense } from 'react';
import { RevealObserver } from '@/components/Motion';
import './globals.css';

const display = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-display' });
const sans = Poppins({ subsets: ['latin'], weight: ['300', '400', '500', '600'], variable: '--font-sans' });
const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['500'], style: 'italic', variable: '--font-serif' });
const urdu = Noto_Nastaliq_Urdu({ subsets: ['arabic'], weight: ['400', '500'], variable: '--font-urdu', preload: false });

export const metadata: Metadata = {
  title: { default: 'Deans Group of Companies — Building Landmarks Since 1971', template: '%s · Deans Group of Companies' },
  description: 'Deans Group of Companies — six companies building landmarks across Peshawar, Islamabad and Karachi since 1971.',
  icons: { icon: '/img/logos/deans-group.png' },
};

export const viewport: Viewport = { themeColor: '#173024', colorScheme: 'light' };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${serif.variable} ${urdu.variable}`}>
      <head>
        {/* scroll-reveal hides content only when JS is running, so it never stays hidden without it */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {/* returning within a session (but not refreshing): never paint the intro overlay */}
        <script dangerouslySetInnerHTML={{ __html: "try{var n=performance.getEntriesByType('navigation')[0];if(sessionStorage.getItem('deans-home-intro')&&!(n&&n.type==='reload'))document.documentElement.classList.add('intro-seen')}catch(e){}" }} />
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
