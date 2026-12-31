import type { AttendanceRow } from "./types";
import { minutesBetween, weekdayOf } from "./format";

/** Downloads the month's attendance rows as a CSV file the employee can keep. */
export function downloadAttendanceCsv(rows: AttendanceRow[], month: string, who: string) {
  const header = ["Tanggal", "Hari", "Masuk", "Pulang", "Durasi (menit)", "Status", "Lokasi"];
  const lines = rows
    .slice()
    .sort((a, b) => (a.date || "").localeCompare(b.date || ""))
    .map((r) => [
      r.date || "",
      weekdayOf(r.date || ""),
      r.check_in || "",
      r.check_out || "",
      String(minutesBetween(r.check_in, r.check_out)),
      r.status || "",
      r.work_mode === "wfh" ? "WFH" : "Kantor",
    ]);

  const csv = [header, ...lines]
    .map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `rekap-absen-${who}-${month}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
