import { useEffect, useLayoutEffect, useState, type RefObject } from 'react';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { NAV_SECTIONS, SECTION, type SectionId } from './landingData';

/** jsdom (the unit tests) and very old browsers don't have it: the page then shows as it is. */
const canObserve = () => 'IntersectionObserver' in window;

/**
 * Fades the `data-reveal` elements in as they scroll into view. The CSS hides them only under
 * `data-js`, set here before the first paint, so without IntersectionObserver or with reduced
 * motion everything is simply visible.
 */
export function useReveal(rootRef: RefObject<HTMLElement | null>) {
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || reduced || !canObserve()) return;
    root.setAttribute('data-js', '');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-in', '');
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
    );
    for (const element of root.querySelectorAll('[data-reveal]')) observer.observe(element);
    return () => {
      observer.disconnect();
      root.removeAttribute('data-js');
    };
  }, [rootRef, reduced]);
}

/** Reading progress (`--sp`, 0 to 1) and the header's shadow once the page has scrolled. */
export function useScrollProgress(headerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const header = headerRef.current;
      if (!header) return;
      const page = document.documentElement;
      const distance = Math.max(1, page.scrollHeight - page.clientHeight);
      header.style.setProperty('--sp', String(Math.min(1, window.scrollY / distance)));
      header.toggleAttribute('data-scrolled', window.scrollY > 4);
    };
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [headerRef]);
}

/** The section on screen (underlined in the header), and whether the hero has scrolled away. */
export function useSectionSpy() {
  const [active, setActive] = useState<SectionId>(SECTION.top);
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    if (!canObserve()) return;
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id as SectionId);
        }
      },
      { rootMargin: '-35% 0px -60% 0px' },
    );
    for (const id of [SECTION.top, ...NAV_SECTIONS, SECTION.demo]) {
      const section = document.getElementById(id);
      if (section) spy.observe(section);
    }

    const heroObserver = new IntersectionObserver(
      (entries) => {
        setPastHero(!entries.at(-1)?.isIntersecting);
      },
      { threshold: 0.1 },
    );
    const hero = document.getElementById(SECTION.top);
    if (hero) heroObserver.observe(hero);

    return () => {
      spy.disconnect();
      heroObserver.disconnect();
    };
  }, []);

  return { active, pastHero };
}

/** A shared link like `/#faq`: the section doesn't exist yet when the browser looks for it. */
export function useInitialHash() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);
}
