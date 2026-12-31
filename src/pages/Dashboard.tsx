import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Clock, TriangleAlert, UserRound } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ensureProfile } from "@/lib/profile";
import type { AttendanceRow, LeaveRow, ProfileRow } from "@/lib/types";
import { formatDuration, minutesBetween, dateKey, monthKey, monthLabel } from "@/lib/format";
import AppShell from "@/components/AppShell";
import ClockCard from "@/components/ClockCard";
import AttendanceTable from "@/components/AttendanceTable";
import StatusBadge from "@/components/StatusBadge";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 19) return "Selamat sore";
  return "Selamat malam";
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-3.5 sm:p-4">
      <p className="text-[11px] font-medium leading-tight text-muted-foreground sm:text-xs">{label}</p>
      <p className="num mt-1.5 font-heading text-xl font-bold leading-none sm:text-2xl">{value}</p>
      {note ? <p className="mt-1.5 hidden text-[11px] leading-snug text-muted-foreground sm:block sm:text-xs">{note}</p> : null}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [leaves, setLeaves] = useState<LeaveRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const month = monthKey();

  const load = useCallback(async () => {
    if (!user) return;
    setError(null);
    try {
      const [p, attendance, leaveRows] = await Promise.all([
        ensureProfile(user),
        db.list("attendance", { where: { month }, mine: true }) as Promise<AttendanceRow[]>,
        db.list("leaves", { mine: true }) as Promise<LeaveRow[]>,
      ]);
      setProfile(p);
      setRows(attendance);
      setLeaves(leaveRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data absensi.");
    } finally {
      setLoading(false);
    }
  }, [user, month]);

  useEffect(() => {
    document.title = "Dasbor — Hadir";
    void load();
  }, [load, tick]);

  const onSaved = useCallback(() => setTick((n) => n + 1), []);

  const sorted = [...rows].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const todayRow = rows.find((r) => r.date === dateKey());
  const days = rows.length;
  const late = rows.filter((r) => r.status === "terlambat").length;
  const totalMinutes = rows.reduce((sum, r) => sum + minutesBetween(r.check_in, r.check_out), 0);
  const approvedLeave = leaves.filter(
    (l) => l.status === "disetujui" && (l.start_date || "").startsWith(month),
  ).length;
  const pendingLeave = leaves.filter((l) => l.status === "pending").length;
  const firstName = (profile?.name || user?.name || user?.email || "").split(" ")[0];

  return (
    <AppShell
      title={`${greeting()}, ${firstName}`}
      description={`Ringkasan kehadiran Anda untuk ${monthLabel(month)}. Jangan lupa absen masuk sebelum 08.15.`}
      actions={
        <Link
          to="/riwayat"
          className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-card px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          Riwayat lengkap <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      }
    >
      {error ? (
        <p role="alert" className="mb-4 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <ClockCard profile={profile} onSaved={onSaved} />

      <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:gap-4 lg:grid-cols-4">
        <Stat label="Hari tercatat" value={loading ? "—" : String(days)} note={`Bulan ${monthLabel(month)}`} />
        <Stat label="Terlambat" value={loading ? "—" : String(late)} note="Absen lewat 08.15" />
        <Stat label="Total jam kerja" value={loading ? "—" : formatDuration(totalMinutes)} note="Akumulasi bulan ini" />
        <Stat label="Izin disetujui" value={loading ? "—" : String(approvedLeave)} note="Bulan berjalan" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <section className="lg:col-span-2" aria-labelledby="recent-heading">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="recent-heading" className="text-base font-semibold">Absensi terakhir</h2>
            <Link to="/riwayat" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
              Lihat semua
            </Link>
          </div>
          {loading ? (
            <div className="rounded-lg border border-border bg-card px-4 py-10 text-center text-sm text-muted-foreground">
              Memuat catatan…
            </div>
          ) : (
            <AttendanceTable rows={sorted.slice(0, 5)} emptyText="Tekan tombol absen masuk untuk memulai hari pertama Anda." />
          )}
        </section>

        <aside className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-4">
            <h2 className="text-base font-semibold">Status izin & cuti</h2>
            {pendingLeave > 0 ? (
              <p className="mt-3 flex items-start gap-2 text-sm text-warning">
                <Clock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {pendingLeave} pengajuan menunggu persetujuan admin.
              </p>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                Tidak ada pengajuan yang menunggu. Ajukan izin lewat menu Izin & cuti.
              </p>
            )}
            <Link
              to="/izin"
              className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <CalendarDays className="size-4" aria-hidden="true" /> Ajukan izin
            </Link>
          </div>

          <div className="rounded-lg border border-border bg-card p-4">
            <h2 className="text-base font-semibold">Profil kerja</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">Jabatan</dt>
                <dd className="text-right font-medium">{profile?.position || "Belum diisi"}</dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">Unit</dt>
                <dd className="text-right font-medium">{profile?.department || "Belum diisi"}</dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">NIK</dt>
                <dd className="num text-right font-medium">{profile?.employee_code || "Belum diisi"}</dd>
              </div>
            </dl>
            <Link
              to="/akun"
              className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <UserRound className="size-4" aria-hidden="true" /> Lengkapi profil
            </Link>
          </div>

          {late > 0 ? (
            <p className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2.5 text-sm text-warning">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              Ada {late} catatan terlambat bulan ini. Konfirmasi ke admin bila ada kendala.
            </p>
          ) : null}

          <div className="rounded-lg border border-border bg-card p-4">
            <h2 className="text-base font-semibold">Status hari ini</h2>
            <div className="mt-3 flex items-center gap-2">
              <StatusBadge
                status={todayRow?.status}
                label={todayRow ? undefined : "Belum absen"}
              />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {todayRow?.check_in
                ? `Masuk ${todayRow.check_in}${todayRow.check_out ? ` · Pulang ${todayRow.check_out}` : " · belum absen pulang"}`
                : "Tekan lingkaran besar di atas untuk absen masuk."}
            </p>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
