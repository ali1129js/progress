import { useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ChartLegend, DayChart, WeekChart } from './components/Charts';
import { ThemeToggle } from './components/ThemeToggle';
import { data, type Card, type PlanItem } from './schema';
import { useMotion, useTheme } from './theme/theme';

function formatDate(iso: string): string {
  return `${iso.slice(8, 10)}.${iso.slice(5, 7)}`;
}

function repoHref(repo: string): string | null {
  if (!repo || repo === 'portfolio') return null;
  return `https://github.com/ali1129js/${repo}`;
}

function RepoName({ repo }: { repo: string }) {
  const href = repoHref(repo);
  if (!href) return <span>{repo}</span>;
  return (
    <a href={href} rel="noreferrer">
      {repo}
    </a>
  );
}

function LinkCell({ card }: { card: Card }) {
  if (card.url) {
    return (
      <a href={card.url} rel="noreferrer">
        {card.linkLabel ?? 'link'}
      </a>
    );
  }
  return <span>{card.linkLabel ?? ''}</span>;
}

function PlanTable({ items, showSize }: { items: PlanItem[]; showSize: boolean }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Card</th>
            <th>Repo</th>
            {showSize ? <th>Size</th> : null}
            <th>Summary</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>
                <RepoName repo={item.repo} />
              </td>
              {showSize ? <td>{item.size}</td> : null}
              <td>{item.summary}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function App() {
  const [theme, setTheme] = useTheme();
  const [motion, toggleMotion, reduced] = useMotion();
  const newest = data.weeks[data.weeks.length - 1]?.id ?? '';
  const [weekId, setWeekId] = useState(newest);
  const week = data.weeks.find((w) => w.id === weekId) ?? data.weeks[data.weeks.length - 1];
  const weekCards = useMemo(() => data.cards.filter((c) => c.week === weekId), [weekId]);
  const fileOnlyCount = weekCards.filter((c) => c.fileOnly).length;
  const current = data.weeks.find((w) => w.inProgress);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const tabWeeks = useMemo(() => [...data.weeks].reverse(), []);

  // Roving tabindex: arrows, Home and End move focus and select, like the Game Arcade picker.
  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = tabWeeks.length - 1;
    let next: number;
    if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1;
    else if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;
    else return;
    event.preventDefault();
    const target = tabWeeks[next];
    if (!target) return;
    setWeekId(target.id);
    tabRefs.current[target.id]?.focus();
  };

  if (!week) {
    return <p>No week data.</p>;
  }

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="top">
        <div className="top-inner">
          <div>
            <p className="eyebrow">ali1129js · public work</p>
            <h1>Weekly coding progress</h1>
          </div>
          <ThemeToggle
            theme={theme}
            onTheme={setTheme}
            motion={motion}
            reducedMotion={reduced}
            onMotion={toggleMotion}
          />
        </div>
      </header>

      <main id="main">
        <p className="lead">
          Completed backlog cards week by week, what is next, and the project decisions still open.
          Snapshot as of {data.asOfLabel}. Refreshed when the public data file is rebuilt and
          pushed.
        </p>

        <section className="metrics" aria-label="Snapshot figures">
          <div>
            <p className="metric-value">{data.stats.completedCards}</p>
            <p className="metric-label">Completed cards</p>
            <p className="metric-detail">Public personal repos, {data.weeks.length} ISO weeks</p>
          </div>
          <div>
            <p className="metric-value">{data.stats.openOnBoard}</p>
            <p className="metric-label">Open on the board</p>
            <p className="metric-detail">
              {data.stats.unflagged} unflagged, {data.stats.needsDecision} need a decision,{' '}
              {data.stats.crt} CRT
            </p>
          </div>
          <div>
            <p className="metric-value">{data.stats.publicCommits}</p>
            <p className="metric-label">Public commits</p>
            <p className="metric-detail">
              {data.weeks.map((w) => `${w.label.replace('Week ', 'W')}: ${w.commits}`).join(', ')}
            </p>
          </div>
          <div>
            <p className="metric-value">{data.stats.needsDecision}</p>
            <p className="metric-label">Board items needing a decision</p>
            <p className="metric-detail">Plus a few file-only follow-ups</p>
          </div>
        </section>

        {current ? (
          <p className="callout" role="note">
            <strong>{current.label} is still open.</strong> It runs {current.range}. This site is a
            snapshot, not a live board.
          </p>
        ) : null}

        <ChartLegend />
        <div className="chart-grid">
          <WeekChart weeks={data.weeks} />
          <DayChart days={data.byDay} />
        </div>
        <p className="quiet">
          Cards and commits are not one to one. Some cards took more than one commit, 19 and 20
          November have setup work that predates numbered cards, and a few dependency fixes are
          included in the commit counts. Portfolio work is listed by merged PR titles, without links
          to a private repo.
        </p>

        <section aria-labelledby="completed-heading">
          <h2 id="completed-heading">Completed cards</h2>
          <div className="week-switch" role="tablist" aria-label="ISO week">
            {tabWeeks.map((w, index) => (
              <button
                key={w.id}
                ref={(el) => {
                  tabRefs.current[w.id] = el;
                }}
                type="button"
                role="tab"
                id={'week-tab-' + w.id}
                aria-selected={w.id === weekId}
                aria-controls="week-panel"
                tabIndex={w.id === weekId ? 0 : -1}
                className={w.id === weekId ? 'is-active' : undefined}
                onClick={() => setWeekId(w.id)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
              >
                {w.label}
                <span className="count">{w.cards}</span>
              </button>
            ))}
          </div>
          <div role="tabpanel" id="week-panel" aria-labelledby={'week-tab-' + weekId}>
            <p className="quiet">
              {week.label} · {week.range}. {week.cards} cards, {week.commits} public commits.
              {fileOnlyCount > 0
                ? ' A * marks a card that is in the detailed backlog file but no longer on the board.'
                : ''}
            </p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Card</th>
                    <th>Date</th>
                    <th>Repo</th>
                    <th>Summary</th>
                    <th>Link</th>
                  </tr>
                </thead>
                <tbody>
                  {weekCards.map((card) => (
                    <tr key={card.id}>
                      <td>{card.fileOnly ? `${card.id} *` : card.id}</td>
                      <td>{formatDate(card.date)}</td>
                      <td>
                        <RepoName repo={card.repo} />
                      </td>
                      <td>{card.summary}</td>
                      <td>
                        <LinkCell card={card} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section aria-labelledby="plans-heading">
          <h2 id="plans-heading">What is next</h2>
          <p className="quiet">
            Order follows the project board. The daily run picks the top eligible unflagged card.
            Code Review Trainer stays at the end. Cards that still need a decision are listed
            separately and are not auto-picked.
          </p>

          <h3>Next up</h3>
          <PlanTable items={data.plans.next} showSize />

          <h3>Later</h3>
          <PlanTable items={data.plans.later} showSize />

          <h3>Needs a decision</h3>
          <PlanTable items={data.plans.needsDecision} showSize />

          <h3>Code Review Trainer</h3>
          <p className="quiet">
            Kept at the end of the board. The public repo does not exist yet; CRT-01 would create
            it.
          </p>
          <PlanTable items={data.plans.crt} showSize />

          <h3>In the backlog file, not on the board</h3>
          <p className="quiet">
            The board is the source of truth for daily order. These cards are still open in the
            detailed backlog file and would need to be added to the board to join the rotation.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Card</th>
                  <th>Repo</th>
                  <th>Flag</th>
                  <th>Summary</th>
                </tr>
              </thead>
              <tbody>
                {data.plans.fileOnly.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>
                      <RepoName repo={item.repo} />
                    </td>
                    <td>{item.needsDecision ? 'Needs a decision' : 'None'}</td>
                    <td>{item.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="decisions-heading">
          <h2 id="decisions-heading">Open decisions</h2>
          <ul className="decisions">
            {data.openDecisions.map((item) => (
              <li key={item.id}>
                <p className="decision-id">{item.id}</p>
                <p className="decision-title">{item.title}</p>
                <p className="decision-detail">{item.detail}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="notes-heading">
          <h2 id="notes-heading">Data notes</h2>
          <ul className="notes">
            {data.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>
      </main>

      <footer>
        <p>Snapshot as of {data.asOfLabel}.</p>
      </footer>
    </>
  );
}
