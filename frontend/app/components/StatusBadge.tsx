import type { JobState } from "~/lib/api";

const BADGE_STYLES: Record<JobState, { wrap: string; dot: string; pulse: boolean }> = {
  waiting:   { wrap: "bg-zinc-800 text-zinc-300",      dot: "bg-zinc-500",   pulse: false },
  active:    { wrap: "bg-blue-500/10 text-blue-400",   dot: "bg-blue-400",   pulse: true  },
  completed: { wrap: "bg-green-500/10 text-green-400", dot: "bg-green-400",  pulse: false },
  failed:    { wrap: "bg-red-500/10 text-red-400",     dot: "bg-red-400",    pulse: false },
};

const DEFAULT_LABELS: Record<JobState, string> = {
  waiting:   "Queued",
  active:    "Processing",
  completed: "Completed",
  failed:    "Failed",
};

export function StatusBadge({
  status,
  labels,
}: {
  status: JobState;
  labels?: Partial<Record<JobState, string>>;
}) {
  const s = BADGE_STYLES[status];
  const label = labels?.[status] ?? DEFAULT_LABELS[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${s.wrap}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot} ${s.pulse ? "animate-pulse" : ""}`} />
      {label}
    </span>
  );
}
