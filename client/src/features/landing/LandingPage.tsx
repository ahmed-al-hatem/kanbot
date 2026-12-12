import { useRef } from 'react';
import { Link } from 'react-router';
import { ButtonLink } from '@/components/Button/Button';
import { Icon } from '@/components/Icon/Icon';
import { Logo } from '@/components/Logo/Logo';
import { DEMO_LOGIN_PATH } from '@/features/auth/demoAccount';
import { SkipLink } from '@/features/shell/SkipLink';
import { useT } from '@/i18n';
import { cx } from '@/lib/cx';
import { useDocumentTitle } from '@/lib/documentTitle';
import { CtaRow } from './CtaRow';
import { DemoSection } from './DemoSection';
import { FaqSection } from './FaqSection';
import { LandingHeader } from './LandingHeader';
import { LandingHero } from './LandingHero';
import {
  AiSection,
  CraftSection,
  FeaturesSection,
  HowSection,
  ProblemSection,
} from './LandingSections';
import { LanguageButton } from './LanguageButton';
import { DOCS_URL, GITHUB_URL, hashOf, SECTION } from './landingData';
import { useInitialHash, useReveal, useSectionSpy } from './useLandingMotion';
import styles from './Landing.module.css';

const FINAL_ID = 'landing-final';

function FinalSection() {
  const t = useT();
  return (
    <section className={cx(styles.section, styles.final)} aria-labelledby={FINAL_ID}>
      <div className={cx(styles.wrap, styles.finalContent)} data-reveal>
        <span aria-hidden>
          <Logo size={56} />
        </span>
        <h2 id={FINAL_ID} className={styles.h2}>
          {t.landing.final.title}
        </h2>
        <p className={styles.lead}>{t.landing.tagline}</p>
        <CtaRow />
      </div>
    </section>
  );
}

function LandingFooter() {
  const t = useT();
  const text = t.landing.footer;
  return (
    <footer className={styles.footer}>
      <div className={cx(styles.wrap, styles.footerRow)}>
        <a className={styles.brand} href={hashOf(SECTION.top)} aria-label={t.landing.home}>
          <Logo size={24} wordmark />
        </a>
        <span className={styles.small}>{t.landing.tagline}</span>
        <nav aria-label={text.label}>
          <Link to="/login">{text.app}</Link>
          <a href={GITHUB_URL}>{text.github}</a>
          <a href={DOCS_URL}>{text.docs}</a>
          <LanguageButton className={styles.footerLanguage} />
        </nav>
        <span className={cx(styles.small, styles.copyright)}>{text.copyright}</span>
      </div>
    </footer>
  );
}

/**
 * The public page at `/` for signed-out visitors (landing canvas, `Landing.dc.html` and
 * `LandingAr.dc.html`). Signed-in visitors never see it: `GuestRoute` sends them to Projects.
 */
export function LandingPage() {
  const t = useT();
  const rootRef = useRef<HTMLDivElement>(null);
  const { active, pastHero } = useSectionSpy();
  useDocumentTitle(t.landing.pageTitle);
  useReveal(rootRef);
  useInitialHash();

  return (
    <div ref={rootRef} className={styles.page}>
      <SkipLink />
      <LandingHeader active={active} />
      <main id="main" tabIndex={-1} className={styles.main}>
        <LandingHero paused={pastHero} />
        <ProblemSection />
        <FeaturesSection />
        <HowSection />
        <AiSection />
        <CraftSection />
        <DemoSection />
        <FaqSection />
        <FinalSection />
      </main>
      <LandingFooter />
      {pastHero && (
        <>
          <div className={styles.mobileCta}>
            <ButtonLink to={DEMO_LOGIN_PATH} variant="primary" size="lg" className={styles.cta}>
              {t.landing.cta.demo}
            </ButtonLink>
          </div>
          <a
            className={styles.toTop}
            href={hashOf(SECTION.top)}
            aria-label={t.landing.nav.backToTop}
          >
            <Icon name="arrow-right" />
          </a>
        </>
      )}
    </div>
  );
}
