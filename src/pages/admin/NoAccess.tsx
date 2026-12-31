import { Link, useNavigate } from "react-router-dom";
import { LogOut, ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export default function AdminNoAccess() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/admin/masuk", { replace: true });
  };

  return (
    <main className="safe-bottom flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10 text-center">
      <span className="flex size-12 items-center justify-center rounded-xl bg-warning/10 text-warning">
        <ShieldAlert className="size-6" aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-xl font-bold sm:text-2xl">Portal admin butuh akun admin</h1>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        Anda masuk sebagai karyawan dengan akun{" "}
        <span className="break-all font-medium text-foreground">{user?.email || "ini"}</span>. Rekap
        tim dan persetujuan izin hanya tersedia untuk admin kehadiran.
      </p>
      <div className="mt-6 flex w-full max-w-xs flex-col gap-2">
        <Button asChild className="min-h-11">
          <Link to="/">Buka portal karyawan</Link>
        </Button>
        <Button type="button" variant="outline" className="min-h-11" onClick={() => void handleLogout()}>
          <LogOut className="size-4" aria-hidden="true" /> Keluar & masuk sebagai admin
        </Button>
      </div>
      <p className="mt-6 max-w-xs text-xs text-muted-foreground">
        Pemilik website dapat menandai akun sebagai admin di tab Data.
      </p>
    </main>
  );
}
