import { useCallback, useEffect, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import type { AttendanceRow, LeaveRow } from "@/lib/types";
import { formatDuration, minutesBetween, monthKey, monthLabel } from "@/lib/format";
import { downloadAttendanceCsv } from "@/lib/csv";
import AppShell from "@/components/AppShell";
import AttendanceTable from "@/components/AttendanceTable";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function History() {
  const { user } = useAuth();
  const [month, setMonth] = useState(monthKey());
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [leaves, setLeaves] = useState<LeaveRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [attendance, leaveRows] = await Promise.all([
        db.list("attendance", { where: { month }, mine: true }) as Promise<AttendanceRow[]>,
        db.list("leaves", { mine: true }) as Promise<LeaveRow[]>,
      ]);
      setRows(attendance);
      setLeaves(leaveRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat riwayat absensi.");
    } finally {
      setLoading(false);
    }
  }, [user, month]);

  useEffect(() => {
    document.title = "Riwayat absen — Hadir";
    void load();
  }, [load]);

  const sorted = [...rows].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const late = rows.filter((r) => r.status === "terlambat").length;
  const totalMinutes = rows.reduce((sum, r) => sum + minutesBetween(r.check_in, r.check_out), 0);
  const approvedLeave = leaves.filter(
    (l) => l.status === "disetujui" && (l.start_date || "").startsWith(month),
  ).length;
  const who = (user?.name || user?.email || "karyawan").replace(/[^a-zA-Z0-9]+/g, "-").toLowerCase();

  return (
    <AppShell
      title="Riwayat absen"
      description="Semua catatan masuk dan pulang Anda per bulan, siap diunduh sebagai CSV untuk laporan."
      actions={
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="min-h-11"
          disabled={rows.length === 0}
          onClick={() => {
            downloadAttendanceCsv(rows, month, who);
            toast.success("Rekap CSV diunduh.");
          }}
        >
          <Download className="size-4" aria-hidden="true" /> Unduh CSV
        </Button>
      }
    >
      <div className="mb-5 flex flex-wrap items-end gap-4">
        <div className="space-y-2">
          <Label htmlFor="month">Pilih bulan</Label>
          <input
            id="month"
            type="month"
            value={month}
            max={monthKey()}
            onChange={(e) => setMonth(e.target.value || monthKey())}
            className="block min-h-12 w-full rounded-md border border-input bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 sm:min-h-11 sm:w-auto"
          />
        </div>
        <p className="text-sm text-muted-foreground sm:pb-3">
          Menampilkan {monthLabel(month)}
        </p>
      </div>

      {error ? (
        <p role="alert" className="mb-4 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <dl className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Hari tercatat", value: String(rows.length) },
          { label: "Terlambat", value: String(late) },
          { label: "Izin disetujui", value: String(approvedLeave) },
          { label: "Total jam kerja", value: formatDuration(totalMinutes) },
        ].map((item) => (
          <div key={item.label} className="rounded-lg border border-border bg-card p-4">
            <dt className="text-xs font-medium text-muted-foreground">{item.label}</dt>
            <dd className="num mt-1.5 font-heading text-2xl font-bold leading-none">{item.value}</dd>
          </div>
        ))}
      </dl>

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-16 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Memuat riwayat…
        </div>
      ) : (
        <AttendanceTable
          rows={sorted}
          emptyText={`Belum ada absensi pada ${monthLabel(month)}. Absen hari ini tercatat otomatis di dasbor.`}
        />
      )}
    </AppShell>
  );
}
