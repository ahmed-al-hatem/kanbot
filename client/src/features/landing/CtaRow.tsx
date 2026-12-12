import { ButtonLink } from '@/components/Button/Button';
import { Icon } from '@/components/Icon/Icon';
import { DEMO_LOGIN_PATH } from '@/features/auth/demoAccount';
import { useT } from '@/i18n';
import styles from './Landing.module.css';

/** The page's two calls to action, in the hero and at the end. */
export function CtaRow() {
  const t = useT();
  return (
    <div className={styles.ctaRow}>
      <ButtonLink to={DEMO_LOGIN_PATH} variant="primary" size="lg" className={styles.cta}>
        {t.landing.cta.demo}
        <Icon name="arrow-right" className={styles.arrow} />
      </ButtonLink>
      <ButtonLink to="/register" size="lg" className={styles.cta}>
        {t.landing.cta.register}
      </ButtonLink>
    </div>
  );
}
