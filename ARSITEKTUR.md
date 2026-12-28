# Arsitektur Sistem Dispensa – MAN 2 Kota Probolinggo

## 1. Stack teknologi
| Lapisan | Teknologi |
|---|---|
| Antarmuka | HTML, CSS, JavaScript (tanpa framework) |
| Hosting | GitHub Pages; Cloudflare Pages (dispensa-c5o.pages.dev) |
| Autentikasi | Supabase Auth |
| Database | Supabase PostgreSQL + Row Level Security (RLS) |
| Berkas bukti | Supabase Storage (bucket privat `bukti`) |
| Fungsi server | Supabase Edge Function `buat-akun` (TypeScript/Deno) |
| Pustaka | supabase-js 2.45.4, qrcodejs 1.0.0, SheetJS 0.18.5 |

## 2. C4 Level 1 – Konteks
```mermaid
flowchart LR
  S[Siswa] --> D[Sistem Dispensa]
  P[Guru Piket] --> D
  W[Wali Kelas] --> D
  A[Admin] --> D
  K[Kepala Sekolah] --> D
  V[Pemeriksa surat] -- pindai QR --> D
```

## 3. C4 Level 2 – Container
```mermaid
flowchart LR
  U[Browser pengguna] -- unduh halaman --> H[Hosting statis]
  U -- HTTPS: login --> AU[Supabase Auth]
  U -- HTTPS: data dan RPC --> DB[(PostgreSQL + RLS)]
  U -- HTTPS: bukti --> ST[(Storage)]
  U -- admin membuat akun --> EF[Edge Function buat-akun]
  EF -- service role --> AU
  EF --> DB
```

## 4. Alur persetujuan
```mermaid
sequenceDiagram
  actor S as Siswa
  participant DB as Supabase
  actor P as Guru Piket
  actor W as Wali Kelas
  S->>DB: Ajukan (Menunggu Guru Piket)
  P->>DB: putuskan() setuju
  DB-->>W: Notifikasi (Menunggu Wali Kelas)
  W->>DB: putuskan() setuju
  DB-->>S: Disetujui, nomor surat dan QR
  Note over P,W: Penolakan di tahap mana pun = Ditolak
```

## 5. Struktur database
```mermaid
erDiagram
  kelas ||--o{ profiles : "berisi siswa"
  profiles ||--o{ kelas : "wali"
  profiles ||--o{ dispensasi : mengajukan
  profiles ||--o{ notifikasi : menerima
  profiles ||--o{ log_aktivitas : melakukan
  jenis ||..o{ dispensasi : "nama jenis"
```

## 6. Keamanan
- Kunci *publishable* dipakai di browser; kunci *service role* hanya ada di Edge Function.
- RLS membatasi data yang bisa dibaca tiap pengguna.
- Perubahan status hanya lewat fungsi database (`putuskan`, `batalkan`).
- Verifikasi QR (`verifikasi`) hanya menampilkan data surat yang disetujui.

## 7. Menuju produksi
Belum ada: pengujian menyeluruh, cadangan data terjadwal, reset kata sandi lewat aplikasi, pembatasan percobaan login tambahan, dan lingkungan uji yang terpisah.
