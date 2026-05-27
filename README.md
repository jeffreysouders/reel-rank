# Reel Rank

A simple personal movie tracker that ranks the films you've seen using **Beli-style pairwise comparisons**, with awareness of the format you watched in (Theater, IMAX, Streaming, etc.).

Built as a sample project for an SDLC workshop. Intentionally scoped: no external APIs, no backend, no account system. All data lives in your browser.

## Features

- Log films with title, release year, date watched, viewing format, and notes
- Bucket your reaction (**Liked / Fine / Didn't like**) then place the film via binary-search head-to-head comparisons
- Derived 0–10 score per film, rebalanced across the bucket after each insertion
- Filter by year, viewing format, and bucket
- Re-rank or delete entries at any time
- Keyboard-friendly comparison flow (`A` / `B` or `←` / `→`)
- Works fully offline after first load (data persisted to `localStorage`)

## Tech stack

- React 18 + TypeScript + Vite
- Tailwind CSS
- Vitest + Testing Library
- GitHub Actions for CI and GitHub Pages deploy

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL.

### Other scripts

```bash
npm run build      # production build
npm run preview    # preview the production build locally
npm run typecheck  # tsc --noEmit
npm run test       # run unit tests
```

## Project structure

```
src/
  components/      # AddMovieForm, RankFlow, RankedList, Filters, FormatBadge
  ranking/         # binary-search insertion + score rebalancing
  storage/         # localStorage adapter
  data/            # stub-movies.json (used for the title typeahead)
  App.tsx
  main.tsx
tests/             # vitest unit tests
.github/workflows/ # ci.yml, deploy.yml
```

## No external APIs

By design, Reel Rank does not call TMDB, OMDb, Letterboxd, or any other movie data service. The title typeahead is powered by a small **stubbed catalog** in `src/data/stub-movies.json`. You can freely type any title you like — the stub list is only a convenience.

## Product spec

The full Product Requirements Document lives at [`prd.md`](./prd.md) (mirror of the canonical [Notion PRD](https://www.notion.so/36dda74ef045808ba5bbfa9d3dab0da1)).

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

[MIT](./LICENSE)
