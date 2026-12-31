export type AttendanceStatus = "hadir" | "terlambat";
export type WorkMode = "kantor" | "wfh";
export type LeaveStatus = "pending" | "disetujui" | "ditolak";

export type AttendanceRow = {
  id: string;
  date: string;
  month: string;
  check_in?: string | null;
  check_out?: string | null;
  status?: AttendanceStatus;
  work_mode?: WorkMode;
  note?: string;
  employee_name?: string;
  employee_email?: string;
  position?: string;
  department?: string;
  created_at?: string;
};

export type LeaveRow = {
  id: string;
  kind?: string;
  start_date?: string;
  end_date?: string;
  reason?: string;
  status?: LeaveStatus;
  employee_name?: string;
  employee_email?: string;
  reviewer_note?: string;
  created_at?: string;
};

export type ProfileRow = {
  id: string;
  name?: string;
  email?: string;
  position?: string;
  department?: string;
  employee_code?: string;
};

export function statusLabel(status?: string) {
  switch (status) {
    case "hadir":
      return "Hadir";
    case "terlambat":
      return "Terlambat";
    case "pending":
      return "Menunggu";
    case "disetujui":
      return "Disetujui";
    case "ditolak":
      return "Ditolak";
    default:
      return "Belum absen";
  }
}
