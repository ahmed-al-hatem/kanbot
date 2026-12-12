import { useEffect, useState } from 'react';
import { Button, ButtonLink, IconButton } from '@/components/Button/Button';
import { DEMO_ACCOUNT, DEMO_LOGIN_PATH } from '@/features/auth/demoAccount';
import { useT } from '@/i18n';
import { cx } from '@/lib/cx';
import { announce } from '@/stores/announcer';
import { toast } from '@/stores/toast';
import { SECTION } from './landingData';
import styles from './Landing.module.css';

const TITLE_ID = 'landing-demo';
/** How long a copy button shows its tick. */
const COPIED_MS = 2000;

type Copied = 'email' | 'password' | 'all';

/** The demo account's details with copy buttons, and the way in. */
export function DemoSection() {
  const t = useT();
  const text = t.landing.demo;
  const [copied, setCopied] = useState<Copied | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => {
      setCopied(null);
    }, COPIED_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [copied]);

  const copy = async (what: Copied, value: string, spoken: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(what);
      announce(spoken);
    } catch {
      toast.error(text.copyFailed);
    }
  };

  const credentials = [
    {
      key: 'email',
      label: t.auth.email,
      value: DEMO_ACCOUNT.email,
      copyLabel: text.copyEmail,
      spoken: text.emailCopied,
    },
    {
      key: 'password',
      label: t.auth.password,
      value: DEMO_ACCOUNT.password,
      copyLabel: text.copyPassword,
      spoken: text.passwordCopied,
    },
  ] as const;
  const allCopied = copied === 'all';

  return (
    <section
      id={SECTION.demo}
      className={cx(styles.section, styles.sunken)}
      aria-labelledby={TITLE_ID}
    >
      <div className={styles.wrap}>
        <div className={styles.demo} data-reveal>
          <div className={styles.demoText}>
            <h2 id={TITLE_ID} className={styles.h2}>
              {text.title}
            </h2>
            <p className={styles.lead}>{text.lead}</p>
            <p className={styles.small}>{text.note}</p>
          </div>
          <div className={styles.credentials}>
            <dl>
              {credentials.map(({ key, label, value, copyLabel, spoken }) => (
                <div key={key} className={styles.credential}>
                  <dt>{label}</dt>
                  <dd>
                    <bdi>{value}</bdi>
                    <IconButton
                      size="sm"
                      icon={copied === key ? 'check-mark' : 'copy'}
                      className={cx(copied === key && styles.copied)}
                      aria-label={copyLabel}
                      onClick={() => {
                        void copy(key, value, spoken);
                      }}
                    />
                  </dd>
                </div>
              ))}
            </dl>
            <div className={styles.demoActions}>
              <Button
                size="lg"
                icon={allCopied ? 'check-mark' : 'copy'}
                className={cx(styles.cta, allCopied && styles.copied)}
                aria-label={allCopied ? text.copied : text.copyLabel}
                onClick={() => {
                  void copy(
                    'all',
                    [DEMO_ACCOUNT.email, DEMO_ACCOUNT.password].join('\n'),
                    text.allCopied,
                  );
                }}
              >
                {allCopied ? text.copied : text.copy}
              </Button>
              <ButtonLink to={DEMO_LOGIN_PATH} variant="primary" size="lg" className={styles.cta}>
                {text.submit}
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
