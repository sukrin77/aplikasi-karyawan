import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Loader2, ShieldCheck } from "lucide-react";
import { db } from "@/lib/db";
import { useAuth } from "@/lib/auth";
import { ensureProfile } from "@/lib/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type Mode = "masuk" | "daftar";

const points = [
  "Absen masuk dan pulang dengan satu tombol",
  "Rekap kehadiran bulanan yang bisa diunduh sebagai catatan",
  "Ajukan izin atau cuti langsung dari HP",
];

export default function Login() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || "/";

  const [mode, setMode] = useState<Mode>("masuk");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Masuk — Hadir";
  }, []);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden="true" />
      </main>
    );
  }

  if (user) return <Navigate to={from} replace />;

  const validate = () => {
    const next: Record<string, string> = {};
    if (mode === "daftar" && name.trim().length < 2) next.name = "Nama minimal 2 karakter.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Masukkan email yang valid, mis. nama@perusahaan.id.";
    if (mode === "daftar" && password.length < 8) next.password = "Kata sandi minimal 8 karakter.";
    if (mode === "masuk" && password.length < 1) next.password = "Kata sandi wajib diisi.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);
    if (!validate()) return;
    setBusy(true);
    try {
      const account =
        mode === "daftar"
          ? await db.auth.signUp({ email: email.trim(), password, name: name.trim() })
          : await db.auth.login({ email: email.trim(), password });
      await ensureProfile(account);
      toast.success(mode === "daftar" ? "Akun dibuat. Selamat bergabung!" : "Berhasil masuk.");
      navigate(from, { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Terjadi kesalahan. Coba lagi.";
      setServerError(message);
    } finally {
      setBusy(false);
    }
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setErrors({});
    setServerError(null);
  };

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1.05fr_1fr]">
      <section className="hidden flex-col justify-between bg-primary p-6 text-primary-foreground sm:p-10 lg:flex lg:p-14">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary-foreground/15">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="8.5" />
              <path d="M12 7.5V12l3 2" />
            </svg>
          </span>
          <span className="font-heading text-lg font-bold">Hadir.</span>
        </div>

        <div className="mt-10 max-w-md lg:mt-0">
          <p className="font-heading text-3xl font-bold leading-tight sm:text-4xl">
            Kehadiran tim, tercatat rapi setiap hari.
          </p>
          <p className="mt-3 text-sm text-primary-foreground/85 sm:text-base">
            Hadir mencatat jam masuk dan pulang karyawan, menghitung keterlambatan, dan menyiapkan
            rekap bulanan untuk admin.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-primary-foreground/90">
            {points.map((point) => (
              <li key={point} className="flex gap-3">
                <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary-foreground/70" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-10 hidden text-xs text-primary-foreground/70 lg:block">
          Jam kerja 08.00–17.00 · Toleransi keterlambatan 15 menit
        </p>
      </section>

      <section className="safe-bottom flex flex-col items-center justify-center px-4 pb-8 pt-6 sm:px-8 sm:py-10">
        <div className="w-full max-w-sm">
          <h1 className="sr-only">Hadir — masuk atau daftar akun absensi karyawan</h1>
          {/* Phone mode: compact brand header instead of the big panel. */}
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <span className="flex size-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="8.5" />
                <path d="M12 7.5V12l3 2" />
              </svg>
            </span>
            <div>
              <p className="font-heading text-lg font-bold leading-none">
                Hadir<span className="text-primary">.</span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Absensi karyawan · jam kerja 08.00–17.00
              </p>
            </div>
          </div>

          <div className="flex gap-1 rounded-lg border border-border bg-muted p-1" role="tablist" aria-label="Pilih masuk atau daftar">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "masuk"}
              onClick={() => switchMode("masuk")}
              className={`min-h-11 flex-1 rounded-md text-sm font-medium transition-colors ${
                mode === "masuk" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "daftar"}
              onClick={() => switchMode("daftar")}
              className={`min-h-11 flex-1 rounded-md text-sm font-medium transition-colors ${
                mode === "daftar" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              Daftar
            </button>
          </div>

          <p className="mt-7 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Portal karyawan
          </p>
          <h2 className="mt-1 text-2xl font-bold">
            {mode === "masuk" ? "Masuk ke akun Anda" : "Buat akun karyawan"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "masuk"
              ? "Gunakan email kantor yang terdaftar."
              : "Daftar sekali, lalu langsung bisa absen hari ini."}
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            {mode === "daftar" ? (
              <div className="space-y-2">
                <Label htmlFor="name">Nama lengkap</Label>
                <Input
                  id="name"
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rina Puspita"
                  autoComplete="name"
                  className="min-h-11"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "name-error" : undefined}
                />
                {errors.name ? (
                  <p id="name-error" className="text-sm text-danger">{errors.name}</p>
                ) : null}
              </div>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@perusahaan.id"
                autoComplete="email"
                className="min-h-11"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
              {errors.email ? <p id="email-error" className="text-sm text-danger">{errors.email}</p> : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Kata sandi</Label>
              <Input
                id="password"
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "daftar" ? "Minimal 8 karakter" : "Kata sandi Anda"}
                autoComplete={mode === "daftar" ? "new-password" : "current-password"}
                className="min-h-11"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? "password-error" : undefined}
              />
              {errors.password ? (
                <p id="password-error" className="text-sm text-danger">{errors.password}</p>
              ) : null}
            </div>

            {serverError ? (
              <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
                {serverError}
              </p>
            ) : null}

            <Button type="submit" size="lg" className="min-h-11 w-full" disabled={busy}>
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {busy ? "Memproses…" : mode === "masuk" ? "Masuk" : "Daftar & mulai absen"}
            </Button>
          </form>

          <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
            Lupa kata sandi? Hubungi admin kehadiran untuk mendapatkan kata sandi sementara.
          </p>

          <div className="mt-5 border-t border-border pt-2">
            <Link
              to="/admin/masuk"
              className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <ShieldCheck className="size-4" aria-hidden="true" /> Masuk ke portal admin
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
