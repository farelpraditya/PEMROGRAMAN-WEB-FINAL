# Dokumentasi Endpoint API FlipPlay

Base URL lokal: `http://127.0.0.1:8000/api`

Token JWT dikirim lewat header `Authorization: Bearer <token>`.
Kode penolakan: **401** = belum login / token tidak valid / sudah logout, **403** = sudah login tetapi role tidak berhak,
**422** = validasi gagal (`errors` per field), **404** = data tidak ditemukan.

| Method | Endpoint | Auth | Role | Deskripsi |
|--------|----------|------|------|-----------|
| POST | `/api/auth/register` | Tidak | - | Daftar akun baru. Role selalu `user` (field `role` diabaikan). Body: `name`, `email`, `password` (min. 8) |
| POST | `/api/auth/login` | Tidak | - | Login. Mengembalikan `token` dan `data` (id, name, email, role) |
| GET | `/api/media` | Tidak | - | Daftar konten (10 per halaman). Query: `search`, `category`, `sort=latest`, `page` |
| GET | `/api/media/{id}` | Tidak | - | Detail satu konten |
| GET | `/api/auth/me` | Ya (Bearer) | user, creator | Profil pengguna yang sedang login |
| POST | `/api/auth/logout` | Ya (Bearer) | user, creator | Logout, token masuk blacklist |
| GET | `/api/users/{user}/collection` | Ya (Bearer) | user, creator | Lihat koleksi milik sendiri (milik orang lain: 403) |
| POST | `/api/users/{user}/collection` | Ya (Bearer) | user, creator | Tambah media ke koleksi sendiri. Body: `media_id` |
| DELETE | `/api/users/{user}/collection/{media}` | Ya (Bearer) | user, creator | Hapus media dari koleksi sendiri |
| GET | `/api/users` | Ya (Bearer) | creator | Daftar semua pengguna |
| GET | `/api/users/{user}` | Ya (Bearer) | creator | Detail pengguna beserta koleksinya |
| GET | `/api/creator/media` | Ya (Bearer) | creator | Daftar konten Creator Studio (terbaru dulu) |
| POST | `/api/creator/media` | Ya (Bearer) | creator | Tambah konten. `multipart/form-data`, mendukung upload `thumbnail` |
| GET | `/api/creator/media/{id}` | Ya (Bearer) | creator | Detail konten |
| PATCH | `/api/creator/media/{id}` | Ya (Bearer) | creator | Ubah konten. Jika menyertakan file: kirim `POST` dengan field `_method=PATCH` |
| DELETE | `/api/creator/media/{id}` | Ya (Bearer) | creator | Hapus konten beserta file thumbnail |

## Field konten (`/api/creator/media`)

| Field | Aturan |
|-------|--------|
| `title` | wajib, unik, maks 255 |
| `genre` | wajib, maks 100 |
| `year` | wajib, 1900-2100 |
| `category` | wajib: `Anime`, `Drama`, `Manga`, `Light Novel` |
| `rating` | wajib, 0-10 |
| `total_parts` | wajib, minimal 1 |
| `creator` | wajib, maks 255 |
| `thumbnail` | opsional, gambar jpg/jpeg/png/webp, maks 5 MB |

Respons konten memuat `thumbnail_url` (mis. `http://127.0.0.1:8000/storage/thumbnails/xxx.jpg`) yang dapat dibuka langsung.

## Contoh respons

Login (`200`):
```json
{
  "message": "Login berhasil",
  "data": { "id": 4, "name": "Creator FlipPlay", "email": "creator@flipplay.com", "role": "creator" },
  "token": "eyJ0eXAiOiJKV1Qi...",
  "token_type": "bearer",
  "expires_in": 3600
}
```

Validasi gagal (`422`):
```json
{
  "message": "Judul media wajib diisi",
  "errors": { "title": ["Judul media wajib diisi"] }
}
```

Pengujian lengkap: import `docs/FlipPlay-Modul5.postman_collection.json` ke Postman.
