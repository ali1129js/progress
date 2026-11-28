# What this site is teaching

A public progress page has to be designed twice: once as a layout people can actually read, and once as a filter so nothing private or sensitive goes out with the numbers.

## Theme and motion as data attributes

The three gloss backgrounds (Khaki, Graphite, Midnight) live on `document.documentElement.dataset.theme`. A tiny script in `index.html` applies the stored theme and motion before React boots, so the first paint does not flash the wrong palette. The first visit follows the OS (dark becomes Graphite, light becomes Khaki). Motion defaults to static. `prefers-reduced-motion` always wins.

Contrast pairs are declared next to the hex tokens and tested against the CSS, so a drifted colour fails CI instead of shipping a low-contrast control.

## Generated data, not a live board

`gather.py` reads the project board and public commit history, then `emit_public.py` writes a smaller `data.json` for this site. That second step is the privacy boundary: private repository URLs are stripped, unmerged private PRs are dropped, and personal or assignee-specific wording never reaches the public file. The site only imports that JSON. Refreshing the live page is therefore "run the script, commit, push", not a server or a token in the browser.

## Charts without a chart library

Two SVG figures (week columns, day lines) share one legend and the same two series colours. The marks use theme tokens that were checked for a 3:1 contrast against the paper and the cards, so the plot stays readable in Khaki as well as in Graphite and Midnight.
