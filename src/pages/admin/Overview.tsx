import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Loader2, RefreshCw, UserX } from "lucide-react";
import { db } from "@/lib/db";
import type { AttendanceRow, LeaveRow, ProfileRow } from "@/lib/types";
import { dateKey, minutesBetween, shortDate, weekdayOf } from "@/lib/format";
import AdminShell from "@/components/AdminShell";
import AttendanceTable from "@/components/AttendanceTable";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-3.5 sm:p-4">
      <dt className="text-[11px] font-medium leading-tight text-muted-foreground sm:text-xs">{label}</dt>
      <dd className="num mt-1.5 font-heading text-xl font-bold leading-none sm:text-2xl">{value}</dd>
      <dd className="mt-1.5 text-[11px] leading-snug text-muted-foreground sm:text-xs">{note}</dd>
    </div>
  );
}

export default function AdminOverview() {
  const [date, setDate] = useState(dateKey());
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [pending, setPending] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [attendance, staff, leaves] = await Promise.all([
        db.list("attendance", { where: { date } }) as Promise<AttendanceRow[]>,
        db.list("profiles", {}) as Promise<ProfileRow[]>,
        db.list("leaves", {}) as Promise<LeaveRow[]>,
      ]);
      setRows(attendance);
      setProfiles(staff);
      setPending(leaves.filter((l) => l.status === "pending").length);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat rekap kehadiran.");
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    document.title = "Kehadiran hari ini — Portal admin Hadir";
    void load();
  }, [load]);

  const late = rows.filter((r) => r.status === "terlambat").length;
  const totalMinutes = rows.reduce((sum, r) => sum + minutesBetween(r.check_in, r.check_out), 0);
  const present = new Set(rows.map((r) => (r.employee_email || r.employee_name || r.id).toLowerCase()));
  const missing = profiles.filter((p) => !present.has((p.email || p.name || "").toLowerCase()));
  const absent = Math.max(missing.length, Math.max(profiles.length - rows.length, 0));

  return (
    <AdminShell
      title="Kehadiran hari ini"
      description="Pilih tanggal untuk melihat siapa yang sudah absen, siapa yang terlambat, dan siapa yang belum tercatat."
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

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
        <div className="space-y-2">
          <Label htmlFor="admin-date">Tanggal rekap</Label>
          <input
            id="admin-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value || dateKey())}
            className="block min-h-12 w-full rounded-md border border-input bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 sm:min-h-11 sm:w-auto"
          />
        </div>
        <p className="text-sm text-muted-foreground sm:pb-3">
          {weekdayOf(date)}, {shortDate(date)}
        </p>
      </div>

      <dl className="mb-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat label="Sudah absen" value={`${rows.length}`} note={`dari ${profiles.length} karyawan`} />
        <Stat label="Terlambat" value={`${late}`} note="lewat pukul 08.15" />
        <Stat label="Belum absen" value={`${absent}`} note="belum tercatat hari ini" />
        <Stat
          label="Total jam kerja"
          value={`${Math.floor(totalMinutes / 60)} jam`}
          note="akumulasi hari ini"
        />
      </dl>

      {pending > 0 ? (
        <Link
          to="/admin/izin"
          className="mb-4 flex min-h-11 items-center justify-between gap-3 rounded-lg border border-warning/30 bg-warning/10 px-3.5 py-2.5 text-sm font-medium text-warning focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          {pending} pengajuan izin menunggu persetujuan
          <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
        </Link>
      ) : null}

      <section aria-labelledby="attendance-heading" className="mb-4">
        <h2 id="attendance-heading" className="mb-3 text-base font-semibold">
          Catatan absensi
        </h2>
        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-16 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Memuat kehadiran…
          </div>
        ) : (
          <AttendanceTable
            rows={[...rows].sort((a, b) => (a.check_in || "").localeCompare(b.check_in || ""))}
            showEmployee
            emptyText="Belum ada karyawan yang absen pada tanggal ini."
          />
        )}
      </section>

      <section aria-labelledby="missing-heading" className="rounded-lg border border-border bg-card p-4">
        <h2 id="missing-heading" className="flex items-center gap-2 text-base font-semibold">
          <UserX className="size-4 text-muted-foreground" aria-hidden="true" /> Belum absen
        </h2>
        {missing.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Semua karyawan terdaftar sudah memiliki catatan absensi pada tanggal ini.
          </p>
        ) : (
          <ul className="mt-3 flex flex-wrap gap-2">
            {missing.map((p) => (
              <li
                key={p.id}
                className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium"
              >
                {p.name || p.email || "Karyawan"}
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminShell>
  );
}
