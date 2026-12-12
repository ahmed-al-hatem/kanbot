import { Icon } from '@/components/Icon/Icon';
import { isArabicEnabled } from '@/features';
import { LANGUAGE_NAMES, useLocale, useT, type Locale } from '@/i18n';
import { useSwitchLocale } from '@/i18n/useSwitchLocale';

/** The language the button offers: the other one (two locales today). */
const OTHER: Readonly<Record<Locale, Locale>> = { en: 'ar', ar: 'en' };

/**
 * A globe and the other language's own name (Arabic canvas, landing header and footer). Same
 * behaviour as the sidebar's item: the page stays, its text changes. Hidden with the Arabic flag off.
 */
export function LanguageButton({ className }: { className?: string }) {
  const t = useT();
  const locale = useLocale();
  const { pending, switchTo } = useSwitchLocale();

  if (!isArabicEnabled()) return null;

  const target = OTHER[locale];
  const { name } = LANGUAGE_NAMES[target];
  return (
    <button
      type="button"
      className={className}
      aria-label={t.language.change(name)}
      aria-busy={pending !== null || undefined}
      onClick={() => {
        void switchTo(target);
      }}
    >
      <Icon name="globe" />
      <span lang={target}>{name}</span>
    </button>
  );
}
