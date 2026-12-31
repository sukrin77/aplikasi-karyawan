import { cn } from "@/lib/utils";
import { statusLabel } from "@/lib/types";

const tones: Record<string, string> = {
  hadir: "bg-primary/10 text-primary border-primary/25",
  terlambat: "bg-warning/10 text-warning border-warning/30",
  pending: "bg-warning/10 text-warning border-warning/30",
  disetujui: "bg-primary/10 text-primary border-primary/25",
  ditolak: "bg-danger/10 text-danger border-danger/30",
  kosong: "bg-muted text-muted-foreground border-border",
};

export default function StatusBadge({
  status,
  className,
  label,
}: {
  status?: string;
  className?: string;
  label?: string;
}) {
  const key = status && tones[status] ? status : "kosong";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        tones[key],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {label ?? statusLabel(status)}
    </span>
  );
}
