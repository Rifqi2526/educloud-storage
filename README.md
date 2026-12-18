# EduCloud Storage — Project UAS Cloud Computing

Aplikasi web simulasi object/bucket storage untuk institusi pendidikan. Frontend: HTML, CSS, JavaScript. Penyimpanan file: Supabase Storage. Hosting frontend: Vercel.

## Fitur
- 5 bucket sesuai nama pada soal.
- Struktur folder berbasis object prefix.
- Upload melalui tombol atau drag-and-drop (PDF, DOCX, XLSX, JPG/JPEG).
- Daftar isi bucket, pencarian nama file/folder, unduh, hapus file/folder.
- Tampilan responsif.

## A. Siapkan Supabase
1. Buat project di https://supabase.com/ lalu buka project.
2. Masuk ke SQL Editor, buat query baru, tempel seluruh isi `supabase-setup.sql`, lalu Run.
3. Pastikan kelima bucket tampil di Storage.
4. Buka Project Settings > API. Salin Project URL dan `anon`/publishable key.
5. Buka `app.js`, ganti:
   - `ISI_SUPABASE_PROJECT_URL` dengan Project URL.
   - `ISI_SUPABASE_ANON_KEY` dengan anon/public key.
6. Simpan file.

Catatan: SQL memberikan akses baca, upload, dan hapus publik untuk kebutuhan demonstrasi UAS. Jangan simpan data mahasiswa/dosen sungguhan atau dokumen rahasia pada konfigurasi demo ini. Untuk produksi perlu login, kebijakan RLS per pengguna/role, dan pembatasan akses.

## B. Jalankan lokal
Cara termudah: buka folder ini di VS Code, pasang ekstensi Live Server, klik kanan `index.html` > Open with Live Server. Alternatif: jalankan server statis lokal dari folder project.

## C. Folder
Folder di object storage dibuat sebagai prefix. Tombol Folder Baru membuat marker `.folder` agar folder kosong tetap terlihat. Folder yang berisi file akan tampil sebagai folder berdasarkan prefix dari Supabase.

## D. Upload minimal 3 file per bucket
Buka setiap bucket dan unggah setidaknya 3 dokumen contoh dengan format PDF, DOCX, XLSX, atau JPG ke folder yang sesuai. Gunakan dokumen dummy/contoh, bukan data pribadi nyata. Pastikan file terlihat di daftar setelah upload.

## E. Deploy publik dengan Vercel
1. Buat repository GitHub baru dan upload semua file project (index.html, style.css, app.js, supabase-setup.sql, README.md).
2. Login ke https://vercel.com/ dengan GitHub.
3. Add New > Project, pilih repository.
4. Framework Preset: Other. Build Command dan Output Directory dapat dikosongkan (atau output directory `.`).
5. Klik Deploy. Setelah selesai, buka domain `.vercel.app` yang diberikan.
6. Uji akses dari browser lain/incognito dan uji upload/search.

## F. Pengujian UAS
- Bucket: pastikan 5 nama bucket muncul di sidebar.
- Folder: buat minimal 3 folder di masing-masing bucket (ikuti contoh di laporan).
- Upload: minimal 3 file per bucket = minimal 15 file keseluruhan.
- Search: cari sebagian nama file, pastikan hasil sesuai.
- Delete: hapus file dummy dan pastikan hilang.
- Publik: buka URL Vercel dari perangkat/browser lain.

## G. Struktur
- `index.html`: struktur halaman.
- `style.css`: tampilan responsif.
- `app.js`: koneksi Supabase dan fungsi bucket.
- `supabase-setup.sql`: membuat bucket dan policy akses.
- `DOKUMENTASI_UAS.pdf`: kerangka dokumentasi; tambahkan screenshot hasil aktual.

## Penting
Aplikasi tidak dapat benar-benar terhubung ke cloud sebelum URL dan anon key Supabase diisi, SQL dijalankan, dan deployment dilakukan. Jangan menulis bahwa deploy/upload berhasil sebelum kamu menguji URL dan bukti aktual.
