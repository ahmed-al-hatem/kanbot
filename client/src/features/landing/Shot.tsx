import { useLocale } from '@/i18n';
import { cx } from '@/lib/cx';
import { useTheme } from '@/stores/theme';
import { shotUrl, type ShotName } from './shots';
import styles from './Landing.module.css';

/** Phones get the app's mobile screen, not a shrunken desktop one (same breakpoint as the CSS). */
const PHONE = '(max-width: 640px)';

interface ShotProps {
  name: ShotName;
  alt: string;
  /** The hero shot is the page's largest paint: load it first, the others when they come near. */
  priority?: boolean;
}

/** A product screenshot in the visitor's language and theme. Its box keeps its size while loading. */
export function Shot({ name, alt, priority = false }: ShotProps) {
  const locale = useLocale();
  const theme = useTheme((s) => s.theme);
  const loading = priority ? 'eager' : 'lazy';
  const fetchPriority = priority ? 'high' : 'auto';
  return (
    <picture className={cx(styles.shot, priority ? styles.heroShot : styles.aiShot)}>
      <source media={PHONE} srcSet={shotUrl(name, 'mobile', locale, theme)} />
      <img
        loading={loading}
        fetchPriority={fetchPriority}
        src={shotUrl(name, 'desktop', locale, theme)}
        alt={alt}
      />
    </picture>
  );
}
