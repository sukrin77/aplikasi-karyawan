import type { ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider, useAuth } from "@/lib/auth";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import Leave from "./pages/Leave";
import Account from "./pages/Account";
import NotFound from "./pages/NotFound";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminOverview from "./pages/admin/Overview";
import AdminApprovals from "./pages/admin/Approvals";
import AdminStaff from "./pages/admin/Staff";
import AdminAccount from "./pages/admin/AdminAccount";
import AdminNoAccess from "./pages/admin/NoAccess";

function FullPageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden="true" />
      <span className="sr-only">Memuat…</span>
    </div>
  );
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageLoader />;
  if (!user) return <Navigate to="/masuk" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageLoader />;
  if (!user) return <Navigate to="/admin/masuk" replace state={{ from: location.pathname }} />;
  if (!isAdmin) return <AdminNoAccess />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Portal karyawan */}
          <Route path="/masuk" element={<Login />} />
          <Route
            path="/"
            element={
              <RequireAuth>
                <Dashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/riwayat"
            element={
              <RequireAuth>
                <History />
              </RequireAuth>
            }
          />
          <Route
            path="/izin"
            element={
              <RequireAuth>
                <Leave />
              </RequireAuth>
            }
          />
          <Route
            path="/akun"
            element={
              <RequireAuth>
                <Account />
              </RequireAuth>
            }
          />

          {/* Portal admin */}
          <Route path="/admin/masuk" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminOverview />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/izin"
            element={
              <RequireAdmin>
                <AdminApprovals />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/karyawan"
            element={
              <RequireAdmin>
                <AdminStaff />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/akun"
            element={
              <RequireAdmin>
                <AdminAccount />
              </RequireAdmin>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster position="top-center" />
      </BrowserRouter>
    </AuthProvider>
  );
}
