<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

<p align="center">
<a href="https://github.com/laravel/framework/actions"><img src="https://github.com/laravel/framework/workflows/tests/badge.svg" alt="Build Status"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/dt/laravel/framework" alt="Total Downloads"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/v/laravel/framework" alt="Latest Stable Version"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/l/laravel/framework" alt="License"></a>
</p>

## About Laravel

Laravel is a web application framework with expressive, elegant syntax. We believe development must be an enjoyable and creative experience to be truly fulfilling. Laravel takes the pain out of development by easing common tasks used in many web projects, such as:

- [Simple, fast routing engine](https://laravel.com/docs/routing).
- [Powerful dependency injection container](https://laravel.com/docs/container).
- Multiple back-ends for [session](https://laravel.com/docs/session) and [cache](https://laravel.com/docs/cache) storage.
- Expressive, intuitive [database ORM](https://laravel.com/docs/eloquent).
- Database agnostic [schema migrations](https://laravel.com/docs/migrations).
- [Robust background job processing](https://laravel.com/docs/queues).
- [Real-time event broadcasting](https://laravel.com/docs/broadcasting).

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Learning Laravel

Laravel has the most extensive and thorough [documentation](https://laravel.com/docs) and video tutorial library of all modern web application frameworks, making it a breeze to get started with the framework.

In addition, [Laracasts](https://laracasts.com) contains thousands of video tutorials on a range of topics including Laravel, modern PHP, unit testing, and JavaScript. Boost your skills by digging into our comprehensive video library.

You can also watch bite-sized lessons with real-world projects on [Laravel Learn](https://laravel.com/learn), where you will be guided through building a Laravel application from scratch while learning PHP fundamentals.

## Agentic Development

Laravel's predictable structure and conventions make it ideal for AI coding agents like Claude Code, Cursor, and GitHub Copilot. Install [Laravel Boost](https://laravel.com/docs/ai) to supercharge your AI workflow:

```bash
composer require laravel/boost --dev

php artisan boost:install
```

Boost provides your agent 15+ tools and skills that help agents build Laravel applications while following best practices.

## Contributing

Thank you for considering contributing to the Laravel framework! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).

## Admin Katalog DSM

Panel admin produk tersedia di `/dsm-admin` dan tidak ditautkan dari halaman publik. Admin sekarang memakai akun database (tabel `users`) sehingga bisa login, logout, dan reset password. Form produk mendukung nama, deskripsi/detail, serta gambar melalui galeri; pada ponsel tersedia juga tombol kamera belakang. Tombol **Edit gambar** membuka editor foto dengan kotak crop yang bisa digeser dan diubah ukurannya, pilihan rasio, serta rotasi. Hasilnya dipratinjau dan disimpan sesuai tampilan kartu admin.

Untuk akses kamera dari ponsel di server produksi, gunakan HTTPS. Browser akan meminta izin kamera melalui pemilih file perangkat.

### Konfigurasi awal

Isi kredensial admin di `.env`:

```env
DSM_ADMIN_USERNAME=dsmadmin
DSM_ADMIN_EMAIL=admin@domain-anda.com
DSM_ADMIN_PASSWORD=password-awal-yang-kuat
```

Lalu jalankan:

```bash
php artisan config:clear
php artisan migrate --force
php artisan storage:link
```

Migrasi pertama akan membuat tabel `users` + `password_reset_tokens` dan menyalin akun admin dari `.env`. Kalau akun admin ingin dibuat/diubah belakangan:

```bash
php artisan dsm:admin --email=admin@domain-anda.com --name=dsmadmin
```

Perintah di atas membuat password acak dan menampilkannya satu kali. Bisa juga menambahkan `--password=password-baru`.

### Lupa password

Alur untuk admin:

1. Buka `/dsm-admin`, klik **Lupa password?**.
2. Masukkan email admin (`DSM_ADMIN_EMAIL`).
3. Halaman berikutnya menampilkan alamat tujuan, masa berlaku link (60 menit), dan tombol **Kirim ulang email** dengan jeda 60 detik.
4. Buka link di email, isi password baru minimal 8 karakter, lalu login kembali. Link hanya bisa dipakai satu kali.

Jika `MAIL_MAILER=log` (SMTP belum aktif), email **tidak benar-benar dikirim**. Link reset bisa diambil dengan dua cara:

```bash
# Buat link reset baru dari terminal proyek.
# Email admin akan ditanyakan secara interaktif.
php artisan dsm:reset-link

# Atau langsung:
php artisan dsm:reset-link admin@domain-anda.com
```

Cara lain: buka `storage/logs/laravel.log`, lalu cari teks `Reset Password Admin DSM` atau `reset-password`. Halaman lupa password otomatis menampilkan perintah `dsm:reset-link` hanya saat mode log aktif **di lingkungan lokal**. Di produksi, perintah terminal tidak pernah ditampilkan ke pengguna; jika email belum aktif, halaman hanya meminta admin menghubungi pengelola server.

Link reset sengaja **tidak pernah ditampilkan di browser**, karena halaman lupa password dapat diakses siapa pun. Untuk pengalaman pengembangan yang lebih nyaman, gunakan Mailpit/Mailhog sebagai penangkap email lokal. Untuk produksi, wajib gunakan SMTP agar admin benar-benar menerima email.

### Ganti password saat masih login

Admin yang masih bisa masuk dapat memilih **Ubah password** dari header panel. Perubahan meminta password saat ini, password baru minimal 8 karakter, dan konfirmasi password baru. Jika password saat ini sudah lupa, gunakan **Lupa password?** di halaman masuk untuk menerima tautan reset melalui email admin.

### Mengaktifkan email asli (SMTP)

`DSM_ADMIN_EMAIL` adalah alamat **penerima** email reset. Isi dengan email yang benar-benar bisa dibuka admin, misalnya Gmail client, bukan `admin@dsm.local`. `MAIL_USERNAME` adalah akun **pengirim** yang dipakai server. Keduanya boleh berbeda, dan kita **tidak perlu menjalankan mail server sendiri**: pengiriman memakai layanan SMTP seperti Gmail atau Brevo.

#### Opsi 1: Gmail SMTP (tanpa domain)

1. Aktifkan verifikasi 2 langkah di akun Gmail pengirim.
2. Buka **Google Account → Security → App passwords**, lalu buat password aplikasi.
3. Isi `.env`:

```env
DSM_ADMIN_EMAIL=email-client@gmail.com

MAIL_MAILER=smtp
MAIL_SCHEME=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=akun-pengirim@gmail.com
MAIL_PASSWORD=app-password-16-karakter
MAIL_FROM_ADDRESS=akun-pengirim@gmail.com
MAIL_FROM_NAME="DSM Admin"
```

Jangan memakai password login Gmail. `MAIL_FROM_ADDRESS` harus sama dengan akun Gmail pengirim (atau alias yang sudah diverifikasi).

#### Opsi 2: Brevo / Mailjet (kuota gratis, lebih rapi)

Daftar, verifikasi alamat email pengirim (tanpa domain), lalu buat SMTP key. Contoh Brevo:

```env
MAIL_MAILER=smtp
MAIL_SCHEME=smtp
MAIL_HOST=smtp-relay.brevo.com
MAIL_PORT=587
MAIL_USERNAME=akun-brevo@email.com
MAIL_PASSWORD=smtp-key-brevo
MAIL_FROM_ADDRESS=email-pengirim-yang-diverifikasi@email.com
MAIL_FROM_NAME="DSM Admin"
```

#### Tes pengiriman

```bash
php artisan config:clear
php artisan dsm:mail-test email-client@gmail.com
```

Kalau email uji masuk, email reset password juga akan masuk ke inbox yang sama. Jika tidak masuk, cek folder Spam/Promosi, pastikan port 587 terbuka di VPS, dan periksa pesan error dari perintah tes. `APP_URL` juga harus memakai alamat yang bisa dibuka admin (domain atau IP VPS) karena link reset mengikuti `APP_URL`.

### Akses landing page dari admin

- Saat admin sudah login, membuka landing page lewat URL/back akan diarahkan kembali ke `/dsm-admin`.
- Landing page hanya bisa dibuka dari tombol **Buka landing page** di navbar admin. Link tersebut memakai signed URL sementara (30 menit), jadi tidak bisa diakses langsung tanpa login.
- Saat admin sedang melihat landing page, navbar publik otomatis menampilkan menu **Admin Panel** untuk kembali ke dashboard.

### Klasifikasi dan pencarian produk

Panel produk menyediakan tombol **Analisis otomatis** untuk mengusulkan nama baku, kategori, kelompok produk, dan kata kunci dari nama/deskripsi, kamus istilah lokal, nama file gambar, serta petunjuk visual sederhana. Analisis teks memakai kamus lokal terlebih dahulu; jika hasilnya ragu atau ada konflik (misalnya kata isi bercampur kata kemasan, negasi, atau material yang bertentangan), sistem bisa meminta pendapat kedua dari AI gratis. Analisis gambar masih berjalan lokal (warna dan kemiripan gambar); sistem **belum memakai AI Vision/OCR atau menerjemahkan teks yang terlihat pada foto**. Periksa hasil dan koreksi kategori/kelompok secara manual bila perlu. Koreksi manual disimpan agar klasifikasi ulang tidak menimpanya; jika arti nama baku diedit, istilah baru bisa dipelajari oleh kamus.

Setelah migrasi, isi intelijen produk yang sudah ada dengan:

```bash
php artisan dsm:analyze-products --dry-run
php artisan dsm:analyze-products
```

Produk dengan koreksi manual akan dilewati. Gunakan `--force` hanya jika memang ingin menghitung ulang dan menghapus penanda koreksi manual.

### AI kategori gratis (opsional)

AI dipakai hanya sebagai pendapat kedua. Jika semua provider gagal atau kuota habis, analisis tetap memakai hasil lokal dan **tidak menampilkan error** ke admin.

Untuk bentuk wadah umum yang tidak menyebut material (misalnya "Kotak Makan", "Cup Kopi", "Nasi Box"), AI memakai konvensi katalog dan menulis asumsi material di alasan. Hasilnya tetap bisa dikoreksi manual. Bentuk yang benar-benar ambigu tetap diarahkan ke `Lainnya` atau ditandai perlu review.

Isi `.env`:

```env
AI_CATEGORY_ENABLED=true
GEMINI_API_KEYS=key-pertama,key-kedua
# atau satu key per baris di file (dibaca ulang setiap request):
# GEMINI_KEYS_FILE=storage/app/ai/gemini-keys.txt
```

Key yang kena `429`/kuota akan di-cooldown otomatis, lalu sistem pindah ke key berikutnya dan provider berikutnya:

```env
AI_PROVIDER_ORDER=gemini,groq,openrouter,ollama
```

Groq, OpenRouter, dan Ollama bersifat opsional. Ollama bisa dipakai tanpa API key jika sudah berjalan di server:

```env
OLLAMA_ENABLED=true
OLLAMA_MODELS=qwen2.5:3b-instruct
```

Perintah bantuan:

```bash
# Lihat status key, cooldown, dan model.
php artisan ai:keys

# Reset cooldown setelah key diperbaiki/diganti.
php artisan ai:keys --reset

# Analisis ulang produk dengan AI untuk kasus yang ragu (memakai kuota).
php artisan dsm:analyze-products --ai
```

Catatan penting: sistem **tidak membuat API key baru secara otomatis** (itu melanggar ToS Google). Yang bisa dilakukan otomatis adalah rotasi ke key yang sudah terdaftar, cooldown saat kuota habis, dan pembacaan ulang file key tanpa restart. Tambahkan key baru ke `.env`/file key jika ingin memperbesar kuota.

Catatan keamanan: jangan commit `.env`, gunakan password admin yang kuat, dan di produksi set `APP_DEBUG=false`, `APP_ENV=production`, serta `APP_URL` sesuai domain/IP VPS agar link reset password mengarah ke alamat yang benar.
