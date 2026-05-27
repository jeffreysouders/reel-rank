# Contributing to Reel Rank

Thanks for your interest in contributing! This project is intentionally small and is used as a hands-on example for an SDLC workshop, so the contribution flow is meant to be approachable.

## Development setup

```bash
git clone https://github.com/<your-user>/reel-rank.git
cd reel-rank
npm install
npm run dev
```

## Before opening a PR

Please make sure the following pass locally:

```bash
npm run typecheck
npm run test
npm run build
```

CI will run the same checks on every pull request.

## Branching & commits

- Branch from `main` using a descriptive name, e.g. `feat/keyboard-shortcuts` or `fix/score-rebalance-edge-case`.
- Keep PRs focused — one logical change per PR.
- Use clear commit messages (Conventional Commits encouraged: `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`).

## Code style

- TypeScript strict mode is on; please keep it green.
- Prefer small, pure functions in `src/ranking/` so they're easy to unit-test.
- Tailwind classes inline in components is fine; avoid creating a global CSS layer unless necessary.

## Reporting bugs / requesting features

Open an issue using one of the templates in `.github/ISSUE_TEMPLATE/`.

## Code of conduct

This project follows the [Contributor Covenant](./CODE_OF_CONDUCT.md).
