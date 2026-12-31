import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Building2, Check, House, Loader2, LogIn, LogOut, RefreshCw } from "lucide-react";
import { db } from "@/lib/db";
import type { AttendanceRow, ProfileRow, WorkMode } from "@/lib/types";
import { LATE_AFTER, WORK_END, WORK_START, clockText, dateKey, todayLabel, timeKey } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/StatusBadge";

export default function ClockCard({
  profile,
  onSaved,
}: {
  profile: ProfileRow | null;
  onSaved: () => void;
}) {
  const [now, setNow] = useState(new Date());
  const [record, setRecord] = useState<AttendanceRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<WorkMode>("kantor");
  const today = dateKey(now);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = (await db.list("attendance", {
        where: { date: dateKey() },
        mine: true,
        limit: 1,
      })) as AttendanceRow[];
      setRecord(rows[0] ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat absensi hari ini.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const clockIn = async () => {
    setBusy(true);
    setError(null);
    const time = timeKey(new Date());
    try {
      const created = (await db.add("attendance", {
        date: dateKey(),
        month: dateKey().slice(0, 7),
        check_in: time,
        check_out: null,
        status: time > LATE_AFTER ? "terlambat" : "hadir",
        work_mode: mode,
        employee_name: profile?.name || "",
        employee_email: profile?.email || "",
        position: profile?.position || "",
        department: profile?.department || "",
      })) as AttendanceRow;
      setRecord(created);
      toast.success(`Absen masuk tercatat pukul ${time}`);
      onSaved();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Absen masuk gagal.";
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const clockOut = async () => {
    if (!record) return;
    setBusy(true);
    setError(null);
    const time = timeKey(new Date());
    try {
      const updated = (await db.update("attendance", record.id, { check_out: time })) as AttendanceRow;
      setRecord({ ...record, ...updated, check_out: time });
      toast.success(`Absen pulang tercatat pukul ${time}`);
      onSaved();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Absen pulang gagal.";
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const done = Boolean(record?.check_in && record?.check_out);
  const status = record ? (record.status ?? "hadir") : undefined;

  return (
    <section className="rounded-xl border border-border bg-card p-4 sm:p-7" aria-label="Absensi hari ini">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-7">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Waktu sekarang
          </p>
          <p className="num mt-1.5 font-heading text-4xl font-bold leading-none sm:mt-2 sm:text-6xl">
            {clockText(now)}
          </p>
          <p className="mt-2 text-sm text-muted-foreground sm:mt-3">{todayLabel(now)}</p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <StatusBadge status={record ? status : undefined} label={record ? undefined : "Belum absen"} />
            <span className="num rounded-md border border-border bg-muted px-2.5 py-1 text-xs text-muted-foreground">
              Masuk {record?.check_in || "—"}
            </span>
            <span className="num rounded-md border border-border bg-muted px-2.5 py-1 text-xs text-muted-foreground">
              Pulang {record?.check_out || "—"}
            </span>
            {record?.work_mode ? (
              <span className="rounded-md border border-border bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                {record.work_mode === "wfh" ? "WFH" : "Kantor"}
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 sm:gap-4">
          {!record && !loading ? (
            <div className="flex w-full items-center gap-1 rounded-lg border border-border bg-muted p-1 sm:w-auto" role="group" aria-label="Lokasi kerja">
              <button
                type="button"
                onClick={() => setMode("kantor")}
                aria-pressed={mode === "kantor"}
                className={cn(
                  "flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium transition-colors sm:flex-none",
                  mode === "kantor" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
                )}
              >
                <Building2 className="size-4" aria-hidden="true" /> Kantor
              </button>
              <button
                type="button"
                onClick={() => setMode("wfh")}
                aria-pressed={mode === "wfh"}
                className={cn(
                  "flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium transition-colors sm:flex-none",
                  mode === "wfh" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
                )}
              >
                <House className="size-4" aria-hidden="true" /> WFH
              </button>
            </div>
          ) : null}

          {loading ? (
            <div className="flex size-36 flex-col items-center justify-center rounded-full border border-border bg-muted sm:size-40">
              <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden="true" />
              <span className="sr-only">Memuat absensi</span>
            </div>
          ) : done ? (
            <div className="flex size-36 flex-col items-center justify-center gap-1 rounded-full bg-primary/10 text-center text-primary sm:size-40">
              <Check className="size-8" aria-hidden="true" />
              <span className="px-4 text-sm font-semibold leading-tight">Absensi selesai</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={record ? clockOut : clockIn}
              disabled={busy}
              className={cn(
                "flex size-36 select-none flex-col items-center justify-center gap-1.5 rounded-full text-center text-sm font-semibold transition-all sm:size-40 sm:gap-2 sm:text-base",
                "outline-none focus-visible:ring-4 focus-visible:ring-ring/40 disabled:opacity-60",
                record
                  ? "border-2 border-primary bg-card text-primary ring-8 ring-primary/10 hover:bg-secondary active:scale-[0.98]"
                  : "bg-primary text-primary-foreground ring-8 ring-primary/10 hover:bg-primary/90 active:scale-[0.98]",
              )}
            >
              {busy ? (
                <Loader2 className="size-7 animate-spin" aria-hidden="true" />
              ) : record ? (
                <LogOut className="size-7" aria-hidden="true" />
              ) : (
                <LogIn className="size-7" aria-hidden="true" />
              )}
              <span>{record ? "Absen pulang" : "Absen masuk"}</span>
              <span className="text-xs font-normal opacity-80">{record ? "Akhiri shift" : "Mulai shift"}</span>
            </button>
          )}
        </div>
      </div>

      {error ? (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
          <span className="flex-1">{error}</span>
          <Button type="button" variant="outline" size="sm" onClick={() => void load()}>
            <RefreshCw className="size-4" aria-hidden="true" /> Coba lagi
          </Button>
        </div>
      ) : null}

      <p className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">
        Jam kerja {WORK_START}–{WORK_END}. Absen setelah {LATE_AFTER} tercatat sebagai terlambat.
      </p>
    </section>
  );
}
