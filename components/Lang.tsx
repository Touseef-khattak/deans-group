'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

type LangCtx = { ur: boolean; toggle: () => void };
const Ctx = createContext<LangCtx>({ ur: false, toggle: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  const [ur, setUr] = useState(false);
  useEffect(() => {
    document.documentElement.dir = ur ? 'rtl' : 'ltr';
    document.documentElement.lang = ur ? 'ur' : 'en';
  }, [ur]);
  return <Ctx.Provider value={{ ur, toggle: () => setUr(v => !v) }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);

/** Bilingual text. Server-renders English; swaps to Urdu when the toggle is on. */
export function T({ en, ur }: { en: string; ur?: string }) {
  const { ur: isUr } = useLang();
  return <>{isUr && ur ? ur : en}</>;
}
