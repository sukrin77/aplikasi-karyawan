import { useState, type ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ArrowLeftRight,
  CalendarCheck,
  ClipboardList,
  LogOut,
  Menu,
  UserRound,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { initials } from "@/lib/format";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

type NavItem = {
  to: string;
  label: string;
  short: string;
  icon: typeof ClipboardList;
};

const nav: NavItem[] = [
  { to: "/admin", label: "Kehadiran hari ini", short: "Hari ini", icon: ClipboardList },
  { to: "/admin/izin", label: "Persetujuan izin", short: "Izin", icon: CalendarCheck },
  { to: "/admin/karyawan", label: "Daftar karyawan", short: "Karyawan", icon: Users },
  { to: "/admin/akun", label: "Akun admin", short: "Akun", icon: UserRound },
];

function Brand({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link
      to="/admin"
      className="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      <span
        className={cn(
          "flex size-9 items-center justify-center rounded-lg",
          onDark ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground",
        )}
      >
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
          <path d="M12 3l7.5 3v5.2c0 4.3-3 7.6-7.5 9.1-4.5-1.5-7.5-4.8-7.5-9.1V6z" />
          <path d="M9 12l2.2 2.2L15.5 10" />
        </svg>
      </span>
      <span className="font-heading text-lg font-bold leading-none">
        Hadir
        <span className={onDark ? "text-primary-foreground/70" : "text-primary"}>.</span>
      </span>
      <span
        className={cn(
          "rounded-full border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em]",
          onDark ? "border-primary-foreground/40 text-primary-foreground" : "border-primary/30 text-primary",
        )}
      >
        Admin
      </span>
    </Link>
  );
}

function NavList({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  return (
    <nav aria-label="Navigasi portal admin" className="flex flex-col gap-1">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === "/admin"}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "flex min-h-12 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              isActive
                ? "bg-primary/10 text-primary"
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

function UserBlock({ onLogout }: { onLogout: () => void }) {
  const { user } = useAuth();

  return (
    <div className="flex items-center gap-3 border-t pt-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 font-heading text-sm font-semibold text-primary">
        {initials(user?.name || user?.email)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{user?.name || user?.email}</span>
        <span className="block truncate text-xs text-muted-foreground">Admin kehadiran</span>
      </span>
      <button
        type="button"
        onClick={onLogout}
        className="flex size-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        aria-label="Keluar dari portal admin"
      >
        <LogOut className="size-[18px]" aria-hidden="true" />
      </button>
    </div>
  );
}

export default function AdminShell({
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
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/admin/masuk", { replace: true });
  };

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
          <Link
            to="/"
            className="flex min-h-11 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <ArrowLeftRight className="size-4" aria-hidden="true" /> Portal karyawan
          </Link>
          <UserBlock onLogout={handleLogout} />
        </div>
      </aside>

      <div className="lg:pl-60">
        <header className="safe-top sticky top-0 z-30 bg-primary text-primary-foreground lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
            <Brand onDark />
            <div className="flex items-center gap-2">
              <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild>
                  <button
                    type="button"
                    className="flex size-11 items-center justify-center rounded-md border border-primary-foreground/35 text-primary-foreground transition-colors hover:bg-primary-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/60"
                    aria-label="Buka menu admin"
                  >
                    <Menu className="size-5" aria-hidden="true" />
                  </button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[86vw] max-w-xs px-4 py-5">
                  <SheetHeader className="p-0">
                    <SheetTitle className="sr-only">Menu portal admin</SheetTitle>
                  </SheetHeader>
                  <div className="flex h-full flex-col justify-between gap-6 pb-[env(safe-area-inset-bottom)]">
                    <div className="mt-6 space-y-3">
                      <NavList items={nav} onNavigate={() => setOpen(false)} />
                      <Link
                        to="/"
                        onClick={() => setOpen(false)}
                        className="flex min-h-11 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                      >
                        <ArrowLeftRight className="size-4" aria-hidden="true" /> Portal karyawan
                      </Link>
                    </div>
                    <UserBlock onLogout={handleLogout} />
                  </div>
                </SheetContent>
              </Sheet>
              <Link
                to="/admin/akun"
                className="flex size-11 items-center justify-center rounded-full bg-primary-foreground/15 font-heading text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/60"
                aria-label="Buka akun admin"
              >
                {initials(user?.name || user?.email)}
              </Link>
            </div>
          </div>
        </header>

        <main id="main" className="mx-auto w-full max-w-6xl px-4 pb-28 pt-5 sm:px-6 lg:pb-10 lg:pt-10">
          <div className="mb-5 flex flex-col gap-3 lg:mb-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <p className="mb-1 hidden text-[11px] font-semibold uppercase tracking-[0.14em] text-primary lg:block">
                Portal admin
              </p>
              <h1 className="text-[22px] font-bold leading-tight sm:text-3xl">{title}</h1>
              {description ? (
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>
              ) : null}
            </div>
            {actions ? (
              <div className="flex shrink-0 flex-wrap gap-2 [&>*]:flex-1 sm:[&>*]:flex-none">{actions}</div>
            ) : null}
          </div>
          {children}
        </main>
      </div>

      <nav
        aria-label="Navigasi bawah admin"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        <ul className="flex items-stretch">
          {nav.map((item) => (
            <li key={item.to} className="flex-1">
              <NavLink
                to={item.to}
                end={item.to === "/admin"}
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
