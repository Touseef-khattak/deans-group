import type { AnchorHTMLAttributes } from 'react';

/* A plain full-page link, used by the review variants. Client-side navigation would keep the
   variant page mounted (hidden), leaving its chrome overrides and scroll effects active on the
   next page. */
export default function HardLink(props: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a {...props} />;
}
