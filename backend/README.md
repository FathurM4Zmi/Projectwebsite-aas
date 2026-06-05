# Pelaporan Backend API

Backend REST API untuk sistem pelaporan berbasis Express.js + Sequelize + MySQL.

## Tech Stack
- **Express.js** - Framework web
- **Sequelize** - ORM untuk MySQL
- **JWT** - Autentikasi
- **Multer** - Upload gambar
- **bcryptjs** - Hash password
- **express-validator** - Validasi input

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Konfigurasi environment
Salin `.env.example` ke `.env` dan sesuaikan:
```bash
copy .env.example .env
```

Isi konfigurasi database MySQL di `.env`:
```
DB_HOST=localhost
DB_PORT=3306
DB_NAME=pelaporan_db
DB_USER=root
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key
```

### 3. Buat database MySQL
```sql
CREATE DATABASE pelaporan_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. Jalankan migrasi
```bash
npm run migrate
```

### 5. Jalankan seeder (opsional)
```bash
npm run seed
```
Akun default setelah seed:
| Role        | Email                        | Password       |
|-------------|------------------------------|----------------|
| super_admin | superadmin@pelaporan.com     | superadmin123  |
| admin       | admin@pelaporan.com          | admin123       |
| user        | user@pelaporan.com           | user123        |

### 6. Jalankan server
```bash
# Development (dengan nodemon)
npm run dev

# Production
npm start
```

---

## API Endpoints

### Auth
| Method | Endpoint                    | Akses  | Deskripsi              |
|--------|-----------------------------|--------|------------------------|
| POST   | /api/auth/register          | Public | Registrasi user baru   |
| POST   | /api/auth/login             | Public | Login                  |
| GET    | /api/auth/me                | Auth   | Profil sendiri         |
| PUT    | /api/auth/me                | Auth   | Update profil          |
| PUT    | /api/auth/change-password   | Auth   | Ganti password         |

### Laporan
| Method | Endpoint                        | Akses        | Deskripsi                        |
|--------|---------------------------------|--------------|----------------------------------|
| GET    | /api/laporan                    | Auth         | Daftar laporan                   |
| POST   | /api/laporan                    | Auth         | Buat laporan (+ upload gambar)   |
| GET    | /api/laporan/:id                | Auth         | Detail laporan                   |
| PUT    | /api/laporan/:id                | Auth         | Update laporan                   |
| DELETE | /api/laporan/:id                | Auth         | Hapus laporan                    |
| PATCH  | /api/laporan/:id/status         | Admin+       | Update status laporan            |
| GET    | /api/laporan/:id/komentar       | Auth         | Daftar komentar                  |
| POST   | /api/laporan/:id/komentar       | Auth         | Tambah komentar                  |

### Komentar
| Method | Endpoint            | Akses | Deskripsi       |
|--------|---------------------|-------|-----------------|
| PUT    | /api/komentar/:id   | Auth  | Edit komentar   |
| DELETE | /api/komentar/:id   | Auth  | Hapus komentar  |

### Users (Super Admin only)
| Method | Endpoint        | Akses       | Deskripsi       |
|--------|-----------------|-------------|-----------------|
| GET    | /api/users      | Super Admin | Daftar user     |
| POST   | /api/users      | Super Admin | Buat user       |
| GET    | /api/users/:id  | Super Admin | Detail user     |
| PUT    | /api/users/:id  | Super Admin | Update user     |
| DELETE | /api/users/:id  | Super Admin | Hapus user      |

---

## Upload Gambar

Upload gambar menggunakan `multipart/form-data` dengan field name `gambar`.
- Maksimal **5 gambar** per laporan
- Maksimal ukuran **5MB** per file
- Format: `jpeg`, `jpg`, `png`, `gif`, `webp`
- Gambar tersimpan di folder `uploads/`
- Akses via: `http://localhost:5000/uploads/<filename>`

---

## Role & Akses

| Fitur                        | user | admin | super_admin |
|------------------------------|------|-------|-------------|
| Lihat laporan sendiri        | ✅   | ✅    | ✅          |
| Lihat semua laporan          | ❌   | ✅    | ✅          |
| Buat laporan                 | ✅   | ✅    | ✅          |
| Edit laporan sendiri         | ✅*  | ✅    | ✅          |
| Hapus laporan sendiri        | ✅*  | ✅    | ✅          |
| Update status laporan        | ❌   | ✅    | ✅          |
| Komentar internal            | ❌   | ✅    | ✅          |
| CRUD user                    | ❌   | ❌    | ✅          |

*Hanya laporan dengan status "menunggu"
