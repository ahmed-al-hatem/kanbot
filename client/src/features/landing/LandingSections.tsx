import { Icon, type IconName } from '@/components/Icon/Icon';
import { KeyHint } from '@/components/KeyHint/KeyHint';
import { Logo } from '@/components/Logo/Logo';
import { useT } from '@/i18n';
import { cx } from '@/lib/cx';
import { AI_CARDS, CRAFT, FEATURES, SECTION, stagger } from './landingData';
import { Shot } from './Shot';
import styles from './Landing.module.css';

const TITLES = {
  problem: 'landing-problem',
  features: 'landing-features',
  how: 'landing-how',
  ai: 'landing-ai',
  craft: 'landing-craft',
} as const;

interface CompareCardProps {
  title: string;
  points: readonly string[];
  index: number;
  highlighted?: boolean;
}

function CompareCard({ title, points, index, highlighted = false }: CompareCardProps) {
  const icon: IconName = highlighted ? 'check-mark' : 'cross';
  return (
    <div
      className={cx(styles.compareCard, highlighted && styles.highlighted)}
      data-reveal
      style={stagger(index)}
    >
      <h3 className={styles.h3}>
        {highlighted && (
          <span aria-hidden>
            <Logo size={24} />
          </span>
        )}
        {title}
      </h3>
      <ul>
        {points.map((point) => (
          <li key={point}>
            <Icon name={icon} />
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProblemSection() {
  const text = useT().landing.problem;
  return (
    <section className={cx(styles.section, styles.sunken)} aria-labelledby={TITLES.problem}>
      <div className={styles.wrap}>
        <div className={cx(styles.sectionHead, styles.centered)} data-reveal>
          <h2 id={TITLES.problem} className={styles.h2}>
            {text.line1}
            <br />
            {text.line2}
          </h2>
        </div>
        <div className={styles.compare}>
          <CompareCard {...text.lists} index={0} />
          <CompareCard {...text.kanbot} index={1} highlighted />
          <CompareCard {...text.trackers} index={2} />
        </div>
      </div>
    </section>
  );
}

export function FeaturesSection() {
  const text = useT().landing.features;
  return (
    <section id={SECTION.features} className={styles.section} aria-labelledby={TITLES.features}>
      <div className={styles.wrap}>
        <div className={styles.sectionHead} data-reveal>
          <span className={styles.eyebrow}>{text.eyebrow}</span>
          <h2 id={TITLES.features} className={styles.h2}>
            {text.title}
          </h2>
          <p className={styles.lead}>{text.lead}</p>
        </div>
        <div className={styles.featureGrid}>
          {FEATURES.map(({ key, icon }, index) => (
            <div key={key} className={styles.feature} data-reveal style={stagger(index)}>
              <span className={styles.tile}>
                <Icon name={icon} size={20} />
              </span>
              <h3 className={styles.h3}>{text[key].title}</h3>
              <p>{text[key].text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowSection() {
  const text = useT().landing.how;
  return (
    <section
      id={SECTION.how}
      className={cx(styles.section, styles.sunken)}
      aria-labelledby={TITLES.how}
    >
      <div className={styles.wrap}>
        <div className={cx(styles.sectionHead, styles.centered)} data-reveal>
          <span className={styles.eyebrow}>{text.eyebrow}</span>
          <h2 id={TITLES.how} className={styles.h2}>
            {text.title}
          </h2>
        </div>
        <ol className={styles.steps} data-reveal>
          {text.steps.map((step, index) => (
            <li key={step.title} className={styles.step} style={stagger(index)}>
              <span className={styles.stepNumber} aria-hidden>
                {index + 1}
              </span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function AiSection() {
  const text = useT().landing.ai;
  return (
    <section
      id={SECTION.ai}
      className={cx(styles.section, styles.aiSection)}
      aria-labelledby={TITLES.ai}
    >
      <div className={styles.wrap}>
        <div className={cx(styles.sectionHead, styles.centered)} data-reveal>
          <span className={cx(styles.eyebrow, styles.aiEyebrow)}>
            <Icon name="ai-sparkle" className={styles.sparkle} />
            {text.eyebrow}
          </span>
          <h2 id={TITLES.ai} className={styles.h2}>
            {text.title}
          </h2>
          <p className={styles.lead}>{text.lead}</p>
          <span className={styles.trust}>
            <Icon name="lock-locked" className={styles.sparkle} />
            {text.trust}
          </span>
        </div>
        <div className={styles.aiGrid}>
          {AI_CARDS.map((key, index) => (
            <article key={key} className={styles.aiCard} data-reveal style={stagger(index)}>
              <div className={styles.aiCardText}>
                <h3 className={styles.h3}>
                  <Icon name="ai-sparkle" className={styles.sparkle} />
                  {text[key].title}
                </h3>
                <p>{text[key].text}</p>
              </div>
              <Shot name={key} alt={text[key].shot} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CraftSection() {
  const text = useT().landing.craft;
  return (
    <section className={styles.section} aria-labelledby={TITLES.craft}>
      <div className={styles.wrap}>
        <div className={styles.sectionHead} data-reveal>
          <h2 id={TITLES.craft} className={styles.h2}>
            {text.title}
          </h2>
        </div>
        <div className={styles.craftGrid}>
          {CRAFT.map(({ key, icon }, index) => (
            <div key={key} className={styles.craft} data-reveal style={stagger(index)}>
              <span className={styles.craftIcon}>
                <Icon name={icon} />
              </span>
              <div>
                <h3>{text[key].title}</h3>
                <p>
                  <KeyHint text={text[key].text} />
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
