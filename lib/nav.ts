export type NavItem = { key: string; href: string; en: string; ur: string };

export const NAV: Record<string, NavItem> = {
  home:         { key: 'home',         href: '/',             en: 'Home',                    ur: 'صفحۂ اول' },
  universe:     { key: 'universe',     href: '/universe',     en: 'Deans Universe',          ur: 'دینز یونیورس' },
  developments: { key: 'developments', href: '/developments', en: 'Developments / Ventures', ur: 'منصوبے' },
  hospitality:  { key: 'hospitality',  href: '/hospitality',  en: 'Hospitality',             ur: 'مہمان نوازی' },
  solutions:    { key: 'solutions',    href: '/solutions',    en: 'Solutions',               ur: 'حل' },
  industries:   { key: 'industries',   href: '/industries',   en: 'Industries',              ur: 'صنعتیں' },
  careers:      { key: 'careers',      href: '/careers',      en: 'Careers at Deans',        ur: 'ملازمتیں' },
  about:        { key: 'about',        href: '/about',        en: 'About Us',                ur: 'ہمارے بارے میں' },
  news:         { key: 'news',         href: '/news',         en: 'News',                    ur: 'خبریں' },
  blog:         { key: 'blog',         href: '/blog',         en: 'Blogs',                   ur: 'بلاگ' },
  faq:          { key: 'faq',          href: '/faq',          en: 'FAQs',                    ur: 'عام سوالات' },
  contact:      { key: 'contact',      href: '/contact',      en: 'Contact',                 ur: 'رابطہ' },
};

/** Pages still to be rebuilt — served by app/[slug]/page.tsx until each gets its own route. */
export const PENDING_PAGES = Object.values(NAV).filter(n => n.key !== 'home');
