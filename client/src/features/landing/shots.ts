import type { Locale } from '@/i18n';
import type { Theme } from '@/stores/theme';

/**
 * Screenshots of the real app, taken by `scripts/capture-landing.mjs`: every screen in both
 * languages, both themes and two sizes. Only their URLs are in the bundle; the browser downloads
 * the one it shows.
 */
const FILES = import.meta.glob<string>('./shots/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

export type ShotName = 'hero' | 'generate' | 'plan' | 'chat' | 'summary';
export type ShotSize = 'desktop' | 'mobile';

export function shotUrl(name: ShotName, size: ShotSize, locale: Locale, theme: Theme) {
  return FILES[`./shots/${name}-${size}-${locale}-${theme}.webp`];
}
