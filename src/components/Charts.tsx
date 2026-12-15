import type { DayPoint, Week } from '../schema';

function niceCeil(max: number): number {
  if (max <= 10) return 10;
  if (max <= 20) return 20;
  if (max <= 40) return 40;
  if (max <= 50) return 50;
  if (max <= 80) return 80;
  if (max <= 100) return 100;
  return Math.ceil(max / 20) * 20;
}

export function WeekChart({ weeks }: { weeks: Week[] }) {
  const width = 520;
  const height = 240;
  const pad = { top: 16, right: 16, bottom: 36, left: 36 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const max = niceCeil(Math.max(...weeks.flatMap((w) => [w.cards, w.commits]), 0));
  const groupW = innerW / Math.max(weeks.length, 1);
  const barW = Math.min(28, groupW * 0.28);
  const ticks = 4;

  return (
    <figure className="chart-card">
      <figcaption>Cards and commits by week</figcaption>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Completed cards and public commits per ISO week"
      >
        {Array.from({ length: ticks + 1 }, (_, i) => {
          const v = (max / ticks) * i;
          const y = pad.top + innerH - (v / max) * innerH;
          return (
            <g key={v}>
              <line className="grid" x1={pad.left} x2={width - pad.right} y1={y} y2={y} />
              <text className="tick" x={pad.left - 8} y={y + 4} textAnchor="end">
                {v}
              </text>
            </g>
          );
        })}
        {weeks.map((w, i) => {
          const cx = pad.left + groupW * i + groupW / 2;
          const hCards = (w.cards / max) * innerH;
          const hCommits = (w.commits / max) * innerH;
          return (
            <g key={w.id}>
              <rect
                className="bar-a"
                x={cx - barW - 4}
                y={pad.top + innerH - hCards}
                width={barW}
                height={hCards}
                rx="3"
              >
                <title>{`${w.label}: ${w.cards} cards`}</title>
              </rect>
              <rect
                className="bar-b"
                x={cx + 4}
                y={pad.top + innerH - hCommits}
                width={barW}
                height={hCommits}
                rx="3"
              >
                <title>{`${w.label}: ${w.commits} commits`}</title>
              </rect>
              <text className="axis-label" x={cx} y={height - 12} textAnchor="middle">
                {w.label.replace('Week ', 'W')}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

export function DayChart({ days }: { days: DayPoint[] }) {
  const width = 640;
  const height = 240;
  const pad = { top: 16, right: 16, bottom: 36, left: 36 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const max = niceCeil(Math.max(...days.flatMap((d) => [d.cards, d.commits]), 0));
  const n = Math.max(days.length - 1, 1);
  const xAt = (i: number) => pad.left + (innerW * i) / n;
  const yAt = (v: number) => pad.top + innerH - (v / max) * innerH;
  const ticks = 4;
  const labelIdx = new Set(
    days
      .map((_, i) => i)
      .filter(
        (i) =>
          i === 0 ||
          i === days.length - 1 ||
          days[i]?.label === '22.11' ||
          days[i]?.label === '24.11' ||
          days[i]?.label === '26.11',
      ),
  );

  const path = (key: 'cards' | 'commits') =>
    days
      .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(d[key]).toFixed(1)}`)
      .join(' ');

  return (
    <figure className="chart-card">
      <figcaption>Cards and commits by day</figcaption>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Completed cards and public commits per day"
      >
        {Array.from({ length: ticks + 1 }, (_, i) => {
          const v = (max / ticks) * i;
          const y = yAt(v);
          return (
            <g key={v}>
              <line className="grid" x1={pad.left} x2={width - pad.right} y1={y} y2={y} />
              <text className="tick" x={pad.left - 8} y={y + 4} textAnchor="end">
                {v}
              </text>
            </g>
          );
        })}
        <path className="line-a" d={path('cards')} fill="none" />
        <path className="line-b" d={path('commits')} fill="none" />
        {days.map((d, i) => (
          <g key={d.date}>
            <circle className="dot-a" cx={xAt(i)} cy={yAt(d.cards)} r="3.5">
              <title>{`${d.label}: ${d.cards} cards`}</title>
            </circle>
            <circle className="dot-b" cx={xAt(i)} cy={yAt(d.commits)} r="3.5">
              <title>{`${d.label}: ${d.commits} commits`}</title>
            </circle>
            {labelIdx.has(i) ? (
              <text className="axis-label" x={xAt(i)} y={height - 12} textAnchor="middle">
                {d.label}
              </text>
            ) : null}
          </g>
        ))}
      </svg>
    </figure>
  );
}

export function ChartLegend() {
  return (
    <ul className="legend" aria-label="Chart series">
      <li>
        <span className="swatch swatch-a" />
        Completed cards
      </li>
      <li>
        <span className="swatch swatch-b" />
        Public commits
      </li>
    </ul>
  );
}
