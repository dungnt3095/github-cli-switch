import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { I18nContext } from './context';
import type { Lang } from './dictionaries';
import { translator } from './translate';

const initialLang = (): Lang => {
  const saved = localStorage.getItem('lang');
  if (saved === 'vi' || saved === 'en') return saved;
  return navigator.language.startsWith('vi') ? 'vi' : 'en';
};

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const value = useMemo(
    () => ({
      lang,
      setLang: (next: Lang) => {
        localStorage.setItem('lang', next);
        setLang(next);
      },
      t: translator(lang),
    }),
    [lang],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
