import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeftRight, Loader2, LogOut, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/lib/db";
import { useAuth } from "@/lib/auth";
import AdminShell from "@/components/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminAccount() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = "Akun admin — Portal admin Hadir";
  }, []);

  const changePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!oldPassword) next.old = "Kata sandi lama wajib diisi.";
    if (newPassword.length < 8) next.next = "Kata sandi baru minimal 8 karakter.";
    if (newPassword !== confirmPassword) next.confirm = "Ulangi kata sandi tidak sama.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      await db.auth.changePassword(oldPassword, newPassword);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Kata sandi admin berhasil diganti.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Gagal mengganti kata sandi.";
      setErrors({ old: message });
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/admin/masuk", { replace: true });
  };

  return (
    <AdminShell
      title="Akun admin"
      description="Kelola kata sandi portal admin dan berpindah antara portal admin dengan portal karyawan."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-card p-5" aria-labelledby="admin-identity">
          <span className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
          <h2 id="admin-identity" className="mt-3 text-base font-semibold">
            {user?.name || "Admin kehadiran"}
          </h2>
          <p className="mt-1 break-all text-sm text-muted-foreground">{user?.email}</p>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Peran</dt>
              <dd className="font-medium">Admin kehadiran</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Akses</dt>
              <dd className="text-right font-medium">Rekap tim & persetujuan izin</dd>
            </div>
          </dl>

          <div className="mt-5 space-y-2">
            <Button asChild variant="outline" className="min-h-11 w-full">
              <Link to="/">
                <ArrowLeftRight className="size-4" aria-hidden="true" /> Buka portal karyawan
              </Link>
            </Button>
            <Button type="button" variant="outline" className="min-h-11 w-full" onClick={() => void handleLogout()}>
              <LogOut className="size-4" aria-hidden="true" /> Keluar dari portal admin
            </Button>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-5" aria-labelledby="admin-password">
          <h2 id="admin-password" className="text-base font-semibold">Ganti kata sandi admin</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Kata sandi ini dipakai khusus untuk masuk ke portal admin.
          </p>

          <form onSubmit={changePassword} className="mt-4 space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="admin-old">Kata sandi sekarang</Label>
              <Input
                id="admin-old"
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                autoComplete="current-password"
                className="min-h-11"
                aria-invalid={Boolean(errors.old)}
              />
              {errors.old ? <p className="text-sm text-danger">{errors.old}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-new">Kata sandi baru</Label>
              <Input
                id="admin-new"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                className="min-h-11"
                aria-invalid={Boolean(errors.next)}
              />
              {errors.next ? <p className="text-sm text-danger">{errors.next}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-confirm">Ulangi kata sandi baru</Label>
              <Input
                id="admin-confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                className="min-h-11"
                aria-invalid={Boolean(errors.confirm)}
              />
              {errors.confirm ? <p className="text-sm text-danger">{errors.confirm}</p> : null}
            </div>
            <Button type="submit" size="lg" className="min-h-11 w-full" disabled={busy}>
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {busy ? "Menyimpan…" : "Ganti kata sandi"}
            </Button>
          </form>
        </section>
      </div>
    </AdminShell>
  );
}
