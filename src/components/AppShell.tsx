import { useState, type ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { initials } from "@/lib/format";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

type NavItem = {
  to: string;
  label: string;
  short: string;
  icon: typeof LayoutDashboard;
};

const nav: NavItem[] = [
  { to: "/", label: "Dasbor", short: "Dasbor", icon: LayoutDashboard },
  { to: "/riwayat", label: "Riwayat absen", short: "Riwayat", icon: History },
  { to: "/izin", label: "Izin & cuti", short: "Izin", icon: CalendarDays },
  { to: "/akun", label: "Akun saya", short: "Akun", icon: UserRound },
];

function Brand() {
  return (
    <Link
      to="/"
      className="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      </span>
      <span className="font-heading text-lg font-bold leading-none">
        Hadir
        <span className="text-primary">.</span>
      </span>
    </Link>
  );
}

function NavList({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  return (
    <nav aria-label="Navigasi portal karyawan" className="flex flex-col gap-1">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === "/"}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "flex min-h-12 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              isActive
                ? "bg-secondary text-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )
          }
        >
          <item.icon className="size-5 shrink-0" aria-hidden="true" />
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}

function UserBlock({ compact = false }: { compact?: boolean }) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/masuk", { replace: true });
  };

  return (
    <div className={cn("flex items-center gap-3", compact ? "" : "border-t pt-4")}>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary font-heading text-sm font-semibold text-secondary-foreground">
        {initials(user?.name || user?.email)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{user?.name || user?.email}</span>
        <span className="block truncate text-xs text-muted-foreground">
          {isAdmin ? "Karyawan · akses admin" : "Karyawan"}
        </span>
      </span>
      <button
        type="button"
        onClick={handleLogout}
        className="flex size-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        aria-label="Keluar dari akun karyawan"
      >
        <LogOut className="size-[18px]" aria-hidden="true" />
      </button>
    </div>
  );
}

export default function AppShell({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const { isAdmin, user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Lewati ke konten
      </a>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col justify-between border-r border-border bg-card px-4 py-5 lg:flex">
        <div className="flex flex-col gap-6">
          <Brand />
          <NavList items={nav} />
        </div>
        <div className="space-y-3">
          {isAdmin ? (
            <Link
              to="/admin"
              className="flex min-h-11 items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 text-sm font-medium text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <ShieldCheck className="size-4" aria-hidden="true" /> Portal admin
            </Link>
          ) : null}
          <UserBlock />
        </div>
      </aside>

      <div className="lg:pl-60">
        <header className="safe-top sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
            <Brand />
            <div className="flex items-center gap-2">
              <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon" className="size-11" aria-label="Buka menu dan akun">
                    <Menu className="size-5" aria-hidden="true" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[86vw] max-w-xs px-4 py-5">
                  <SheetHeader className="p-0">
                    <SheetTitle className="sr-only">Menu navigasi</SheetTitle>
                  </SheetHeader>
                  <div className="flex h-full flex-col justify-between gap-6 pb-[env(safe-area-inset-bottom)]">
                    <div className="mt-6 space-y-3">
                      <NavList items={nav} onNavigate={() => setOpen(false)} />
                      {isAdmin ? (
                        <Link
                          to="/admin"
                          onClick={() => setOpen(false)}
                          className="flex min-h-11 items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 text-sm font-medium text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                        >
                          <ShieldCheck className="size-4" aria-hidden="true" /> Portal admin
                        </Link>
                      ) : null}
                    </div>
                    <UserBlock />
                  </div>
                </SheetContent>
              </Sheet>
              <Link
                to="/akun"
                className="flex size-11 items-center justify-center rounded-full bg-secondary font-heading text-sm font-semibold text-secondary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                aria-label="Buka akun saya"
              >
                {initials(user?.name || user?.email)}
              </Link>
            </div>
          </div>
        </header>

        <main id="main" className="mx-auto w-full max-w-6xl px-4 pb-28 pt-5 sm:px-6 lg:pb-10 lg:pt-10">
          <div className="mb-5 flex flex-col gap-3 lg:mb-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <h1 className="text-[22px] font-bold leading-tight sm:text-3xl">{title}</h1>
              {description ? (
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>
              ) : null}
            </div>
            {actions ? (
              <div className="flex shrink-0 flex-wrap gap-2 [&>*]:flex-1 sm:[&>*]:flex-none">
                {actions}
              </div>
            ) : null}
          </div>
          {children}
        </main>
      </div>

      {/* Phone mode: bottom tab bar, one-hand reachable. */}
      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        <ul className="flex items-stretch">
          {nav.map((item) => (
            <li key={item.to} className="flex-1">
              <NavLink
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "flex min-h-14 flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50",
                    isActive ? "text-primary" : "text-muted-foreground",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        "flex size-8 items-center justify-center rounded-full transition-colors",
                        isActive ? "bg-primary/10" : "",
                      )}
                    >
                      <item.icon className="size-[19px]" aria-hidden="true" />
                    </span>
                    <span className="truncate">{item.short}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
