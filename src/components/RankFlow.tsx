import { useEffect, useMemo, useState } from "react";
import {
  applyComparison,
  Comparison,
  finalize,
  isComplete,
  nextOpponent,
  PendingRanking,
  startRanking,
} from "../ranking/engine";
import { Bucket, BUCKET_LABELS, Movie } from "../types";

interface Props {
  candidate: Omit<Movie, "bucket" | "rankWithinBucket" | "derivedScore">;
  allMovies: Movie[];
  onDone: (updatedAll: Movie[]) => void;
  onCancel: () => void;
}

export function RankFlow({ candidate, allMovies, onDone, onCancel }: Props) {
  const [bucket, setBucket] = useState<Bucket | null>(null);
  const [state, setState] = useState<PendingRanking | null>(null);

  useEffect(() => {
    if (!bucket) return;
    setState(startRanking({ ...candidate, bucket }, allMovies));
  }, [bucket, candidate, allMovies]);

  const opponent = useMemo(
    () => (state ? nextOpponent(state) : null),
    [state],
  );

  useEffect(() => {
    if (!state || !opponent) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "a" || e.key === "A" || e.key === "ArrowLeft") {
        choose("left");
      } else if (e.key === "b" || e.key === "B" || e.key === "ArrowRight") {
        choose("right");
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  function choose(choice: Comparison) {
    if (!state) return;
    const next = applyComparison(state, choice);
    if (isComplete(next)) {
      const updated = finalize(next, allMovies);
      onDone(updated);
    } else {
      setState(next);
    }
  }

  if (!bucket) {
    return (
      <div className="space-y-4 rounded-xl border border-neutral-800 bg-neutral-900 p-6">
        <h2 className="text-xl font-semibold">
          How did you feel about <span className="italic">{candidate.title}</span>?
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <BucketButton
            label={BUCKET_LABELS.liked}
            tone="bg-emerald-600 hover:bg-emerald-500"
            onClick={() => setBucket("liked")}
          />
          <BucketButton
            label={BUCKET_LABELS.fine}
            tone="bg-amber-600 hover:bg-amber-500"
            onClick={() => setBucket("fine")}
          />
          <BucketButton
            label={BUCKET_LABELS.disliked}
            tone="bg-rose-600 hover:bg-rose-500"
            onClick={() => setBucket("disliked")}
          />
        </div>
        <div className="flex justify-end">
          <button
            onClick={onCancel}
            className="text-sm text-neutral-400 hover:text-neutral-200"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (!state || !opponent) {
    if (state && isComplete(state)) {
      const updated = finalize(state, allMovies);
      onDone(updated);
    }
    return (
      <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-6">
        <p className="text-neutral-300">Placing your film…</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-xl border border-neutral-800 bg-neutral-900 p-6">
      <p className="text-sm uppercase tracking-wide text-neutral-400">
        Which did you like more?
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <ComparisonCard
          label={candidate.title}
          sub={`${candidate.releaseYear} · new`}
          shortcut="A"
          onClick={() => choose("left")}
        />
        <ComparisonCard
          label={opponent.title}
          sub={`${opponent.releaseYear} · score ${opponent.derivedScore.toFixed(1)}`}
          shortcut="B"
          onClick={() => choose("right")}
        />
      </div>
      <p className="text-xs text-neutral-500">
        Tip: press <kbd>A</kbd> / <kbd>B</kbd> or <kbd>←</kbd> / <kbd>→</kbd>
      </p>
      <div className="flex justify-end">
        <button
          onClick={onCancel}
          className="text-sm text-neutral-400 hover:text-neutral-200"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function BucketButton({
  label,
  tone,
  onClick,
}: {
  label: string;
  tone: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg px-4 py-3 text-sm font-semibold text-white shadow-sm transition ${tone}`}
    >
      {label}
    </button>
  );
}

function ComparisonCard({
  label,
  sub,
  shortcut,
  onClick,
}: {
  label: string;
  sub: string;
  shortcut: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-start gap-2 rounded-lg border border-neutral-700 bg-neutral-950 p-4 text-left transition hover:border-amber-400/60 hover:bg-neutral-900"
    >
      <span className="text-xs font-semibold text-amber-300">[{shortcut}]</span>
      <span className="text-base font-medium">{label}</span>
      <span className="text-xs text-neutral-400">{sub}</span>
    </button>
  );
}
