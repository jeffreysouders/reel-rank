import { Bucket, BUCKET_RANGES, Movie } from "../types";

export type Comparison = "left" | "right";

export interface PendingRanking {
  candidate: Omit<Movie, "rankWithinBucket" | "derivedScore">;
  bucketOrder: Movie[];
  low: number;
  high: number;
}

/**
 * Start ranking a new (or re-ranked) film inside its bucket.
 * Uses binary search bounds against the current ordered bucket.
 */
export function startRanking(
  candidate: Omit<Movie, "rankWithinBucket" | "derivedScore">,
  allMovies: Movie[],
): PendingRanking {
  const bucketOrder = allMovies
    .filter((m) => m.bucket === candidate.bucket && m.id !== candidate.id)
    .sort((a, b) => a.rankWithinBucket - b.rankWithinBucket);

  return {
    candidate,
    bucketOrder,
    low: 0,
    high: bucketOrder.length,
  };
}

/** Returns the next opponent to compare against, or null if the position is found. */
export function nextOpponent(state: PendingRanking): Movie | null {
  if (state.low >= state.high) return null;
  const mid = Math.floor((state.low + state.high) / 2);
  return state.bucketOrder[mid];
}

/**
 * Apply a user comparison.
 * "left" means the candidate was preferred over the opponent.
 * "right" means the opponent was preferred over the candidate.
 */
export function applyComparison(
  state: PendingRanking,
  choice: Comparison,
): PendingRanking {
  const mid = Math.floor((state.low + state.high) / 2);
  if (choice === "left") {
    return { ...state, high: mid };
  }
  return { ...state, low: mid + 1 };
}

/** Returns true when the binary search has converged. */
export function isComplete(state: PendingRanking): boolean {
  return state.low >= state.high;
}

/**
 * Finalize the candidate's position inside its bucket and produce a fully-rebalanced
 * list of movies (every movie in the affected bucket gets a fresh derivedScore).
 */
export function finalize(state: PendingRanking, allMovies: Movie[]): Movie[] {
  if (!isComplete(state)) {
    throw new Error("Cannot finalize ranking before comparisons are complete.");
  }

  const insertionIndex = state.low;
  const others = allMovies.filter(
    (m) => m.id !== state.candidate.id && m.bucket !== state.candidate.bucket,
  );

  const inserted: Movie = {
    ...state.candidate,
    rankWithinBucket: insertionIndex,
    derivedScore: 0,
  };

  const newBucketOrder = [
    ...state.bucketOrder.slice(0, insertionIndex),
    inserted,
    ...state.bucketOrder.slice(insertionIndex),
  ];

  const rebalanced = rebalanceBucket(newBucketOrder, state.candidate.bucket);

  return [...others, ...rebalanced];
}

/**
 * Rebalance a bucket's derivedScore values so they're evenly distributed across
 * the bucket's score range, with the top of the list at the high end.
 */
export function rebalanceBucket(bucket: Movie[], bucketKey: Bucket): Movie[] {
  const [min, max] = BUCKET_RANGES[bucketKey];
  const n = bucket.length;
  if (n === 0) return bucket;

  return bucket.map((movie, index) => {
    const positionFromTop = index;
    const score =
      n === 1
        ? (min + max) / 2
        : max - (positionFromTop * (max - min)) / (n - 1);
    return {
      ...movie,
      rankWithinBucket: index,
      derivedScore: roundTo(score, 1),
      updatedAt: new Date().toISOString(),
    };
  });
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/** Helper: rebalance every bucket in a movie list (used after deletes). */
export function rebalanceAll(movies: Movie[]): Movie[] {
  const buckets: Bucket[] = ["liked", "fine", "disliked"];
  return buckets.flatMap((bucket) => {
    const inBucket = movies
      .filter((m) => m.bucket === bucket)
      .sort((a, b) => a.rankWithinBucket - b.rankWithinBucket);
    return rebalanceBucket(inBucket, bucket);
  });
}
