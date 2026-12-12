import { Icon } from '@/components/Icon/Icon';
import { useT } from '@/i18n';
import { cx } from '@/lib/cx';
import { CtaRow } from './CtaRow';
import { SECTION, SITE_ADDRESS, stagger } from './landingData';
import { Shot } from './Shot';
import styles from './Landing.module.css';

const TITLE_ID = 'landing-title';
const COLUMNS = [0, 1, 2, 3];
/** The card in the micro-demo, as in the screenshot behind it. */
const DEMO_KEY = 'KAN-19';

/** Decorative: a card moves to Done, then the AI drafts two todos (8s loop). */
function MiniDemo({ paused }: { paused: boolean }) {
  const t = useT();
  const text = t.landing.hero;
  return (
    <div className={styles.miniDemo} data-reveal data-paused={paused || undefined} aria-hidden>
      <div className={styles.miniColumns}>
        <div className={styles.miniColumn}>
          <b>
            <i className={styles.dotProgress} />
            {t.todos.status.in_progress}
          </b>
        </div>
        <div className={styles.miniColumn}>
          <b>
            <i className={styles.dotDone} />
            {t.todos.status.done}
          </b>
        </div>
        <div className={styles.miniCard}>
          <span>{DEMO_KEY}</span>
          {text.demoCard}
        </div>
      </div>
      <div className={styles.miniAi}>
        <span className={styles.miniAiHead}>
          <Icon name="ai-sparkle" className={styles.sparkle} />
          {text.drafting}
          <span className={styles.miniDots}>
            <i />
            <i />
            <i />
          </span>
        </span>
        <span className={styles.miniRow}>
          {text.draftLayout}
          <em>{t.count.points(5)}</em>
        </span>
        <span className={styles.miniRow}>
          {text.draftAvatar}
          <em>{t.count.points(5)}</em>
        </span>
      </div>
    </div>
  );
}

/** `paused`: the micro-demo stops while the hero is off screen. */
export function LandingHero({ paused }: { paused: boolean }) {
  const t = useT();
  const text = t.landing.hero;
  return (
    <section id={SECTION.top} className={styles.hero} aria-labelledby={TITLE_ID}>
      <div className={styles.heroArt} aria-hidden>
        <div className={cx(styles.wrap, styles.heroArtGrid)}>
          <div className={styles.heroArtColumns}>
            {COLUMNS.map((column) => (
              <div key={column} className={styles.heroArtColumn} style={stagger(column)} />
            ))}
          </div>
        </div>
      </div>
      <div className={cx(styles.wrap, styles.heroGrid)}>
        <div className={styles.heroText}>
          <span className={styles.eyebrow} data-reveal style={stagger(0)}>
            {text.eyebrow}
          </span>
          <h1 id={TITLE_ID} className={styles.h1} data-reveal style={stagger(1)}>
            {t.landing.tagline}
          </h1>
          <p className={styles.lead} data-reveal style={stagger(2)}>
            {text.lead}
          </p>
          <div className={styles.heroCta} data-reveal style={stagger(3)}>
            <CtaRow />
          </div>
          <p className={cx(styles.small, styles.heroNote)} data-reveal style={stagger(4)}>
            <Icon name="check-mark" />
            {text.note}
          </p>
        </div>
        <div className={styles.heroMedia}>
          <div className={styles.browser} data-reveal>
            <div className={styles.browserBar} aria-hidden>
              <i />
              <i />
              <i />
              <span className={styles.address} dir="ltr">
                {SITE_ADDRESS}
              </span>
            </div>
            <Shot name="hero" alt={text.shot} priority />
          </div>
          <MiniDemo paused={paused} />
        </div>
      </div>
    </section>
  );
}
