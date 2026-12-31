import { useCallback, useEffect, useState } from "react";
import { Check, Loader2, RefreshCw, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import type { AttendanceRow, LeaveRow, ProfileRow } from "@/lib/types";
import { dateKey, minutesBetween, shortDate, weekdayOf } from "@/lib/format";
import AppShell from "@/components/AppShell";
import AttendanceTable from "@/components/AttendanceTable";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Admin() {
  const { user, isAdmin } = useAuth();
  const [date, setDate] = useState(dateKey());
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [leaves, setLeaves] = useState<LeaveRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [attendance, staff, leaveRows] = await Promise.all([
        db.list("attendance", { where: { date } }) as Promise<AttendanceRow[]>,
        db.list("profiles", {}) as Promise<ProfileRow[]>,
        db.list("leaves", {}) as Promise<LeaveRow[]>,
      ]);
      setRows(attendance);
      setProfiles(staff);
      setLeaves(leaveRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat rekap kehadiran.");
    } finally {
      setLoading(false);
    }
  }, [isAdmin, date]);

  useEffect(() => {
    document.title = "Rekap karyawan — Hadir";
    void load();
  }, [load]);

  const decide = async (id: string, status: "disetujui" | "ditolak") => {
    setBusyId(id);
    try {
      await db.update("leaves", id, { status });
      setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
      toast.success(status === "disetujui" ? "Pengajuan disetujui." : "Pengajuan ditolak.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal memperbarui pengajuan.");
    } finally {
      setBusyId(null);
    }
  };

  if (!isAdmin) {
    return (
      <AppShell title="Rekap karyawan" description="Halaman ini khusus untuk admin kehadiran.">
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <div>
              <h2 className="font-heading text-base font-semibold sm:text-lg">Akses admin diperlukan</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Akun Anda tercatat sebagai karyawan. Untuk membuka rekap tim, minta pemilik website
                menandai akun <strong className="break-all">{user?.email || "Anda"}</strong> sebagai admin
                di tab Data.
              </p>
              <p className="mt-3 text-sm text-muted-foreground">
                Sementara itu, semua absensi dan pengajuan pribadi Anda tersedia di dasbor, riwayat,
                dan menu izin.
              </p>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  const pending = leaves.filter((l) => l.status === "pending");
  const late = rows.filter((r) => r.status === "terlambat").length;
  const totalMinutes = rows.reduce((sum, r) => sum + minutesBetween(r.check_in, r.check_out), 0);
  const absent = Math.max(profiles.length - rows.length, 0);
  const sortedProfiles = [...profiles].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  const reviewList = [...pending, ...leaves.filter((l) => l.status !== "pending")].slice(0, 20);

  return (
    <AppShell
      title="Rekap karyawan"
      description="Pantau kehadiran harian, setujui pengajuan izin, dan lihat daftar karyawan."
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
          <Label htmlFor="date">Tanggal rekap</Label>
          <input
            id="date"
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
        {[
          { label: "Sudah absen", value: `${rows.length}`, note: `dari ${profiles.length} karyawan` },
          { label: "Terlambat", value: `${late}`, note: "lewat pukul 08.15" },
          { label: "Belum absen", value: `${absent}`, note: "belum tercatat hari ini" },
          { label: "Total jam kerja", value: `${Math.floor(totalMinutes / 60)} jam`, note: "akumulasi hari ini" },
        ].map((item) => (
          <div key={item.label} className="rounded-lg border border-border bg-card p-3.5 sm:p-4">
            <dt className="text-xs font-medium text-muted-foreground">{item.label}</dt>
            <dd className="num mt-1.5 font-heading text-xl font-bold leading-none sm:text-2xl">{item.value}</dd>
            <dd className="mt-1.5 text-[11px] leading-snug text-muted-foreground sm:text-xs">{item.note}</dd>
          </div>
        ))}
      </dl>

      <Tabs defaultValue="kehadiran">
        <TabsList className="mb-3 grid h-auto w-full grid-cols-3 gap-1 p-1 sm:inline-flex sm:w-auto">
          <TabsTrigger value="kehadiran" className="min-h-10 px-2 text-[13px] sm:px-4 sm:text-sm">
            Kehadiran
          </TabsTrigger>
          <TabsTrigger value="izin" className="min-h-10 px-2 text-[13px] sm:px-4 sm:text-sm">
            Persetujuan{pending.length > 0 ? ` (${pending.length})` : ""}
          </TabsTrigger>
          <TabsTrigger value="karyawan" className="min-h-10 px-2 text-[13px] sm:px-4 sm:text-sm">
            Karyawan
          </TabsTrigger>
        </TabsList>

        <TabsContent value="kehadiran">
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
        </TabsContent>

        <TabsContent value="izin">
          {reviewList.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-muted/40 px-4 py-10 text-center">
              <p className="text-sm font-medium">Tidak ada pengajuan</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Pengajuan izin dan cuti karyawan akan muncul di sini.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {reviewList.map((row) => (
                <li key={row.id} className="rounded-lg border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium sm:text-base">
                        {row.employee_name || row.employee_email || "Karyawan"}
                        <span className="ml-2 text-xs font-normal text-muted-foreground sm:text-sm">
                          {row.kind || "Izin"}
                        </span>
                      </p>
                      <p className="num mt-0.5 text-sm text-muted-foreground">
                        {row.start_date ? shortDate(row.start_date) : "—"}
                        {row.end_date && row.end_date !== row.start_date
                          ? ` – ${shortDate(row.end_date)}`
                          : ""}
                      </p>
                    </div>
                    <StatusBadge status={row.status} />
                  </div>

                  {row.reason ? <p className="mt-2 text-sm text-muted-foreground">{row.reason}</p> : null}

                  {row.status === "pending" ? (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        size="sm"
                        className="min-h-11"
                        disabled={busyId === row.id}
                        onClick={() => void decide(row.id, "disetujui")}
                      >
                        <Check className="size-4" aria-hidden="true" /> Setujui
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
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="karyawan">
          {sortedProfiles.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-muted/40 px-4 py-10 text-center">
              <p className="text-sm font-medium">Belum ada karyawan terdaftar</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Karyawan muncul setelah mereka mendaftar dan melengkapi profil.
              </p>
            </div>
          ) : (
            <>
              {/* Phone mode: cards. */}
              <ul className="space-y-2.5 md:hidden">
                {sortedProfiles.map((p) => (
                  <li key={p.id} className="rounded-lg border border-border bg-card p-3.5">
                    <div className="flex items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary font-heading text-sm font-semibold text-secondary-foreground">
                        {(p.name || p.email || "?").charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{p.name || "—"}</p>
                        <p className="truncate text-xs text-muted-foreground">{p.email || "—"}</p>
                      </div>
                    </div>
                    <dl className="mt-3 grid grid-cols-3 gap-2 rounded-md bg-muted/70 px-3 py-2">
                      <div>
                        <dt className="text-[11px] font-medium text-muted-foreground">Jabatan</dt>
                        <dd className="truncate text-xs font-medium">{p.position || "—"}</dd>
                      </div>
                      <div>
                        <dt className="text-[11px] font-medium text-muted-foreground">Unit</dt>
                        <dd className="truncate text-xs font-medium">{p.department || "—"}</dd>
                      </div>
                      <div>
                        <dt className="text-[11px] font-medium text-muted-foreground">NIK</dt>
                        <dd className="num truncate text-xs font-medium">{p.employee_code || "—"}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>

              {/* Tablet and desktop: table. */}
              <div className="hidden overflow-hidden rounded-lg border border-border md:block">
                <div className="overflow-x-auto">
                  <table className="w-full max-w-[560px] text-sm">
                    <thead>
                      <tr className="bg-muted text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        <th scope="col" className="px-3 py-2.5">Nama</th>
                        <th scope="col" className="px-3 py-2.5">Email</th>
                        <th scope="col" className="px-3 py-2.5">Jabatan</th>
                        <th scope="col" className="px-3 py-2.5">Unit</th>
                        <th scope="col" className="px-3 py-2.5">NIK</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedProfiles.map((p) => (
                        <tr key={p.id} className="border-t border-border bg-card">
                          <td className="px-3 py-3 font-medium">{p.name || "—"}</td>
                          <td className="px-3 py-3 text-muted-foreground">{p.email || "—"}</td>
                          <td className="px-3 py-3">{p.position || "—"}</td>
                          <td className="px-3 py-3">{p.department || "—"}</td>
                          <td className="num px-3 py-3">{p.employee_code || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}
