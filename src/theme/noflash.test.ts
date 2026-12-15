import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MOTION_KEY, THEME_KEY } from './colors';
import { effectiveMotion, resolveTheme } from './theme';

const html = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), '../../index.html'),
  'utf8',
);

describe('no-flash boot script', () => {
  it('uses the same storage keys as the app', () => {
    expect(html).toContain(THEME_KEY);
    expect(html).toContain(MOTION_KEY);
  });

  it('matches resolveTheme and effectiveMotion', () => {
    expect(resolveTheme(null, true)).toBe('graphite');
    expect(resolveTheme(null, false)).toBe('khaki');
    expect(resolveTheme('midnight', false)).toBe('midnight');
    expect(effectiveMotion('animated', true)).toBe('static');
    expect(effectiveMotion('animated', false)).toBe('animated');
    expect(effectiveMotion('static', false)).toBe('static');
  });

  it('defaults motion to static unless stored as animated', () => {
    expect(html).toContain("localStorage.getItem('progress.motion') === 'animated'");
  });
});
