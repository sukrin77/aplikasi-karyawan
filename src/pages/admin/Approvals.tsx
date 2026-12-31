import { useCallback, useEffect, useState } from "react";
import { Check, Loader2, RefreshCw, X } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/lib/db";
import type { LeaveRow } from "@/lib/types";
import { shortDate } from "@/lib/format";
import AdminShell from "@/components/AdminShell";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Filter = "pending" | "riwayat";

export default function AdminApprovals() {
  const [rows, setRows] = useState<LeaveRow[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState<Filter>("pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const leaveRows = (await db.list("leaves", {})) as LeaveRow[];
      setRows(leaveRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat pengajuan izin.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Persetujuan izin — Portal admin Hadir";
    void load();
  }, [load]);

  const decide = async (id: string, status: "disetujui" | "ditolak") => {
    setBusyId(id);
    try {
      const note = (notes[id] || "").trim();
      await db.update("leaves", id, { status, reviewer_note: note });
      setRows((prev) => prev.map((l) => (l.id === id ? { ...l, status, reviewer_note: note } : l)));
      toast.success(status === "disetujui" ? "Pengajuan disetujui." : "Pengajuan ditolak.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal memperbarui pengajuan.");
    } finally {
      setBusyId(null);
    }
  };

  const pending = rows.filter((r) => r.status === "pending");
  const history = rows.filter((r) => r.status !== "pending");
  const shown = filter === "pending" ? pending : history;

  return (
    <AdminShell
      title="Persetujuan izin"
      description="Tinjau pengajuan izin, cuti, dan sakit dari karyawan. Catatan Anda tampil di portal karyawan."
      actions={
        <Button type="button" variant="outline" size="lg" className="min-h-11" onClick={() => void load()}>
          <RefreshCw className="size-4" aria-hidden="true" /> Muat ulang
        </Button>
      }
    >
      {error ? (
        <p role="alert" className="mb-4 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <div className="mb-4 flex gap-1 rounded-lg border border-border bg-muted p-1" role="tablist" aria-label="Saring pengajuan">
        <button
          type="button"
          role="tab"
          aria-selected={filter === "pending"}
          onClick={() => setFilter("pending")}
          className={`min-h-11 flex-1 rounded-md text-sm font-medium transition-colors ${
            filter === "pending" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
          }`}
        >
          Menunggu{pending.length > 0 ? ` (${pending.length})` : ""}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === "riwayat"}
          onClick={() => setFilter("riwayat")}
          className={`min-h-11 flex-1 rounded-md text-sm font-medium transition-colors ${
            filter === "riwayat" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
          }`}
        >
          Riwayat
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-16 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Memuat pengajuan…
        </div>
      ) : shown.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/40 px-4 py-10 text-center">
          <p className="text-sm font-medium">
            {filter === "pending" ? "Tidak ada pengajuan menunggu" : "Belum ada riwayat persetujuan"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {filter === "pending"
              ? "Pengajuan baru dari karyawan akan muncul di sini."
              : "Pengajuan yang sudah Anda setujui atau tolak tercatat di sini."}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((row) => (
            <li key={row.id} className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold sm:text-base">
                    {row.employee_name || row.employee_email || "Karyawan"}
                  </p>
                  <p className="text-xs text-muted-foreground sm:text-sm">
                    {row.kind || "Izin"} ·{" "}
                    <span className="num">
                      {row.start_date ? shortDate(row.start_date) : "—"}
                      {row.end_date && row.end_date !== row.start_date
                        ? ` – ${shortDate(row.end_date)}`
                        : ""}
                    </span>
                  </p>
                </div>
                <StatusBadge status={row.status} />
              </div>

              {row.reason ? (
                <p className="mt-2 rounded-md bg-muted/70 px-3 py-2 text-sm text-muted-foreground">
                  {row.reason}
                </p>
              ) : null}

              {row.status === "pending" ? (
                <>
                  <div className="mt-3 space-y-2">
                    <Label htmlFor={`note-${row.id}`} className="text-xs text-muted-foreground">
                      Catatan untuk karyawan (opsional)
                    </Label>
                    <Input
                      id={`note-${row.id}`}
                      value={notes[row.id] || ""}
                      onChange={(e) => setNotes((prev) => ({ ...prev, [row.id]: e.target.value }))}
                      placeholder="Contoh: disetujui, surat dokter menyusul"
                      className="min-h-11"
                    />
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      size="sm"
                      className="min-h-11"
                      disabled={busyId === row.id}
                      onClick={() => void decide(row.id, "disetujui")}
                    >
                      {busyId === row.id ? (
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Check className="size-4" aria-hidden="true" />
                      )}
                      Setujui
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="min-h-11"
                      disabled={busyId === row.id}
                      onClick={() => void decide(row.id, "ditolak")}
                    >
                      <X className="size-4" aria-hidden="true" /> Tolak
                    </Button>
                  </div>
                </>
              ) : row.reviewer_note ? (
                <p className="mt-2 text-sm">
                  <span className="text-muted-foreground">Catatan admin: </span>
                  {row.reviewer_note}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
