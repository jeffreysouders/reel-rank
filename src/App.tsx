import { useEffect, useMemo, useState } from "react";
import { AddMovieForm } from "./components/AddMovieForm";
import { Filters, FilterState } from "./components/Filters";
import { RankedList } from "./components/RankedList";
import { RankFlow } from "./components/RankFlow";
import { rebalanceAll } from "./ranking/engine";
import { loadMovies, saveMovies } from "./storage/localStore";
import { Movie } from "./types";

type View =
  | { kind: "list" }
  | { kind: "add" }
  | {
      kind: "rank";
      candidate: Omit<Movie, "bucket" | "rankWithinBucket" | "derivedScore">;
    };

export default function App() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [view, setView] = useState<View>({ kind: "list" });
  const [filters, setFilters] = useState<FilterState>({
    year: "all",
    format: "all",
    bucket: "all",
  });

  useEffect(() => {
    setMovies(loadMovies());
  }, []);

  useEffect(() => {
    saveMovies(movies);
  }, [movies]);

  const years = useMemo(
    () =>
      Array.from(
        new Set(movies.map((m) => new Date(m.dateWatched).getFullYear())),
      ).sort((a, b) => b - a),
    [movies],
  );

  const filtered = useMemo(() => {
    return movies.filter((m) => {
      if (filters.year !== "all") {
        if (new Date(m.dateWatched).getFullYear() !== filters.year) return false;
      }
      if (filters.format !== "all" && m.format !== filters.format) return false;
      if (filters.bucket !== "all" && m.bucket !== filters.bucket) return false;
      return true;
    });
  }, [movies, filters]);

  function handleSubmitNew(input: {
    title: string;
    releaseYear: number;
    dateWatched: string;
    format: Movie["format"];
    notes?: string;
  }) {
    const now = new Date().toISOString();
    const candidate: Omit<
      Movie,
      "bucket" | "rankWithinBucket" | "derivedScore"
    > = {
      id: cryptoRandomId(),
      title: input.title,
      releaseYear: input.releaseYear,
      dateWatched: input.dateWatched,
      format: input.format,
      notes: input.notes,
      createdAt: now,
      updatedAt: now,
    };
    setView({ kind: "rank", candidate });
  }

  function handleRerank(movie: Movie) {
    setView({
      kind: "rank",
      candidate: {
        id: movie.id,
        title: movie.title,
        releaseYear: movie.releaseYear,
        dateWatched: movie.dateWatched,
        format: movie.format,
        notes: movie.notes,
        createdAt: movie.createdAt,
        updatedAt: new Date().toISOString(),
      },
    });
  }

  function handleDelete(movie: Movie) {
    const remaining = movies.filter((m) => m.id !== movie.id);
    setMovies(rebalanceAll(remaining));
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            <span className="text-amber-400">Reel</span> Rank
          </h1>
          <p className="text-sm text-neutral-400">
            Your year in film, ranked head-to-head.
          </p>
        </div>
        {view.kind === "list" && (
          <button
            onClick={() => setView({ kind: "add" })}
            className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-amber-400"
          >
            + Add movie
          </button>
        )}
      </header>

      {view.kind === "add" && (
        <AddMovieForm
          onSubmit={handleSubmitNew}
          onCancel={() => setView({ kind: "list" })}
        />
      )}

      {view.kind === "rank" && (
        <RankFlow
          candidate={view.candidate}
          allMovies={movies}
          onDone={(next) => {
            setMovies(next);
            setView({ kind: "list" });
          }}
          onCancel={() => setView({ kind: "list" })}
        />
      )}

      {view.kind === "list" && (
        <div className="space-y-4">
          <Filters filters={filters} years={years} onChange={setFilters} />
          <RankedList
            movies={filtered}
            onRerank={handleRerank}
            onDelete={handleDelete}
          />
        </div>
      )}

      <footer className="mt-10 text-center text-xs text-neutral-600">
        Built for the SDLC Workshop · No external APIs · Data lives in your browser
      </footer>
    </div>
  );
}

function cryptoRandomId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
