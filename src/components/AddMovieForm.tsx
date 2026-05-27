import { useMemo, useState } from "react";
import stubMovies from "../data/stub-movies.json";
import { StubMovie, ViewingFormat, VIEWING_FORMATS } from "../types";

interface Props {
  onSubmit: (input: {
    title: string;
    releaseYear: number;
    dateWatched: string;
    format: ViewingFormat;
    notes?: string;
  }) => void;
  onCancel?: () => void;
}

const STUB: StubMovie[] = stubMovies as StubMovie[];

export function AddMovieForm({ onSubmit, onCancel }: Props) {
  const [title, setTitle] = useState("");
  const [releaseYear, setReleaseYear] = useState<number>(new Date().getFullYear());
  const [dateWatched, setDateWatched] = useState<string>(
    new Date().toISOString().slice(0, 10),
  );
  const [format, setFormat] = useState<ViewingFormat>("Theater");
  const [notes, setNotes] = useState("");

  const suggestions = useMemo(() => {
    if (!title.trim()) return [];
    const q = title.trim().toLowerCase();
    return STUB.filter((m) => m.title.toLowerCase().includes(q)).slice(0, 6);
  }, [title]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      releaseYear,
      dateWatched,
      format,
      notes: notes.trim() || undefined,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-neutral-800 bg-neutral-900 p-6"
    >
      <h2 className="text-xl font-semibold">Add a movie</h2>

      <div className="space-y-1">
        <label className="block text-sm text-neutral-300">Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          list="stub-titles"
          required
          placeholder="e.g. Dune: Part Two"
          className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none"
        />
        <datalist id="stub-titles">
          {suggestions.map((s) => (
            <option key={`${s.title}-${s.releaseYear}`} value={s.title}>
              {`${s.title} (${s.releaseYear})`}
            </option>
          ))}
        </datalist>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="block text-sm text-neutral-300">Release year</label>
          <input
            type="number"
            value={releaseYear}
            onChange={(e) => setReleaseYear(Number(e.target.value))}
            min={1900}
            max={2100}
            className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-sm text-neutral-300">Date watched</label>
          <input
            type="date"
            value={dateWatched}
            onChange={(e) => setDateWatched(e.target.value)}
            className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-sm text-neutral-300">Viewing format</label>
        <select
          value={format}
          onChange={(e) => setFormat(e.target.value as ViewingFormat)}
          className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none"
        >
          {VIEWING_FORMATS.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label className="block text-sm text-neutral-300">Notes (optional)</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none"
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md px-3 py-2 text-sm text-neutral-300 hover:bg-neutral-800"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-amber-400"
        >
          Continue to ranking
        </button>
      </div>
    </form>
  );
}
