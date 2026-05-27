# 🎬 Reel Rank — Product Requirements Document

> **Status:** Draft &nbsp;•&nbsp; **Owner:** Jeff Souders &nbsp;•&nbsp; **Last updated:** 2026-05-27
> **Type:** Internal SDLC Workshop Project &nbsp;•&nbsp; **Visibility:** Public repository

> A simple personal movie tracker that ranks the films you've seen this year using Beli-style pairwise comparisons, with awareness of the format you watched in (Theater, IMAX, Streaming, etc).

**Source of truth:** This document mirrors the [Notion PRD](https://www.notion.so/36dda74ef045808ba5bbfa9d3dab0da1). The Notion page is canonical; please keep this file in sync when the PRD changes.

---

## Table of contents

- [1. Overview](#1-overview)
- [2. Goals & Non-Goals](#2-goals--non-goals)
- [3. Target User & Use Cases](#3-target-user--use-cases)
- [4. User Experience](#4-user-experience)
- [5. Ranking Algorithm (Beli-style)](#5-ranking-algorithm-beli-style)
- [6. Data Model](#6-data-model)
- [7. Technical Design](#7-technical-design)
- [8. Open-Source & Public Project Setup](#8-open-source--public-project-setup)
- [9. Milestones](#9-milestones)
- [10. Success Metrics](#10-success-metrics)
- [11. Risks & Mitigations](#11-risks--mitigations)
- [12. Out of Scope (Future Considerations)](#12-out-of-scope-future-considerations)
- [13. Open Questions](#13-open-questions)
- [Appendix A — Original brief](#appendix-a--original-brief)

---

## 1. Overview

**Reel Rank** is a lightweight web app that helps a single user log the movies they've watched in a given year and produce a personally-ranked list. Instead of asking the user to assign an abstract 1–10 score, Reel Rank uses a **Beli-style pairwise comparison flow**: after each new entry, the user compares the new film against a small set of previously-ranked films, and the app derives a score from the resulting order.

The app also captures the **viewing format** (Theater, IMAX, Dolby, Streaming, Home Theater, Airplane, etc.) so the user can later filter rankings by experience.

This project is intentionally scoped for an **SDLC Workshop**: it should be simple enough to build, test, deploy, and demo end-to-end within the workshop, while exercising real product, engineering, and release practices.

## 2. Goals & Non-Goals

### 2.1 Goals

- Let a user **log a movie** they've watched, including title, year, date watched, and viewing format.
- Provide a **Beli-style ranking flow** that orders films via pairwise comparison rather than numeric scoring.
- Display a **ranked list of films seen this year**, with derived scores and viewing format badges.
- Support **basic filtering** by year and by viewing format.
- Ship as a **public, open-source project** suitable for an end-to-end SDLC walkthrough (issue → PR → CI → deploy).

### 2.2 Non-Goals

- ❌ No integration with external movie APIs (TMDB, OMDb, Letterboxd, etc.). All movie metadata is **user-entered** or pulled from a **stubbed local dataset**.
- ❌ No multi-user accounts, social features, or sharing flows.
- ❌ No mobile-native app — responsive web only.
- ❌ No recommendations engine, ML-based scoring, or trailers/streaming links.
- ❌ No payments, premium tiers, or analytics beyond minimal local telemetry.

## 3. Target User & Use Cases

**Primary user:** A single film enthusiast (the workshop attendee) who wants a personal year-in-review style ranking of films they've watched.

**Representative use cases:**

1. *"I just watched Dune: Part Two in IMAX — I want to log it and see where it lands against the other films I've seen this year."*
2. *"Show me my top 10 films of the year, ranked."*
3. *"Show me only the films I saw in a theater (vs streaming)."*
4. *"I think I overrated this film — let me re-run comparisons to re-rank it."*

## 4. User Experience

### 4.1 Core flows

1. **Add a movie**
   - User clicks "Add movie".
   - Form: title, release year, date watched, viewing format (dropdown), optional notes.
   - On save, the app immediately enters the **ranking flow**.
2. **Rank via pairwise comparison (Beli-style)**
   - The app first asks: *"How did you feel about it?"* — **Liked it / It was fine / Didn't like it**. This selects the bucket (and a starting score band).
   - The app then presents 1–N head-to-head comparisons within that bucket using a **binary search** over the existing ranked list.
   - After ~`log2(N)` comparisons, the film is inserted at the correct position. Scores are recomputed across the list.
3. **Browse ranked list**
   - Default view: all films seen this year, ordered by derived score (descending).
   - Each row shows: rank, title, year, format badge, date watched, derived score (e.g. 8.7).
   - Filters: **Year**, **Format**, **Bucket** (Liked / Fine / Disliked).
4. **Re-rank a film**
   - From a film's detail row, user can trigger "Re-rank" which re-enters the comparison flow for that entry.
5. **Edit or delete a film**
   - Standard inline edit/delete; deletion recomputes scores.

### 4.2 UX principles

- **One-handed, keyboard-friendly comparison flow** — arrow keys or `A` / `B` keys to pick a side.
- **Fast** — comparisons should feel instant; no network round trips required for the ranking math.
- **Minimal** — no clutter, no nav drawers. Two pages: **Add/Rank** and **List**.

## 5. Ranking Algorithm (Beli-style)

- Each film belongs to one of three **buckets**: Liked (score range 6.8–10.0), Fine (4.0–6.7), Didn't like (0.0–3.9).
- Within a bucket, films are stored in an ordered list.
- When inserting a new film, the app runs a **binary search by comparison**: it picks the median film in the bucket, asks "Which did you prefer?", and narrows the range until the insertion index is found.
- After insertion, scores are evenly redistributed across the bucket's range so the ordering implies the score.
- Re-ranking simply removes the film and re-inserts it.

## 6. Data Model

Storage is **local-first** (browser `localStorage` or a small embedded SQLite via `sql.js`). No backend database is required for v1.

```typescript
type ViewingFormat =
  | "Theater"
  | "IMAX"
  | "Dolby"
  | "Premium Large Format"
  | "Streaming"
  | "Home Theater"
  | "Airplane"
  | "Other";

type Bucket = "liked" | "fine" | "disliked";

interface Movie {
  id: string;
  title: string;
  releaseYear: number;
  dateWatched: string;
  format: ViewingFormat;
  notes?: string;
  bucket: Bucket;
  rankWithinBucket: number;
  derivedScore: number;
  createdAt: string;
  updatedAt: string;
}
```

### 6.1 Stubbed seed data

To support demos without external APIs, the app ships with a **small stub catalog** (`/data/stub-movies.json`) of ~30 popular films across recent years. The "Add movie" form offers a typeahead over this stub list, but always allows free-text entry too. The stub catalog is the **only** source of pre-filled metadata — there are **no network calls** to third-party services.

## 7. Technical Design

### 7.1 Stack

- **Frontend:** React + TypeScript + Vite
- **Styling:** Tailwind CSS
- **State / storage:** Local React state + `localStorage` for persistence (no backend)
- **Testing:** Vitest + React Testing Library; Playwright for one end-to-end happy path
- **Tooling:** ESLint, Prettier, TypeScript strict mode
- **CI/CD:** GitHub Actions → build + test on PR; deploy to GitHub Pages on merge to `main`

### 7.2 Architecture

```mermaid
flowchart LR
    User["User"] --> UI["React UI<br>(Add / Rank / List)"]
    UI --> Ranker["Ranking Engine<br>(pairwise binary search)"]
    UI --> Store["Local Store<br>(localStorage)"]
    Ranker --> Store
    Stub["Stub catalog<br>(stub-movies.json)"] --> UI
```

### 7.3 Project structure (proposed)

```
reel-rank/
├── src/
│   ├── components/      # AddMovieForm, RankFlow, RankedList, FormatBadge
│   ├── ranking/         # binary-search insertion, score recomputation
│   ├── storage/         # localStorage adapter
│   ├── data/            # stub-movies.json
│   ├── App.tsx
│   └── main.tsx
├── tests/
├── e2e/                 # Playwright
└── .github/workflows/   # ci.yml, deploy.yml
```

## 8. Open-Source & Public Project Setup

The repository is **public** from day one. Required at repo root:

- [ ] `README.md` — what it is, how to run locally, screenshots/GIF of the flow.
- [ ] `LICENSE` — MIT.
- [ ] `CONTRIBUTING.md` — branch naming, PR template, how to run tests.
- [ ] `CODE_OF_CONDUCT.md` — Contributor Covenant.
- [ ] `.github/ISSUE_TEMPLATE/` — bug report + feature request templates.
- [ ] `.github/pull_request_template.md`.
- [ ] `.github/workflows/ci.yml` — lint + typecheck + unit tests on every PR.
- [ ] `.github/workflows/deploy.yml` — deploy to GitHub Pages on push to `main`.

## 9. Milestones

| Milestone | Scope | Exit criteria |
| --- | --- | --- |
| **M1 — Scaffold** | Vite + React + TS + Tailwind, ESLint/Prettier, public repo, MIT license, CI green | `npm run dev` works; CI passes on `main` |
| **M2 — Add & List** | Add movie form, localStorage persistence, basic list view, format badges | Can add movies and see them listed across reloads |
| **M3 — Ranking engine** | Bucket selector + pairwise binary-search insertion + score recomputation | Unit tests cover insertion edge cases; flow is keyboard-driven |
| **M4 — Filters & Re-rank** | Filter by year / format / bucket; re-rank entry; edit & delete | Manual QA across all filter + re-rank paths |
| **M5 — Polish & Deploy** | Empty states, responsive layout, Playwright happy path, deploy to GitHub Pages | Public URL live; README has screenshots/GIF |

## 10. Success Metrics

Since this is a personal/workshop project, success is qualitative:

- ✅ User can go from "watched a movie" → "film ranked in their list" in **under 30 seconds**.
- ✅ Ranking flow takes **no more than ~`log2(N) + 1` comparisons** to place a new film.
- ✅ App works fully **offline** after first load.
- ✅ Repo passes a **first-time-contributor smoke test**: clone, install, run, and submit a trivial PR — all CI green.

## 11. Risks & Mitigations

| Risk | Mitigation |
| --- | --- |
| Pairwise comparisons feel tedious for large lists | Use bucket pre-selection + binary search to cap comparisons at ~`log2(N)` |
| Derived scores feel arbitrary after rebalancing | Anchor scores to bucket ranges and only show 1 decimal place |
| Workshop time overruns | Milestones M1–M3 are the MVP; M4 and M5 are stretch |
| No external metadata = thin movie info | Ship a curated stub catalog + free-text fallback; explicitly call out as a non-goal |

## 12. Out of Scope (Future Considerations)

- Integration with TMDB / Letterboxd once a real backend exists.
- Multi-user accounts and shared lists.
- Exporting a year-in-review shareable card.
- TV shows and limited series.

## 13. Open Questions

- [ ] Should re-ranking be triggered automatically when a film is edited, or always manual?
- [ ] Should we cap the visible list at a year, or allow "all time" with a year filter?
- [ ] Do we want a quick "compare two arbitrary films" mode outside of the insertion flow?

---

## Appendix A — Original brief

> I want to build a movie rating / tracking app that I can use to track all the films I have seen this year and then scores them similar to Beli. It should also take into account the format I saw the movie in (in theater, imax, etc)
