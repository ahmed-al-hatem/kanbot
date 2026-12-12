import { useId, useState } from 'react';
import { Icon } from '@/components/Icon/Icon';
import { isArabicEnabled } from '@/features';
import { useT } from '@/i18n';
import { cx } from '@/lib/cx';
import { FAQ, hashOf, SECTION, stagger, type FaqKey } from './landingData';
import styles from './Landing.module.css';

const TITLE_ID = 'landing-faq';

/** An accordion with one answer open at a time, the first one on load. */
export function FaqSection() {
  const text = useT().landing.faq;
  const id = useId();
  const [open, setOpen] = useState<FaqKey | null>('free');
  // With the Arabic flag off there is no Arabic to tell about.
  const questions = FAQ.filter((key) => key !== 'arabic' || isArabicEnabled());

  return (
    <section id={SECTION.faq} className={styles.section} aria-labelledby={TITLE_ID}>
      <div className={cx(styles.wrap, styles.faqGrid)}>
        <div className={styles.sectionHead} data-reveal>
          <h2 id={TITLE_ID} className={styles.h2}>
            {text.title}
          </h2>
          <p className={styles.lead}>{text.lead}</p>
        </div>
        <div className={styles.faq}>
          {questions.map((key, index) => {
            const expanded = open === key;
            const answerId = `${id}-${key}`;
            return (
              <div key={key} className={styles.faqItem} data-reveal style={stagger(index)}>
                <h3>
                  <button
                    type="button"
                    className={styles.question}
                    aria-expanded={expanded}
                    aria-controls={answerId}
                    onClick={() => {
                      setOpen(expanded ? null : key);
                    }}
                  >
                    <span>{text[key].question}</span>
                    <Icon name="chevron-down" />
                  </button>
                </h3>
                <div id={answerId} className={styles.answer} hidden={!expanded}>
                  <p>{text[key].answer}</p>
                </div>
              </div>
            );
          })}
          <p className={cx(styles.small, styles.faqMore)}>
            {text.more}
            <a href={hashOf(SECTION.demo)}>{text.moreLink}</a>
            {text.moreAfter}
          </p>
        </div>
      </div>
    </section>
  );
}
