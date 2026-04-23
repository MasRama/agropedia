# Agropedia

[![License: ISC](https://img.shields.io/badge/License-ISC-yellow.svg)](./LICENSE)
[![Node Version](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen)](https://nodejs.org/)
[![Built with Nara](https://img.shields.io/badge/built%20with-Nara-6c3fc5)](https://github.com/MasRama/nara)

> Ensiklopedia digital tanaman sekolah yang terintegrasi dengan **QR code** untuk mendukung program **Adiwiyata**.

Agropedia memungkinkan siswa dan pengunjung mengakses informasi tanaman di lingkungan sekolah hanya dengan memindai QR code yang terpasang di setiap tanaman. Admin dan guru dapat mengelola data tanaman lengkap dengan foto, deskripsi ilmiah, fun fact, dan lokasi tanam.

---

## Fitur

- **Ensiklopedia publik** — katalog tanaman yang bisa diakses siapapun tanpa login
- **QR Code per tanaman** — setiap tanaman punya halaman detail unik, siap di-scan
- **Admin dashboard** — statistik ringkas jumlah tanaman, pengguna, dan traffic
- **Manajemen tanaman** — CRUD lengkap dengan upload gambar, validasi konten, dan status publish/draft
- **Kategori tanaman** — Obat, Hias, Pangan
- **Export data** — laporan ke Excel dan dokumen Word per tanaman
- **Backup ke Google Drive** — backup data langsung ke Drive
- **Manajemen pengguna** — kelola akun admin
- **Autentikasi** — login lokal + Google OAuth
- **Rate limiting** — proteksi endpoint login/register

---

## Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Runtime | Node.js >= 20 |
| Framework | [Nara](https://github.com/MasRama/nara) (HyperExpress + Svelte 5 + Inertia.js) |
| Language | TypeScript (strict) |
| Database | SQLite via Knex |
| Frontend | Svelte 5 + Tailwind CSS |
| UI Components | bits-ui |
| Auth | Session-based + Google OAuth 2.0 |
| Export | ExcelJS + docx |
| QR Code | qrcode |
| Image Processing | sharp |
| Logging | Pino |

---

## Requirements

- **Node.js** >= 20.0.0
- **npm**
- **SQLite** (built-in, tidak perlu instalasi terpisah)

---

## Quick Start

### 1. Clone repositori

```bash
git clone <url-repo> agropedia
cd agropedia
```

### 2. Install dependencies

```bash
npm install
```

### 3. Konfigurasi environment

```bash
cp .env.example .env
```

Edit `.env` sesuai kebutuhan:

```env
# Server
NODE_ENV=development
PORT=5555
VITE_PORT=5173
APP_URL=http://localhost:5555

# Database
DB_CONNECTION=development
DB_FILE=database/dev.sqlite3

# Logging
LOG_LEVEL=debug

# Google OAuth (opsional)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:5555/google/callback
```

### 4. Jalankan migrasi

```bash
node nara db:migrate
```

### 5. Seed database (opsional)

```bash
node nara db:seed
```

### 6. Jalankan development server

```bash
npm run dev
```

Aplikasi berjalan di:
- **App**: http://localhost:5555
- **Vite Dev Server**: http://localhost:5173

---

## Struktur Proyek

```
agropedia/
├── app/
│   ├── controllers/        # HTTP handlers
│   │   ├── AuthController.ts
│   │   ├── DashboardController.ts
│   │   ├── ExportController.ts
│   │   ├── OAuthController.ts
│   │   ├── PlantController.ts
│   │   └── UserController.ts
│   ├── models/             # Active Record models
│   │   ├── Plant.ts
│   │   ├── User.ts
│   │   └── Asset.ts
│   ├── middlewares/        # auth, rateLimit, csrf
│   ├── services/           # DB, Logger, Auth, GoogleAuth
│   ├── authorization/      # RBAC gates & policies
│   ├── validators/         # Input validation
│   └── requests/           # Form Request classes
├── routes/
│   └── web.ts              # Semua route aplikasi
├── migrations/             # Knex migrations
├── seeds/                  # Database seeders
├── resources/js/
│   ├── Pages/
│   │   ├── encyclopedia/   # Katalog publik & detail tanaman
│   │   ├── admin/          # Dashboard & manajemen tanaman
│   │   ├── auth/           # Login & register
│   │   ├── profile.svelte
│   │   └── users.svelte
│   └── Components/
├── public/                 # Static assets
├── storage/                # File uploads (gambar tanaman)
└── server.ts               # Entry point
```

---

## Routes

### Publik

| Method | Path | Keterangan |
|--------|------|-----------|
| GET | `/` | Halaman katalog ensiklopedia |
| GET | `/plants/data` | JSON: data tanaman untuk katalog |
| GET | `/plants/:slug` | Halaman detail tanaman (target QR code) |

### Autentikasi

| Method | Path | Keterangan |
|--------|------|-----------|
| GET | `/login` | Halaman login |
| POST | `/login` | Proses login |
| GET | `/register` | Halaman registrasi |
| POST | `/register` | Proses registrasi |
| POST | `/logout` | Logout |
| GET | `/google/redirect` | Redirect OAuth Google |
| GET | `/google/callback` | Callback OAuth Google |

### Admin (Auth required)

| Method | Path | Keterangan |
|--------|------|-----------|
| GET | `/admin/dashboard` | Halaman dashboard |
| GET | `/admin/dashboard/stats` | JSON: statistik dashboard |
| GET | `/admin/plants` | Halaman daftar tanaman |
| GET | `/admin/plants/create` | Halaman tambah tanaman |
| GET | `/admin/plants/data` | JSON: data tanaman admin |
| POST | `/admin/plants` | Tambah tanaman |
| POST | `/admin/plants/upload-image` | Upload gambar tanaman |
| GET | `/admin/plants/:id/edit` | Halaman edit tanaman |
| GET | `/admin/plants/:id/qr` | Generate QR code |
| PUT | `/admin/plants/:id` | Update tanaman |
| DELETE | `/admin/plants/:id` | Hapus tanaman |
| GET | `/admin/export/excel` | Export semua tanaman ke Excel |
| GET | `/admin/export/word/:id` | Export detail tanaman ke Word |
| POST | `/admin/backup/drive` | Backup ke Google Drive |
| GET | `/admin/users` | Halaman manajemen pengguna |
| POST | `/admin/users` | Tambah pengguna |
| PUT | `/admin/users/:id` | Update pengguna |
| DELETE | `/admin/users` | Hapus pengguna |

---

## Database

| Tabel | Keterangan |
|-------|-----------|
| `users` | Akun pengguna |
| `sessions` | Session login |
| `password_reset_tokens` | Token reset password |
| `assets` | File yang diupload |
| `roles` | Peran RBAC |
| `permissions` | Izin RBAC |
| `role_permissions` | Relasi role-permission |
| `user_roles` | Relasi user-role |
| `plants` | Data tanaman ensiklopedia |

### Skema `plants`

| Kolom | Tipe | Keterangan |
|-------|------|-----------|
| `id` | string | UUID primary key |
| `name_local` | string | Nama lokal/umum tanaman |
| `name_latin` | string | Nama latin/ilmiah |
| `slug` | string | Slug unik (URL + QR target) |
| `category` | enum | `obat` / `hias` / `pangan` |
| `description` | text | Deskripsi tanaman |
| `fun_fact` | text | Fakta menarik (opsional) |
| `location_at_school` | string | Lokasi tanaman di sekolah |
| `image` | string | Path gambar |
| `status` | enum | `draft` / `published` |
| `validated_source` | boolean | Validasi sumber |
| `validated_language` | boolean | Validasi bahasa |
| `validated_photo` | boolean | Validasi foto |
| `view_count` | integer | Jumlah kunjungan halaman |

---

## Scripts

| Script | Keterangan |
|--------|-----------|
| `npm run dev` | Development server dengan hot reload |
| `npm run build` | Build untuk production |
| `npm start` | Jalankan production server |
| `npm run test` | Jalankan test |
| `npm run lint` | TypeScript type check |

---

## CLI Commands

```bash
# Database
node nara db:migrate        # Jalankan migrasi pending
node nara db:rollback       # Rollback batch terakhir
node nara db:fresh --seed   # Reset + re-migrate + seed
node nara db:status         # Cek status migrasi

# Generate
node nara make:controller NamaController
node nara make:model NamaModel
node nara make:migration nama_migration

# Dev
node nara generate:types    # Sync types ke frontend
node nara lint              # TypeScript check
node nara doctor            # Cek kesehatan proyek
```

---

## Deployment

```bash
# Build
npm run build

# Set production env
NODE_ENV=production
LOG_LEVEL=info

# Migrasi
node nara db:migrate

# Jalankan
npm start
```

### Docker

```bash
docker build -t agropedia .
docker run -p 5555:5555 agropedia
```

---

## Built With

Agropedia dibangun di atas **[Nara](https://github.com/MasRama/nara)** — TypeScript web framework yang mengkombinasikan HyperExpress, Svelte 5, dan Inertia.js untuk aplikasi full-stack modern dengan performa tinggi.

---

## License

ISC
