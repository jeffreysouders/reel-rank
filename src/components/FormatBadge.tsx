import { ViewingFormat } from "../types";

const STYLES: Record<ViewingFormat, string> = {
  Theater: "bg-amber-500/20 text-amber-200 ring-amber-400/30",
  IMAX: "bg-sky-500/20 text-sky-200 ring-sky-400/30",
  Dolby: "bg-fuchsia-500/20 text-fuchsia-200 ring-fuchsia-400/30",
  "Premium Large Format": "bg-emerald-500/20 text-emerald-200 ring-emerald-400/30",
  Streaming: "bg-neutral-500/20 text-neutral-200 ring-neutral-400/30",
  "Home Theater": "bg-indigo-500/20 text-indigo-200 ring-indigo-400/30",
  Airplane: "bg-cyan-500/20 text-cyan-200 ring-cyan-400/30",
  Other: "bg-neutral-700/40 text-neutral-200 ring-neutral-500/30",
};

export function FormatBadge({ format }: { format: ViewingFormat }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${STYLES[format]}`}
    >
      {format}
    </span>
  );
}
