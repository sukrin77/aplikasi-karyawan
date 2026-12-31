import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, LogOut, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/lib/db";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminLogin() {
  const { user, loading, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    document.title = "Portal admin — Hadir";
  }, []);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden="true" />
      </main>
    );
  }

  if (user && isAdmin) return <Navigate to={from} replace />;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);

    const next: Record<string, string> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Masukkan email admin yang valid.";
    if (password.length < 1) next.password = "Kata sandi wajib diisi.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      const account = await db.auth.login({ email: email.trim(), password });
      if (account.role !== "admin") {
        await db.auth.logout();
        setServerError(
          "Akun ini belum ditandai sebagai admin kehadiran. Minta pemilik website menandainya di tab Data, lalu coba lagi.",
        );
        return;
      }
      toast.success("Masuk ke portal admin.");
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Gagal masuk. Coba lagi.");
    } finally {
      setBusy(false);
    }
  };

  const switchAccount = async () => {
    setLeaving(true);
    await logout();
    setLeaving(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="safe-top bg-primary text-primary-foreground">
        <div className="mx-auto flex w-full max-w-md items-center justify-between gap-3 px-4 py-3">
          <Link
            to="/masuk"
            className="inline-flex min-h-11 items-center gap-2 rounded-md px-1 text-sm font-medium text-primary-foreground/90 transition-colors hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/60"
          >
            <ArrowLeft className="size-4" aria-hidden="true" /> Portal karyawan
          </Link>
          <span className="rounded-full border border-primary-foreground/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em]">
            Admin
          </span>
        </div>
      </header>

      <main className="safe-bottom flex flex-1 flex-col items-center px-4 pb-10 pt-8 sm:justify-center sm:py-12">
        <div className="w-full max-w-sm">
          <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ShieldCheck className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-bold">Masuk portal admin</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Portal admin hanya untuk pengelola kehadiran: rekap tim, persetujuan izin, dan daftar
            karyawan.
          </p>

          {user && !isAdmin ? (
            <div className="mt-6 rounded-xl border border-border bg-card p-4">
              <h2 className="text-sm font-semibold">Anda sedang masuk sebagai karyawan</h2>
              <p className="mt-1 break-all text-sm text-muted-foreground">{user.email}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Keluar dulu dari akun karyawan, lalu masuk dengan akun admin kehadiran.
              </p>
              <div className="mt-4 space-y-2">
                <Button
                  type="button"
                  className="min-h-11 w-full"
                  onClick={() => void switchAccount()}
                  disabled={leaving}
                >
                  {leaving ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <LogOut className="size-4" aria-hidden="true" />
                  )}
                  {leaving ? "Keluar…" : "Keluar dari akun karyawan"}
                </Button>
                <Button asChild variant="outline" className="min-h-11 w-full">
                  <Link to="/">Kembali ke portal karyawan</Link>
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
              <div className="space-y-2">
                <Label htmlFor="admin-email">Email admin</Label>
                <Input
                  id="admin-email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@perusahaan.id"
                  autoComplete="email"
                  className="min-h-11"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "admin-email-error" : undefined}
                />
                {errors.email ? (
                  <p id="admin-email-error" className="text-sm text-danger">
                    {errors.email}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="admin-password">Kata sandi</Label>
                <Input
                  id="admin-password"
                  name="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Kata sandi admin"
                  autoComplete="current-password"
                  className="min-h-11"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "admin-password-error" : undefined}
                />
                {errors.password ? (
                  <p id="admin-password-error" className="text-sm text-danger">
                    {errors.password}
                  </p>
                ) : null}
              </div>

              {serverError ? (
                <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
                  {serverError}
                </p>
              ) : null}

              <Button type="submit" size="lg" className="min-h-11 w-full" disabled={busy}>
                {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                {busy ? "Memeriksa akun…" : "Masuk sebagai admin"}
              </Button>
            </form>
          )}

          <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
            Belum punya akses admin? Mintalah pemilik website menandai akun Anda sebagai admin di tab
            Data. Karyawan melakukan absensi lewat portal karyawan.
          </p>
        </div>
      </main>
    </div>
  );
}
