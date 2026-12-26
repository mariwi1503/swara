# SWARA Kota Batam

Website dan panel admin Solidaritas Pembawa Acara Kota Batam. Dibuat dengan Next.js, Prisma, dan MySQL.

## Menjalankan di komputer lokal

1. Salin `.env.example` ke `.env`, lalu isi semua nilainya.
2. Buat database MySQL kosong sesuai `DATABASE_URL`.
3. Jalankan:

```bash
pnpm install
pnpm db:deploy   # membuat tabel
pnpm db:seed     # mengisi admin, kategori, skill, artikel, dan pengaturan awal
pnpm dev
```

Website ada di http://localhost:3000 dan panel admin di http://localhost:3000/admin.

## Production

```bash
pnpm install
pnpm db:deploy
pnpm db:seed     # hanya saat pertama kali
pnpm build
pnpm start
```

- Database harus bisa diakses saat build, karena halaman publik dirender dari isinya.
- `NEXT_PUBLIC_SITE_URL` dibaca saat build. Build ulang setelah mengubahnya.
- Simpan folder `UPLOAD_DIR` di tempat yang tidak terhapus saat deploy, dan backup bersama database.

## Perintah lain

| Perintah | Kegunaan |
| --- | --- |
| `pnpm db:migrate` | Membuat migrasi baru setelah mengubah `prisma/schema.prisma` (lokal saja) |
| `pnpm db:studio` | Melihat isi database |
| `pnpm uploads:clean` | Menampilkan file upload yang tidak terpakai; tambahkan `--delete` untuk menghapusnya |
| `pnpm lint` | Memeriksa kode |
