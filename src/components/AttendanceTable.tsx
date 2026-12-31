import type { AttendanceRow } from "@/lib/types";
import { formatDuration, minutesBetween, shortDate, weekdayOf } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";

function duration(row: AttendanceRow) {
  const minutes = minutesBetween(row.check_in, row.check_out);
  return minutes > 0 ? formatDuration(minutes) : "—";
}

export default function AttendanceTable({
  rows,
  showEmployee = false,
  emptyText = "Belum ada catatan absensi.",
}: {
  rows: AttendanceRow[];
  showEmployee?: boolean;
  emptyText?: string;
}) {
  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-muted/40 px-4 py-10 text-center">
        <p className="text-sm font-medium">Belum ada catatan</p>
        <p className="mt-1 text-sm text-muted-foreground">{emptyText}</p>
      </div>
    );
  }

  return (
    <>
      {/* Phone mode: one card per day, no horizontal scrolling. */}
      <ul className="space-y-2.5 md:hidden">
        {rows.map((row) => (
          <li key={row.id} className="rounded-lg border border-border bg-card p-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="num text-sm font-semibold leading-tight">{shortDate(row.date)}</p>
                <p className="text-xs text-muted-foreground">{weekdayOf(row.date)}</p>
                {showEmployee ? (
                  <p className="mt-1 truncate text-sm font-medium">
                    {row.employee_name || "—"}
                    {row.position || row.department ? (
                      <span className="ml-1 text-xs font-normal text-muted-foreground">
                        · {row.position || row.department}
                      </span>
                    ) : null}
                  </p>
                ) : null}
              </div>
              <StatusBadge status={row.status} />
            </div>

            <dl className="mt-3 grid grid-cols-3 gap-2 rounded-md bg-muted/70 px-3 py-2">
              <div>
                <dt className="text-[11px] font-medium text-muted-foreground">Masuk</dt>
                <dd className="num text-sm font-medium">{row.check_in || "—"}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-muted-foreground">Pulang</dt>
                <dd className="num text-sm font-medium">{row.check_out || "—"}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-muted-foreground">Durasi</dt>
                <dd className="num text-sm font-medium">{duration(row)}</dd>
              </div>
            </dl>

            {row.work_mode === "wfh" ? (
              <p className="mt-2 text-xs text-muted-foreground">Lokasi kerja: WFH</p>
            ) : null}
          </li>
        ))}
      </ul>

      {/* Tablet and desktop: table. */}
      <div className="hidden overflow-hidden rounded-lg border border-border md:block">
        <div className="overflow-x-auto">
          <table className="w-full max-w-[620px] border-collapse text-sm">
            <thead>
              <tr className="bg-muted text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2.5">Tanggal</th>
                {showEmployee ? <th scope="col" className="px-3 py-2.5">Karyawan</th> : null}
                <th scope="col" className="px-3 py-2.5">Masuk</th>
                <th scope="col" className="px-3 py-2.5">Pulang</th>
                <th scope="col" className="px-3 py-2.5">Durasi</th>
                <th scope="col" className="px-3 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-border bg-card last:border-b-0">
                  <td className="px-3 py-3">
                    <span className="num block font-medium">{shortDate(row.date)}</span>
                    <span className="block text-xs text-muted-foreground">{weekdayOf(row.date)}</span>
                  </td>
                  {showEmployee ? (
                    <td className="px-3 py-3">
                      <span className="block font-medium">{row.employee_name || "—"}</span>
                      <span className="block text-xs text-muted-foreground">
                        {row.position || row.department || row.employee_email || ""}
                      </span>
                    </td>
                  ) : null}
                  <td className="num px-3 py-3">{row.check_in || "—"}</td>
                  <td className="num px-3 py-3">{row.check_out || "—"}</td>
                  <td className="num px-3 py-3 text-muted-foreground">
                    {duration(row)}
                    {row.work_mode === "wfh" ? (
                      <span className="ml-2 rounded border border-border px-1.5 py-0.5 text-[11px] text-muted-foreground">
                        WFH
                      </span>
                    ) : null}
                  </td>
                  <td className="px-3 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
