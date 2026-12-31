import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ensureProfile } from "@/lib/profile";
import type { LeaveRow, ProfileRow } from "@/lib/types";
import { dateKey, shortDate } from "@/lib/format";
import AppShell from "@/components/AppShell";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const kinds = ["Izin", "Cuti", "Sakit"];

export default function Leave() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [rows, setRows] = useState<LeaveRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [kind, setKind] = useState("Izin");
  const [start, setStart] = useState(dateKey());
  const [end, setEnd] = useState(dateKey());
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [p, leaveRows] = await Promise.all([
        ensureProfile(user),
        db.list("leaves", { mine: true }) as Promise<LeaveRow[]>,
      ]);
      setProfile(p);
      setRows(leaveRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat pengajuan izin.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    document.title = "Izin & cuti — Hadir";
    void load();
  }, [load]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!start) next.start = "Tanggal mulai wajib diisi.";
    if (!end) next.end = "Tanggal selesai wajib diisi.";
    if (start && end && end < start) next.end = "Tanggal selesai tidak boleh sebelum tanggal mulai.";
    if (reason.trim().length < 10) next.reason = "Tuliskan alasan minimal 10 karakter agar admin paham.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    setError(null);
    try {
      const created = (await db.add("leaves", {
        kind,
        start_date: start,
        end_date: end,
        reason: reason.trim(),
        status: "pending",
        employee_name: profile?.name || user?.name || "",
        employee_email: profile?.email || user?.email || "",
      })) as LeaveRow;
      setRows((prev) => [created, ...prev]);
      setReason("");
      toast.success("Pengajuan terkirim. Admin akan meninjau izin Anda.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Pengajuan gagal dikirim.";
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const sorted = [...rows].sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));

  return (
    <AppShell
      title="Izin & cuti"
      description="Ajukan izin, cuti, atau sakit. Pengajuan diteruskan ke admin dan statusnya muncul di bawah."
    >
      <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
        <section className="rounded-xl border border-border bg-card p-5" aria-labelledby="form-heading">
          <h2 id="form-heading" className="text-base font-semibold">Pengajuan baru</h2>
          <form onSubmit={submit} className="mt-4 space-y-4" noValidate>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Jenis pengajuan</legend>
              <div className="flex flex-wrap gap-2">
                {kinds.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setKind(item)}
                    aria-pressed={kind === item}
                    className={`min-h-11 rounded-md border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
                      kind === item
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="start">Tanggal mulai</Label>
                <Input
                  id="start"
                  type="date"
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                  className="min-h-11"
                  aria-invalid={Boolean(errors.start)}
                  aria-describedby={errors.start ? "start-error" : undefined}
                />
                {errors.start ? <p id="start-error" className="text-sm text-danger">{errors.start}</p> : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="end">Tanggal selesai</Label>
                <Input
                  id="end"
                  type="date"
                  value={end}
                  onChange={(e) => setEnd(e.target.value)}
                  className="min-h-11"
                  aria-invalid={Boolean(errors.end)}
                  aria-describedby={errors.end ? "end-error" : undefined}
                />
                {errors.end ? <p id="end-error" className="text-sm text-danger">{errors.end}</p> : null}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">Alasan</Label>
              <Textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={4}
                placeholder="Contoh: kontrol dokter gigi di RS Bunda, surat keterangan menyusul."
                aria-invalid={Boolean(errors.reason)}
                aria-describedby={errors.reason ? "reason-error" : undefined}
              />
              {errors.reason ? <p id="reason-error" className="text-sm text-danger">{errors.reason}</p> : null}
            </div>

            {error ? (
              <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
                {error}
              </p>
            ) : null}

            <Button type="submit" size="lg" className="min-h-11 w-full" disabled={busy}>
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
              {busy ? "Mengirim…" : "Kirim pengajuan"}
            </Button>
          </form>
        </section>

        <section aria-labelledby="list-heading">
          <h2 id="list-heading" className="mb-3 text-base font-semibold">Pengajuan saya</h2>
          {loading ? (
            <div className="rounded-lg border border-border bg-card px-4 py-10 text-center text-sm text-muted-foreground">
              Memuat pengajuan…
            </div>
          ) : sorted.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-muted/40 px-4 py-10 text-center">
              <p className="text-sm font-medium">Belum ada pengajuan</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Izin yang Anda kirim akan tampil di sini beserta status persetujuannya.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {sorted.map((row) => (
                <li key={row.id} className="rounded-lg border border-border bg-card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">
                      {row.kind || "Izin"}
                      <span className="num ml-2 text-sm font-normal text-muted-foreground">
                        {row.start_date ? shortDate(row.start_date) : "—"}
                        {row.end_date && row.end_date !== row.start_date ? ` – ${shortDate(row.end_date)}` : ""}
                      </span>
                    </p>
                    <StatusBadge status={row.status} />
                  </div>
                  {row.reason ? (
                    <p className="mt-2 text-sm text-muted-foreground">{row.reason}</p>
                  ) : null}
                  {row.reviewer_note ? (
                    <p className="mt-2 rounded-md border border-border bg-muted px-2.5 py-1.5 text-sm">
                      Catatan admin: {row.reviewer_note}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}
