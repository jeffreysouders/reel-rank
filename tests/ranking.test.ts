import { describe, expect, it } from "vitest";
import {
  applyComparison,
  finalize,
  isComplete,
  nextOpponent,
  rebalanceAll,
  startRanking,
} from "../src/ranking/engine";
import { Movie } from "../src/types";

function makeMovie(id: string, score: number, rank: number): Movie {
  return {
    id,
    title: id,
    releaseYear: 2024,
    dateWatched: "2024-01-01",
    format: "Theater",
    bucket: "liked",
    rankWithinBucket: rank,
    derivedScore: score,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  };
}

describe("ranking engine", () => {
  it("inserts into an empty bucket at index 0", () => {
    const candidate = {
      id: "new",
      title: "New",
      releaseYear: 2024,
      dateWatched: "2024-01-01",
      format: "Theater" as const,
      bucket: "liked" as const,
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
    };
    const state = startRanking(candidate, []);
    expect(isComplete(state)).toBe(true);
    expect(nextOpponent(state)).toBeNull();
    const result = finalize(state, []);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("new");
  });

  it("places candidate at the top when always preferred", () => {
    const existing: Movie[] = [
      makeMovie("a", 9, 0),
      makeMovie("b", 8, 1),
      makeMovie("c", 7, 2),
    ];
    const candidate = {
      id: "new",
      title: "New",
      releaseYear: 2024,
      dateWatched: "2024-01-01",
      format: "Theater" as const,
      bucket: "liked" as const,
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
    };

    let state = startRanking(candidate, existing);
    while (!isComplete(state)) {
      state = applyComparison(state, "left");
    }
    const result = finalize(state, existing);
    const liked = result
      .filter((m) => m.bucket === "liked")
      .sort((a, b) => a.rankWithinBucket - b.rankWithinBucket);
    expect(liked[0].id).toBe("new");
    expect(liked[liked.length - 1].id).toBe("c");
  });

  it("places candidate at the bottom when always rejected", () => {
    const existing: Movie[] = [
      makeMovie("a", 9, 0),
      makeMovie("b", 8, 1),
      makeMovie("c", 7, 2),
    ];
    const candidate = {
      id: "new",
      title: "New",
      releaseYear: 2024,
      dateWatched: "2024-01-01",
      format: "Theater" as const,
      bucket: "liked" as const,
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
    };

    let state = startRanking(candidate, existing);
    while (!isComplete(state)) {
      state = applyComparison(state, "right");
    }
    const result = finalize(state, existing);
    const liked = result
      .filter((m) => m.bucket === "liked")
      .sort((a, b) => a.rankWithinBucket - b.rankWithinBucket);
    expect(liked[liked.length - 1].id).toBe("new");
  });

  it("converges in at most ceil(log2(n+1)) comparisons", () => {
    const n = 16;
    const existing: Movie[] = Array.from({ length: n }, (_, i) =>
      makeMovie(`m${i}`, 10 - i * 0.2, i),
    );
    const candidate = {
      id: "new",
      title: "New",
      releaseYear: 2024,
      dateWatched: "2024-01-01",
      format: "Theater" as const,
      bucket: "liked" as const,
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
    };
    let state = startRanking(candidate, existing);
    let comparisons = 0;
    while (!isComplete(state)) {
      state = applyComparison(state, comparisons % 2 === 0 ? "left" : "right");
      comparisons += 1;
    }
    expect(comparisons).toBeLessThanOrEqual(Math.ceil(Math.log2(n + 1)));
  });

  it("rebalances scores so the top item gets the bucket max", () => {
    const movies: Movie[] = [
      makeMovie("a", 0, 0),
      makeMovie("b", 0, 1),
      makeMovie("c", 0, 2),
    ];
    const result = rebalanceAll(movies);
    const sorted = result.sort((a, b) => a.rankWithinBucket - b.rankWithinBucket);
    expect(sorted[0].derivedScore).toBeCloseTo(10.0, 1);
    expect(sorted[sorted.length - 1].derivedScore).toBeCloseTo(6.8, 1);
  });
});
