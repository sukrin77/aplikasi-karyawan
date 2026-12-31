import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, RefreshCw, Search } from "lucide-react";
import { db } from "@/lib/db";
import type { ProfileRow } from "@/lib/types";
import { initials } from "@/lib/format";
import AdminShell from "@/components/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminStaff() {
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const staff = (await db.list("profiles", {})) as ProfileRow[];
      setProfiles(staff);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat daftar karyawan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Daftar karyawan — Portal admin Hadir";
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...profiles].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    if (!q) return sorted;
    return sorted.filter((p) =>
      [p.name, p.email, p.position, p.department, p.employee_code]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q)),
    );
  }, [profiles, query]);

  return (
    <AdminShell
      title="Daftar karyawan"
      description="Data karyawan yang terdaftar di aplikasi. Karyawan melengkapi jabatan dan unit sendiri di portal karyawan."
      actions={
        <Button type="button" variant="outline" size="lg" className="min-h-11" onClick={() => void load()}>
          <RefreshCw className="size-4" aria-hidden="true" /> Muat ulang
        </Button>
      }
    >
      {error ? (
        <p role="alert" className="mb-4 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <div className="mb-4 space-y-2">
        <Label htmlFor="staff-search">Cari karyawan</Label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="staff-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nama, email, jabatan, unit, atau NIK"
            className="min-h-11 pl-9"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {loading ? "Memuat…" : `${filtered.length} dari ${profiles.length} karyawan`}
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-16 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Memuat karyawan…
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/40 px-4 py-10 text-center">
          <p className="text-sm font-medium">
            {profiles.length === 0 ? "Belum ada karyawan terdaftar" : "Tidak ada karyawan yang cocok"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {profiles.length === 0
              ? "Karyawan muncul setelah mendaftar di portal karyawan dan melengkapi profil."
              : "Coba kata kunci lain, misalnya nama unit atau NIK."}
          </p>
        </div>
      ) : (
        <>
          {/* Phone mode: cards. */}
          <ul className="space-y-2.5 md:hidden">
            {filtered.map((p) => (
              <li key={p.id} className="rounded-lg border border-border bg-card p-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary font-heading text-sm font-semibold text-secondary-foreground">
                    {initials(p.name || p.email)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{p.name || "—"}</p>
                    <p className="truncate text-xs text-muted-foreground">{p.email || "—"}</p>
                  </div>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 rounded-md bg-muted/70 px-3 py-2">
                  <div>
                    <dt className="text-[11px] font-medium text-muted-foreground">Jabatan</dt>
                    <dd className="truncate text-xs font-medium">{p.position || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium text-muted-foreground">Unit</dt>
                    <dd className="truncate text-xs font-medium">{p.department || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium text-muted-foreground">NIK</dt>
                    <dd className="num truncate text-xs font-medium">{p.employee_code || "—"}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>

          {/* Tablet and desktop: table. */}
          <div className="hidden overflow-hidden rounded-lg border border-border md:block">
            <div className="overflow-x-auto">
              <table className="w-full max-w-[640px] text-sm">
                <thead>
                  <tr className="bg-muted text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    <th scope="col" className="px-3 py-2.5">Nama</th>
                    <th scope="col" className="px-3 py-2.5">Email</th>
                    <th scope="col" className="px-3 py-2.5">Jabatan</th>
                    <th scope="col" className="px-3 py-2.5">Unit</th>
                    <th scope="col" className="px-3 py-2.5">NIK</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id} className="border-t border-border bg-card">
                      <td className="px-3 py-3 font-medium">{p.name || "—"}</td>
                      <td className="px-3 py-3 text-muted-foreground">{p.email || "—"}</td>
                      <td className="px-3 py-3">{p.position || "—"}</td>
                      <td className="px-3 py-3">{p.department || "—"}</td>
                      <td className="num px-3 py-3">{p.employee_code || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </AdminShell>
  );
}
