import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEME_NAMES, colors, contrastPairs, contrastRatio, type Theme } from './colors';

const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../index.css'), 'utf8');

const CSS_VARS: Record<string, string> = {
  bg: '--bg',
  surface: '--surface',
  inset: '--inset',
  text: '--text',
  muted: '--muted',
  line: '--line',
  'border-strong': '--border-strong',
  accent: '--accent',
  'on-accent': '--on-accent',
  chartA: '--chart-a',
  chartB: '--chart-b',
};

function blockFor(theme: Theme): string {
  if (theme === 'khaki') {
    const start = css.indexOf(':root,');
    const end = css.indexOf("[data-theme='graphite']");
    return css.slice(start, end);
  }
  const needle = `[data-theme='${theme}']`;
  const start = css.indexOf(needle);
  const next = THEME_NAMES[THEME_NAMES.indexOf(theme) + 1];
  const end = next ? css.indexOf(`[data-theme='${next}']`) : css.indexOf('*,');
  return css.slice(start, end);
}

function cssHex(block: string, token: string): string {
  const prop = CSS_VARS[token];
  if (!prop) throw new Error(`unknown token ${token}`);
  const m = block.match(new RegExp(`${prop}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m?.[1]) throw new Error(`missing ${prop} in theme block`);
  return m[1].toLowerCase();
}

describe('gloss contrast and CSS drift', () => {
  it('has no high-contrast theme', () => {
    expect(THEME_NAMES).toEqual(['khaki', 'graphite', 'midnight']);
    expect(css.toLowerCase()).not.toMatch(/high[- ]contrast/);
  });

  it.each(THEME_NAMES)('%s tokens match index.css and pass AA pairs', (theme) => {
    const block = blockFor(theme);
    for (const [token, hex] of Object.entries(colors[theme])) {
      expect(cssHex(block, token)).toBe(hex);
    }
    for (const pair of contrastPairs) {
      const ratio = contrastRatio(colors[theme][pair.bg], colors[theme][pair.fg]);
      expect(ratio, `${theme} ${pair.fg} on ${pair.bg}`).toBeGreaterThanOrEqual(pair.min);
    }
  });
});
