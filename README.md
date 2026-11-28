# Weekly coding progress

A public snapshot of completed work across Ali Ismail's personal repositories, plus what is queued next. Live at [https://ali1129js.github.io/progress/](https://ali1129js.github.io/progress/).

This is a static site, not a GitHub project board. It uses the approved gloss themes (Khaki, Graphite, Midnight), a theme selector, and a motion toggle that defaults to static. There is no high-contrast theme. `prefers-reduced-motion` always forces static motion.

The site only lists public personal work. Portfolio items appear by merged PR title, without links to a private repository. Unmerged private PRs are omitted.

## Refresh the snapshot

Data is not live. To update the site:

1. On the development machine, from `/workspace/projects/progress-page/`, run:

   ```bash
   python3 gather.py
   ```

   That refreshes the board and public-commit inputs, then writes a privacy-filtered `data.json`. The same file is copied to `src/data.json` in this repo when that path exists. You can also run `python3 emit_public.py` if the gather JSON files are already current.

2. In this repo, run `npm test`, `npm run build`, and `npm run leak-guard`. The leak-guard must stay clean.

3. Commit `src/data.json` (and any site changes) and push to `main`. GitHub Actions typechecks, tests, builds, scans the output, and deploys to Pages.

Do not force-push. Do not put secrets, private repo links, or non-public work in `data.json`.

## Local development

```bash
npm ci
npm run dev
```

The production base path is `/progress/`. Preview with `npm run build && npm run preview`.

## Stack

Vite, React 19, strict TypeScript, Zod, Vitest. Charts are plain SVG. Deploy is GitHub Actions to GitHub Pages.
