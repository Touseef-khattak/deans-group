'use client';

import { useState } from 'react';

/* Mock subscription form — no backend yet. Wire to the email/SMS provider
   (and its consent records) before launch. */
export default function NewsletterForm() {
  const [done, setDone] = useState(false);
  return (
    <form className="dark-form" data-reveal onSubmit={e => { e.preventDefault(); setDone(true); }}>
      <div className="frow">
        <label className="field"><span>Full name</span><input type="text" name="name" autoComplete="name" placeholder="Your name" required /></label>
        <label className="field"><span>Email</span><input type="email" name="email" autoComplete="email" placeholder="you@example.com" required /></label>
      </div>
      <div className="frow">
        <label className="field"><span>Mobile (for SMS)</span><input type="tel" name="tel" autoComplete="tel" placeholder="+92 / +971 / +966" /></label>
        <label className="field"><span>I am</span>
          <select name="audience" defaultValue="An investor in Pakistan">
            <option>An investor in Pakistan</option>
            <option>An overseas Pakistani investor</option>
            <option>Looking for a home</option>
            <option>A commercial tenant</option>
            <option>A supplier or partner</option>
          </select>
        </label>
      </div>
      <div><button className="cta primary" type="submit">Subscribe</button></div>
      <div className="consent">You can unsubscribe from either channel at any time.</div>
      <div className={`form-success${done ? ' show' : ''}`} role="status">
        {done && '✓ Thanks — on the live site this confirms by email and adds you to the SMS list.'}
      </div>
    </form>
  );
}
