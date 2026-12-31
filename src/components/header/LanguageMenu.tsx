import { Check, Languages } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Lang } from '@/i18n/dictionaries';
import { useI18n } from '@/i18n/useI18n';
const chipButton = 'flex items-center gap-1 rounded-lg p-1.5 hover:bg-white/15 [&>svg]:size-4';

const languages: [Lang, string][] = [
  ['vi', 'Tiếng Việt'],
  ['en', 'English'],
];

export function LanguageMenu() {
  const { t, lang, setLang } = useI18n();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger id="language" className={chipButton} aria-label={t('language')}>
        <Languages />
        {lang.toUpperCase()}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {languages.map(([code, label]) => (
          <DropdownMenuItem key={code} onSelect={() => setLang(code)}>
            <Check className={code === lang ? '' : 'invisible'} />
            {label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
