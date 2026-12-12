import type { CSSProperties } from 'react';
import type { IconName } from '@/components/Icon/Icon';
import type { Messages } from '@/i18n';

/** Ids of the sections the header, the FAQ and the footer link to. */
export const SECTION = {
  top: 'top',
  features: 'features',
  how: 'how',
  ai: 'ai',
  demo: 'demo',
  faq: 'faq',
} as const;

export type SectionId = (typeof SECTION)[keyof typeof SECTION];

export const hashOf = (id: SectionId) => `#${id}`;

/** The header's anchors, in page order. */
export const NAV_SECTIONS = [SECTION.features, SECTION.how, SECTION.ai, SECTION.faq] as const;

/** The address drawn in the hero's browser frame. */
export const SITE_ADDRESS = 'ahmadhatem.dev/kanbot';

export const GITHUB_URL = 'https://github.com/ahmed-al-hatem/kanbot';
export const DOCS_URL = `${GITHUB_URL}/blob/main/client/README.md`;

type Landing = Messages['landing'];

export const FEATURES: readonly {
  key: 'backlog' | 'sprints' | 'board' | 'history';
  icon: IconName;
}[] = [
  { key: 'backlog', icon: 'backlog' },
  { key: 'sprints', icon: 'sprint' },
  { key: 'board', icon: 'board' },
  { key: 'history', icon: 'chart-bar' },
];

export const AI_CARDS = ['generate', 'plan', 'chat', 'summary'] as const;

export const CRAFT: readonly { key: Exclude<keyof Landing['craft'], 'title'>; icon: IconName }[] = [
  { key: 'theme', icon: 'theme' },
  { key: 'keyboard', icon: 'keyboard' },
  { key: 'undo', icon: 'drag-handle-vertical' },
  { key: 'mobile', icon: 'device-mobile' },
  { key: 'accessible', icon: 'accessibility' },
  { key: 'offline', icon: 'status-warning' },
];

export const FAQ = ['free', 'privacy', 'model', 'team', 'mobile', 'arabic'] as const;
export type FaqKey = (typeof FAQ)[number];

/** Delays an item's entry by its place in the row (`--i`, Landing.module.css). */
export const stagger = (index: number) => ({ '--i': index }) as CSSProperties;
