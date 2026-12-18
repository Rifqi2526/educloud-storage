-- Jalankan di Supabase Dashboard > SQL Editor sebagai pemilik project.
-- Membuat 5 bucket sesuai nama yang diwajibkan pada soal UAS.
insert into storage.buckets (id, name, public)
values
 ('bucket-akademik','bucket-akademik',true),
 ('bucket-dosen','bucket-dosen',true),
 ('bucket-materi','bucket-materi',true),
 ('bucket-administrasi','bucket-administrasi',true),
 ('bucket-arsip','bucket-arsip',true)
on conflict (id) do update set public = excluded.public;

-- KEBIJAKAN DEMO UAS: akses baca/tulis/hapus untuk anon/public.
-- Cocok hanya untuk simulasi/pengujian tugas, BUKAN data akademik asli.
create policy "UAS public read objects" on storage.objects
for select to anon, authenticated
using (bucket_id in ('bucket-akademik','bucket-dosen','bucket-materi','bucket-administrasi','bucket-arsip'));

create policy "UAS public upload objects" on storage.objects
for insert to anon, authenticated
with check (bucket_id in ('bucket-akademik','bucket-dosen','bucket-materi','bucket-administrasi','bucket-arsip'));

create policy "UAS public delete objects" on storage.objects
for delete to anon, authenticated
using (bucket_id in ('bucket-akademik','bucket-dosen','bucket-materi','bucket-administrasi','bucket-arsip'));

-- Jika policy dengan nama di atas sudah ada, jangan jalankan ulang tanpa menghapus
-- policy lama melalui Dashboard > Authentication > Policies.
