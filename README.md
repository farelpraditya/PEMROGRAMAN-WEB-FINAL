# FlipPlay - Modul 6 (Integrasi Frontend, Dokumentasi & Deployment)

FlipPlay adalah platform katalog konten hiburan (Anime, Drama, Manga, Light Novel).
Backend berupa REST API Laravel dengan autentikasi JWT dan role (`user`, `creator`);
frontend berupa JavaScript murni (tanpa framework) yang memakai `fetch`.

## Teknologi

- Backend: Laravel, MySQL, JWT (`php-open-source-saver/jwt-auth`), middleware role, upload file (disk `public`)
- Frontend: HTML, CSS, JavaScript murni (`fetch`, `FormData`, `localStorage`)
- Tools: Postman, VS Code Live Server

## Struktur folder

```
app/Http/Controllers   Controller API (Auth, Media, CreatorMedia, User)
app/Http/Middleware    CheckRole (alias `role`)
config/cors.php        Pengaturan CORS (alamat frontend dari FRONTEND_URL)
database/              Migration & seeder
docs/                  API.md dan Postman Collection
frontend/              Frontend JavaScript murni
  index.html           Halaman utama (katalog publik)
  login.html, register.html
  creator.html         Creator Studio (khusus role creator)
  js/config.js         Base URL API (konfigurasi terpusat)
  js/api.js            apiFetch, session, helper error
  js/nav.js            Menu sesuai status login & role
  css/style.css
routes/api.php         Daftar route API
```

## Menjalankan backend

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
# buat database MySQL `flipplay_api`, sesuaikan DB_* di .env
php artisan migrate --seed
php artisan storage:link
php artisan config:clear
php artisan serve          # http://127.0.0.1:8000
```

Pastikan `FRONTEND_URL` di `.env` berisi alamat frontend (default: `http://127.0.0.1:5500,http://localhost:5500`).

## Menjalankan frontend

1. Buka folder `frontend/` di VS Code.
2. Klik kanan `index.html` lalu **Open with Live Server** (biasanya `http://127.0.0.1:5500`).
3. Jika alamat backend berbeda, ubah `API_BASE_URL` di `frontend/js/config.js`.

## Akun demo

| Role | Email | Password |
|------|-------|----------|
| creator | creator@flipplay.com | creator123 |
| user | budi@example.com | password123 |
| user | siti@example.com | password123 |

Akun baru dari halaman **Register** selalu memiliki role `user`.

## Alur demo

1. Register akun baru lalu login: role `user`, menu Creator Studio tidak tampil.
2. Buka `creator.html` langsung: dialihkan ke halaman login dengan pesan.
3. Login sebagai creator: menu Creator Studio tampil.
4. Tambah konten (data kosong menampilkan error per field), unggah thumbnail, konten tampil di halaman utama.
5. Ubah atau hapus konten.
6. Hapus `token` lewat DevTools (Application > Local Storage), lakukan aksi: dialihkan ke login dengan pesan sesi berakhir.
7. Login ulang lalu logout; token lama ditolak backend (401).

## Dokumentasi endpoint & Postman

- Endpoint lengkap: [docs/API.md](docs/API.md)
- Postman Collection: `docs/FlipPlay-Modul5.postman_collection.json`

## Catatan

- Menyembunyikan menu di frontend hanya untuk kenyamanan; proteksi sebenarnya ada di backend (`role:creator`).
- Token disimpan di `localStorage`; seluruh data dari API di-escape sebelum ditampilkan agar aman dari XSS.
- `GET /api/media?sort=latest` ditambahkan di Modul 6 agar konten baru langsung tampil di halaman utama.
