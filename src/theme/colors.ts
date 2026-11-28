/**
 * Named gloss theme tokens. src/index.css must carry the same hex values
 * (src/theme/colors.test.ts parses the CSS and fails on drift).
 * Contrast pairs must meet WCAG AA (4.5:1 text, 3:1 control borders).
 * There is no high-contrast theme.
 */
export const THEME_NAMES = ['khaki', 'graphite', 'midnight'] as const;
export type Theme = (typeof THEME_NAMES)[number];

export const THEME_LABELS: Readonly<Record<Theme, string>> = {
  khaki: 'Khaki',
  graphite: 'Graphite',
  midnight: 'Midnight',
};

export const THEME_KEY = 'progress.theme';
export const MOTION_KEY = 'progress.motion';
export const MOTION_NAMES = ['static', 'animated'] as const;
export type Motion = (typeof MOTION_NAMES)[number];

export const colors = {
  khaki: {
    bg: '#d8cdae',
    surface: '#ebe4d0',
    inset: '#e0d7ba',
    text: '#2a2418',
    muted: '#554c3e',
    line: '#b8ac8e',
    'border-strong': '#6f6550',
    accent: '#214bb3',
    'on-accent': '#ffffff',
    chartA: '#214bb3',
    chartB: '#8a5a00',
  },
  graphite: {
    bg: '#1e2329',
    surface: '#2a313a',
    inset: '#343d48',
    text: '#e8ecf1',
    muted: '#a7b0bc',
    line: '#3a4350',
    'border-strong': '#707a8a',
    accent: '#8daeff',
    'on-accent': '#1e2329',
    chartA: '#8daeff',
    chartB: '#ffc15e',
  },
  midnight: {
    bg: '#1b1428',
    surface: '#2a2238',
    inset: '#352c46',
    text: '#ede7f6',
    muted: '#c9c2d6',
    line: '#4a4060',
    'border-strong': '#7a7288',
    accent: '#a9c0ff',
    'on-accent': '#1b1428',
    chartA: '#a9c0ff',
    chartB: '#ffc66b',
  },
} as const satisfies Record<Theme, Record<string, string>>;

export type TokenName = keyof (typeof colors)['khaki'];

export interface Pair {
  bg: TokenName;
  fg: TokenName;
  min: number;
}

export const contrastPairs: readonly Pair[] = [
  { bg: 'bg', fg: 'text', min: 4.5 },
  { bg: 'bg', fg: 'muted', min: 4.5 },
  { bg: 'surface', fg: 'text', min: 4.5 },
  { bg: 'surface', fg: 'muted', min: 4.5 },
  { bg: 'surface', fg: 'accent', min: 4.5 },
  { bg: 'inset', fg: 'text', min: 4.5 },
  { bg: 'inset', fg: 'muted', min: 4.5 },
  { bg: 'accent', fg: 'on-accent', min: 4.5 },
  { bg: 'bg', fg: 'chartA', min: 3 },
  { bg: 'bg', fg: 'chartB', min: 3 },
  { bg: 'surface', fg: 'chartA', min: 3 },
  { bg: 'surface', fg: 'chartB', min: 3 },
  { bg: 'surface', fg: 'border-strong', min: 3 },
  { bg: 'bg', fg: 'border-strong', min: 3 },
];

function channel(v: number): number {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string): number {
  const n = parseInt(hex.replace('#', ''), 16);
  return (
    0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
  );
}

export function contrastRatio(a: string, b: string): number {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
