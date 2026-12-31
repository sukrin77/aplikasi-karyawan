import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Loader2, LogOut, Save, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { db } from "@/lib/db";
import { useAuth } from "@/lib/auth";
import { ensureProfile } from "@/lib/profile";
import type { ProfileRow } from "@/lib/types";
import AppShell from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Account() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [department, setDepartment] = useState("");
  const [employeeCode, setEmployeeCode] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwErrors, setPwErrors] = useState<Record<string, string>>({});
  const [savingPassword, setSavingPassword] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const p = await ensureProfile(user);
      setProfile(p);
      setName(p.name || "");
      setPosition(p.position || "");
      setDepartment(p.department || "");
      setEmployeeCode(p.employee_code || "");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal memuat profil.");
    }
  }, [user]);

  useEffect(() => {
    document.title = "Akun saya — Hadir";
    void load();
  }, [load]);

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) return;
    if (name.trim().length < 2) {
      toast.error("Nama minimal 2 karakter.");
      return;
    }
    setSavingProfile(true);
    try {
      await db.update("profiles", profile.id, {
        name: name.trim(),
        position: position.trim(),
        department: department.trim(),
        employee_code: employeeCode.trim(),
      });
      toast.success("Profil diperbarui.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal menyimpan profil.");
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!oldPassword) next.old = "Kata sandi lama wajib diisi.";
    if (newPassword.length < 8) next.next = "Kata sandi baru minimal 8 karakter.";
    if (newPassword !== confirmPassword) next.confirm = "Ulangi kata sandi tidak sama.";
    setPwErrors(next);
    if (Object.keys(next).length > 0) return;

    setSavingPassword(true);
    try {
      await db.auth.changePassword(oldPassword, newPassword);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Kata sandi berhasil diganti.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Gagal mengganti kata sandi.";
      setPwErrors({ old: message });
      toast.error(message);
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/masuk", { replace: true });
  };

  return (
    <AppShell
      title="Akun saya"
      description="Lengkapi data karyawan agar rekap absensi mencantumkan jabatan dan unit yang benar."
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-card p-5" aria-labelledby="profile-heading">
          <h2 id="profile-heading" className="text-base font-semibold">Data karyawan</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Email akun: <span className="font-medium text-foreground">{user?.email}</span>
            {isAdmin ? " · admin kehadiran" : ""}
          </p>

          <form onSubmit={saveProfile} className="mt-4 space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="name">Nama lengkap</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="min-h-11" autoComplete="name" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="position">Jabatan</Label>
                <Input
                  id="position"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="Staf keuangan"
                  className="min-h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Unit / departemen</Label>
                <Input
                  id="department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Keuangan"
                  className="min-h-11"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="code">NIK karyawan</Label>
              <Input
                id="code"
                value={employeeCode}
                onChange={(e) => setEmployeeCode(e.target.value)}
                placeholder="HR-0042"
                className="min-h-11"
              />
            </div>
            <Button type="submit" size="lg" className="min-h-11" disabled={savingProfile || !profile}>
              {savingProfile ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
              {savingProfile ? "Menyimpan…" : "Simpan profil"}
            </Button>
          </form>
        </section>

        <div className="space-y-5">
          <section className="rounded-xl border border-border bg-card p-5" aria-labelledby="password-heading">
            <h2 id="password-heading" className="text-base font-semibold">Ganti kata sandi</h2>
            <p className="mt-1 text-sm text-muted-foreground">Gunakan minimal 8 karakter yang tidak dipakai di tempat lain.</p>

            <form onSubmit={changePassword} className="mt-4 space-y-4" noValidate>
              <div className="space-y-2">
                <Label htmlFor="old">Kata sandi sekarang</Label>
                <Input
                  id="old"
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="min-h-11"
                  autoComplete="current-password"
                  aria-invalid={Boolean(pwErrors.old)}
                />
                {pwErrors.old ? <p className="text-sm text-danger">{pwErrors.old}</p> : null}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="new">Kata sandi baru</Label>
                  <Input
                    id="new"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="min-h-11"
                    autoComplete="new-password"
                    aria-invalid={Boolean(pwErrors.next)}
                  />
                  {pwErrors.next ? <p className="text-sm text-danger">{pwErrors.next}</p> : null}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm">Ulangi kata sandi baru</Label>
                  <Input
                    id="confirm"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="min-h-11"
                    autoComplete="new-password"
                    aria-invalid={Boolean(pwErrors.confirm)}
                  />
                  {pwErrors.confirm ? <p className="text-sm text-danger">{pwErrors.confirm}</p> : null}
                </div>
              </div>
              <Button type="submit" variant="outline" size="lg" className="min-h-11" disabled={savingPassword}>
                {savingPassword ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                {savingPassword ? "Menyimpan…" : "Ganti kata sandi"}
              </Button>
            </form>
          </section>

          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-base font-semibold">Sesi perangkat ini</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Keluar akan mengakhiri sesi di browser ini. Absensi yang sudah tercatat tetap tersimpan.
            </p>
            <Button type="button" variant="outline" size="lg" className="mt-4 min-h-11" onClick={() => void handleLogout()}>
              <LogOut className="size-4" aria-hidden="true" /> Keluar dari akun
            </Button>
          </section>

          {isAdmin ? (
            <section className="rounded-xl border border-primary/30 bg-primary/5 p-5" aria-labelledby="admin-portal-heading">
              <h2 id="admin-portal-heading" className="flex items-center gap-2 text-base font-semibold text-primary">
                <ShieldCheck className="size-4" aria-hidden="true" /> Portal admin
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Akun Anda juga admin kehadiran. Rekap tim, persetujuan izin, dan daftar karyawan ada di
                portal terpisah agar tampilan karyawan tetap sederhana.
              </p>
              <Button asChild variant="outline" size="lg" className="mt-4 min-h-11 w-full">
                <Link to="/admin">Buka portal admin</Link>
              </Button>
            </section>
          ) : (
            <section className="rounded-xl border border-border bg-card p-5">
              <h2 className="text-base font-semibold">Butuh rekap tim?</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Rekap seluruh karyawan dan persetujuan izin dikelola admin kehadiran lewat portal admin
                terpisah. Hubungi admin bila data kehadiran Anda perlu dikoreksi.
              </p>
            </section>
          )}
        </div>
      </div>
    </AppShell>
  );
}
