import { THEME_LABELS, THEME_NAMES, type Motion, type Theme } from '../theme/colors';

export function ThemeToggle({
  theme,
  onTheme,
  motion,
  reducedMotion,
  onMotion,
}: {
  theme: Theme;
  onTheme: (t: Theme) => void;
  motion: Motion;
  reducedMotion: boolean;
  onMotion: () => void;
}) {
  const animated = motion === 'animated' && !reducedMotion;
  return (
    <div className="controls">
      <label className="theme-select">
        <span>Theme</span>
        <select value={theme} onChange={(e) => onTheme(e.target.value as Theme)}>
          {THEME_NAMES.map((n) => (
            <option key={n} value={n}>
              {THEME_LABELS[n]}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className="motion-toggle"
        aria-pressed={animated}
        disabled={reducedMotion}
        title={reducedMotion ? 'Motion is reduced in your system settings' : undefined}
        onClick={onMotion}
      >
        {animated ? 'Motion: on' : 'Motion: off'}
      </button>
    </div>
  );
}
