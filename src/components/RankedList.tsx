import { Movie } from "../types";
import { FormatBadge } from "./FormatBadge";

interface Props {
  movies: Movie[];
  onRerank: (movie: Movie) => void;
  onDelete: (movie: Movie) => void;
}

export function RankedList({ movies, onRerank, onDelete }: Props) {
  if (movies.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-800 p-10 text-center text-neutral-400">
        <p className="text-lg">No films ranked yet.</p>
        <p className="mt-1 text-sm">
          Click <span className="font-semibold text-amber-400">Add movie</span> to log
          one.
        </p>
      </div>
    );
  }

  const sorted = [...movies].sort((a, b) => b.derivedScore - a.derivedScore);

  return (
    <ol className="divide-y divide-neutral-800 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900">
      {sorted.map((m, i) => (
        <li
          key={m.id}
          className="grid grid-cols-[2.5rem_3.5rem_1fr_auto] items-center gap-4 px-4 py-3"
        >
          <span className="text-right text-sm font-medium text-neutral-500">
            #{i + 1}
          </span>
          <span className="rounded-md bg-neutral-800 px-2 py-1 text-center text-sm font-semibold text-amber-300">
            {m.derivedScore.toFixed(1)}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-medium">{m.title}</span>
              <span className="text-xs text-neutral-500">({m.releaseYear})</span>
            </div>
            <div className="mt-1 flex items-center gap-2 text-xs text-neutral-400">
              <FormatBadge format={m.format} />
              <span>watched {m.dateWatched}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onRerank(m)}
              className="rounded-md border border-neutral-700 px-2 py-1 text-xs text-neutral-200 hover:bg-neutral-800"
            >
              Re-rank
            </button>
            <button
              onClick={() => onDelete(m)}
              className="rounded-md border border-rose-900/60 px-2 py-1 text-xs text-rose-300 hover:bg-rose-950/40"
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ol>
  );
}
