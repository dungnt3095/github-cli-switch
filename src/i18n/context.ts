import { createContext } from 'react';
import type { Lang } from './dictionaries';
import type { T } from './translate';

export const I18nContext = createContext<{ lang: Lang; setLang: (lang: Lang) => void; t: T } | null>(null);
