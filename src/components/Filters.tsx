import { Bucket, BUCKET_LABELS, ViewingFormat, VIEWING_FORMATS } from "../types";

export interface FilterState {
  year: number | "all";
  format: ViewingFormat | "all";
  bucket: Bucket | "all";
}

interface Props {
  filters: FilterState;
  years: number[];
  onChange: (next: FilterState) => void;
}

export function Filters({ filters, years, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-end gap-3 rounded-xl border border-neutral-800 bg-neutral-900 p-4">
      <Field label="Year">
        <select
          value={filters.year}
          onChange={(e) =>
            onChange({
              ...filters,
              year: e.target.value === "all" ? "all" : Number(e.target.value),
            })
          }
          className="rounded-md border border-neutral-700 bg-neutral-950 px-2 py-1 text-sm"
        >
          <option value="all">All</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Format">
        <select
          value={filters.format}
          onChange={(e) =>
            onChange({ ...filters, format: e.target.value as ViewingFormat | "all" })
          }
          className="rounded-md border border-neutral-700 bg-neutral-950 px-2 py-1 text-sm"
        >
          <option value="all">All</option>
          {VIEWING_FORMATS.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Bucket">
        <select
          value={filters.bucket}
          onChange={(e) =>
            onChange({ ...filters, bucket: e.target.value as Bucket | "all" })
          }
          className="rounded-md border border-neutral-700 bg-neutral-950 px-2 py-1 text-sm"
        >
          <option value="all">All</option>
          {(Object.keys(BUCKET_LABELS) as Bucket[]).map((b) => (
            <option key={b} value={b}>
              {BUCKET_LABELS[b]}
            </option>
          ))}
        </select>
      </Field>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs text-neutral-400">
      <span>{label}</span>
      {children}
    </label>
  );
}
