# What this site is teaching

A public progress page has to be designed twice: once as a layout people can actually read, and once as a filter so nothing private or sensitive goes out with the numbers.

## Theme and motion as data attributes

The three gloss backgrounds (Khaki, Graphite, Midnight) live on `document.documentElement.dataset.theme`. A tiny script in `index.html` applies the stored theme and motion before React boots, so the first paint does not flash the wrong palette. The first visit follows the OS (dark becomes Graphite, light becomes Khaki). Motion defaults to static. `prefers-reduced-motion` always wins.

Contrast pairs are declared next to the hex tokens and tested against the CSS, so a drifted colour fails CI instead of shipping a low-contrast control.

## Generated data, not a live board

`gather.py` reads the project board and public commit history, then `emit_public.py` writes a smaller `data.json` for this site. That second step is the privacy boundary: private repository URLs are stripped, unmerged private PRs are dropped, and personal or assignee-specific wording never reaches the public file. The site only imports that JSON. Refreshing the live page is therefore "run the script, commit, push", not a server or a token in the browser.

## Charts without a chart library

Two SVG figures (week columns, day lines) share one legend and the same two series colours. The marks use theme tokens that were checked for a 3:1 contrast against the paper and the cards, so the plot stays readable in Khaki as well as in Graphite and Midnight.

## Formatting is checked in CI (PRG-02)

Prettier is a dev dependency, with `.prettierrc.json` and the scripts `format` and `format:check`. The CI job in `deploy.yml` runs `npm run format:check` right after `npm ci`, so a file that drifts from the style fails CI instead of being noticed later.

One choice matters here: the config sets `"singleQuote": true`. The contrast tests find the theme blocks in `src/index.css` by the text `[data-theme='graphite']`, and the no-flash test looks for `localStorage.getItem('progress.motion') === 'animated'` in `index.html`. With Prettier's default double quotes, those strings change and three tests fail, although the page itself works. Matching the quote style the code already used keeps the formatting change from touching what the tests read. Lesson: before formatting a whole repo, run the tests, because a test that reads source text as a string is sensitive to style changes.

## Linting in CI (PRG-03)

ESLint with `typescript-eslint` and the React hooks plugin now runs as `npm run lint`, and the CI job in `deploy.yml` runs it after `format:check`. The repo uses TypeScript 5.9, which `typescript-eslint` supports, so no side-by-side setup was needed (unlike movie-recommender and rec-sys, which use TypeScript 7).

ESLint found one real problem: in `src/leak-guard.test.ts` the variable `text` was initialised to an empty string that was never read, because the `try` always assigns it or the `catch` skips the file. The initial value was removed. No rule was switched off.
