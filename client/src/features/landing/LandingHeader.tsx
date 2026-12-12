import { useEffect, useRef, useState } from 'react';
import { ButtonLink, IconButton } from '@/components/Button/Button';
import { Logo } from '@/components/Logo/Logo';
import { DEMO_LOGIN_PATH } from '@/features/auth/demoAccount';
import { useT } from '@/i18n';
import { cx } from '@/lib/cx';
import { useTheme } from '@/stores/theme';
import { LanguageButton } from './LanguageButton';
import { hashOf, NAV_SECTIONS, SECTION, type SectionId } from './landingData';
import { useScrollProgress } from './useLandingMotion';
import styles from './Landing.module.css';

const MENU_ID = 'landing-menu';

/** Sticky header: section links from 1024px up, a ☰ menu below it. */
export function LandingHeader({ active }: { active: SectionId }) {
  const t = useT();
  const text = t.landing.nav;
  const theme = useTheme((s) => s.theme);
  const toggleTheme = useTheme((s) => s.toggle);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  useScrollProgress(headerRef);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <header ref={headerRef} className={styles.header}>
      <div className={cx(styles.wrap, styles.headerRow)}>
        <a className={styles.brand} href={hashOf(SECTION.top)} aria-label={t.landing.home}>
          <Logo size={28} wordmark />
        </a>
        <nav className={styles.nav} aria-label={text.sections}>
          {NAV_SECTIONS.map((id) => {
            const current = active === id ? 'location' : undefined;
            return (
              <a key={id} href={hashOf(id)} aria-current={current}>
                {text[id]}
              </a>
            );
          })}
        </nav>
        <div className={styles.headerActions}>
          <LanguageButton className={cx(styles.language, styles.onlyDesktop)} />
          <IconButton
            icon="theme"
            className={cx(styles.headerIcon, styles.themeButton)}
            aria-label={theme === 'dark' ? t.common.themeToLight : t.common.themeToDark}
            onClick={toggleTheme}
          />
          <ButtonLink to="/login" variant="subtle" className={styles.onlyDesktop}>
            {t.auth.login.submit}
          </ButtonLink>
          <ButtonLink to={DEMO_LOGIN_PATH} variant="primary" className={styles.notPhone}>
            {text.tryDemo}
          </ButtonLink>
          <IconButton
            ref={menuButtonRef}
            icon={menuOpen ? 'cross' : 'menu'}
            className={cx(styles.headerIcon, styles.menuButton)}
            aria-label={menuOpen ? text.closeMenu : text.openMenu}
            aria-expanded={menuOpen}
            aria-controls={MENU_ID}
            onClick={() => {
              setMenuOpen((open) => !open);
            }}
          />
        </div>
      </div>
      <span className={styles.progress} aria-hidden />
      <nav id={MENU_ID} className={styles.menu} aria-label={text.menu} hidden={!menuOpen}>
        {NAV_SECTIONS.map((id) => (
          <a key={id} href={hashOf(id)} className={styles.menuLink} onClick={closeMenu}>
            {text[id]}
          </a>
        ))}
        <LanguageButton className={styles.menuLink} />
        <div className={styles.menuActions}>
          <ButtonLink to="/login" size="lg" className={styles.cta}>
            {t.auth.login.submit}
          </ButtonLink>
          <ButtonLink to={DEMO_LOGIN_PATH} variant="primary" size="lg" className={styles.cta}>
            {text.tryDemo}
          </ButtonLink>
        </div>
      </nav>
    </header>
  );
}
