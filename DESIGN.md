---
version: alpha
name: Hadir — Absensi Karyawan
description: "Aplikasi absensi karyawan untuk tim kecil — absen masuk dan pulang, riwayat, pengajuan izin, dan rekap admin."
colors:
  background: "#F4F6F5"
  foreground: "#10231E"
  card: "#FFFFFF"
  card-foreground: "#10231E"
  primary: "#11604F"
  primary-foreground: "#FFFFFF"
  secondary: "#E7EDEB"
  secondary-foreground: "#10231E"
  muted: "#EDF1EF"
  muted-foreground: "#4F625B"
  accent: "#FBEFD9"
  accent-foreground: "#10231E"
  border: "#DBE3E0"
  ring: "#11604F"
  warning: "#7A4F00"
  danger: "#A22B23"
  dark:
    background: "#0C1714"
    foreground: "#E9F0ED"
    card: "#132420"
    card-foreground: "#E9F0ED"
    primary: "#4FC3A1"
    primary-foreground: "#06231C"
    secondary: "#1C332D"
    secondary-foreground: "#E9F0ED"
    muted: "#17302A"
    muted-foreground: "#A7BAB3"
    accent: "#24382F"
    accent-foreground: "#E9F0ED"
    border: "#263A34"
    ring: "#4FC3A1"
    warning: "#E6B45C"
    danger: "#F08A80"
typography:
  heading: { fontFamily: Plus Jakarta Sans, fontWeight: 700 }
  body: { fontFamily: Inter }
rounded: { lg: 10px }
components:
  button-primary: { backgroundColor: "{colors.primary}", textColor: "{colors.primary-foreground}" }
  button-outline: { backgroundColor: "{colors.card}", textColor: "{colors.foreground}", borderColor: "{colors.border}" }
  card: { backgroundColor: "{colors.card}", textColor: "{colors.card-foreground}", borderColor: "{colors.border}" }
---

## Overview
Aplikasi absensi untuk karyawan kantor kecil: satu tombol besar untuk absen masuk/pulang, rekap pribadi yang rapi, dan halaman admin untuk memantau tim. Suasana tenang dan tegas seperti papan kehadiran di lobi, bukan dashboard penuh warna.

## Colors
Hijau-teal tua sebagai warna kerja utama (tombol, status hadir), alas putih kehijauan sangat muda untuk halaman, dan kartu putih dengan garis tipis. Amber gelap khusus untuk "terlambat", merah gelap khusus untuk "ditolak/alfa". Tidak ada gradien dekoratif.

## Typography
Judul memakai Plus Jakarta Sans 600–700 dengan skala 30/22/16 px; isi memakai Inter 15 px, label kecil 13 px. Angka jam memakai tabular-nums agar tidak bergoyang.

## Components
Satu jenis kartu: latar putih, garis 1px `border`, radius 10px, tanpa bayangan berat. Satu pasangan tombol (primary + outline). Tombol absen berbentuk lingkaran besar sebagai satu-satunya elemen berani.

## Mode HP
Dirancang HP lebih dulu: navigasi bawah (tab bar) setinggi 56px dengan label singkat, sasaran sentuh minimal 44px, judul 22px, jam 36px. Tabel absensi dan daftar karyawan berubah menjadi kartu bertumpuk di bawah 768px, tanpa geser horizontal. Konten diberi jarak bawah 7rem agar tidak tertutup tab bar; input 16px agar iOS tidak memperbesar halaman.

## Dua portal
Aplikasi dibagi dua area yang terpisah tegas. Portal karyawan (`/masuk`, dasbor, riwayat, izin, akun) bernuansa tenang dengan header putih. Portal admin (`/admin/masuk`, `/admin/*`) memakai bilah atas hijau tua penuh di HP, lencana "Admin" di logo, dan navigasi bawah sendiri: Hari ini, Izin, Karyawan, Akun. Karyawan tidak pernah melihat menu admin; admin bisa berpindah portal lewat tautan "Portal karyawan".

## Do's and Don'ts
- Jangan pakai bayangan tebal, gradien latar, atau ikon dekoratif di setiap judul.
- Status selalu tampil sebagai chip kecil berteks, tidak hanya warna.
- Semua label form terlihat, dan setiap aksi memberi umpan balik (loading, toast, error di bawah field).
