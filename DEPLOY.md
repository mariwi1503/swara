# Menjalankan Website SWARA di Production

## Menjalankan pertama kali

Semua perintah dijalankan dari folder project.

### 1. Isi file `.env`

```bash
cp .env.example .env
```

```bash
DATABASE_URL="mysql://USER:PASSWORD@127.0.0.1:3306/NAMA_DATABASE?allowPublicKeyRetrieval=true"
AUTH_SECRET="hasil dari: openssl rand -base64 32"
UPLOAD_DIR="./upload"
NEXT_PUBLIC_SITE_URL="https://domain-anda.id"
PORT="3000"
ADMIN_EMAIL="email admin"
ADMIN_PASSWORD="password awal, minimal 8 karakter"
```

- Semua nilai wajib diisi. Kalau ada yang kosong, aplikasi menampilkan error.
- **Jangan hapus `?allowPublicKeyRetrieval=true`.** Tanpa itu, website bisa gagal tersambung setelah MySQL dinyalakan ulang.
- Pakai huruf dan angka saja untuk password database. Karakter seperti `@`, `/`, atau `#` merusak `DATABASE_URL`.
- `NEXT_PUBLIC_SITE_URL` tanpa garis miring di akhir.
- `PORT` disesuaikan dengan server. Kalau diubah setelah aplikasi berjalan, jalankan `pm2 restart ecosystem.config.cjs` dan sesuaikan web server.

### 2. Install, isi database, dan build

```bash
pnpm install --frozen-lockfile
pnpm db:deploy      # membuat tabel
pnpm db:seed        # hanya saat pertama kali: akun admin, kategori, artikel, dan pengaturan awal
pnpm build
```

Urutannya penting, karena build membaca isi database. Peringatan "Dynamic filesystem access" saat build boleh diabaikan.

### 3. Jalankan

```bash
npm install -g pm2
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup         # tampilkan perintah agar aplikasi menyala saat server di-restart, lalu jalankan perintah itu
```

Jangan memakai mode cluster atau menambah jumlah proses. Cache halaman disimpan per proses, sehingga perubahan dari admin bisa tidak muncul.

### 4. Periksa

- [ ] Website terbuka lewat domain dengan `https://`.
- [ ] Login di `/admin` berhasil.
- [ ] Tambah satu anggota dengan foto dan suara; anggota itu tampil di halaman Anggota.
- [ ] Ganti password admin di menu **Akun**.

## Setelah kode diperbarui

```bash
pnpm install --frozen-lockfile
pnpm db:deploy
pnpm build && pm2 restart swara
```

Jangan jalankan `pnpm db:seed` lagi.

## Perintah harian

| Perintah | Kegunaan |
| --- | --- |
| `pm2 status` | Melihat apakah aplikasi menyala |
| `pm2 logs swara` | Melihat log dan error |
| `pm2 restart swara` | Menyalakan ulang aplikasi |

Yang perlu dibackup rutin: **database** dan folder **`UPLOAD_DIR`**.

## Kalau ada masalah

| Gejala | Kemungkinan penyebab |
| --- | --- |
| `RSA public key is not available client side` | `?allowPublicKeyRetrieval=true` hilang dari `DATABASE_URL` |
| `Environment variable ... belum diisi` | Ada nilai kosong di `.env` |
| `next: not found` atau `tsx: not found` | `pnpm install` dijalankan dengan `NODE_ENV=production`; ulangi tanpa itu |
| Build berhenti dengan `Killed` | Memori server kurang |
| Upload gagal dengan kode 413 | Batas upload di web server terlalu kecil |
| Login berhasil tetapi kembali ke halaman login | Website dibuka lewat `http://`, bukan `https://` |
| "Terlalu banyak percobaan login" | 5 kali salah password; tunggu 15 menit |
| Link atau sitemap masih memakai alamat lama | Build ulang dan restart setelah mengubah `NEXT_PUBLIC_SITE_URL` |
