# Sistem Pemesanan Baju SSI Bikers Community

Satu halaman web berisi **Dashboard**, **Form Pemesanan Baju**, dan **Form Listing Tour**. Saat dibuka, pengguna langsung masuk ke dashboard. Menu di bagian atas membawa pengguna ke kedua form. Logo SSI Bikers Community ada di kiri atas navigasi dan menjadi logo tab browser (favicon).

| File | Fungsi |
|---|---|
| `index.html` | Halaman tunggal: dashboard (halaman awal) dan form pemesanan |
| `Code.gs` | Backend Google Apps Script: baca data master, simpan pesanan, simpan bukti pembayaran ke Drive |

Alamat halaman (satu domain, tiga tampilan): `/` atau `/#dashboard` untuk dashboard, `/#form` untuk form pemesanan baju, `/#tour` untuk form listing tour.

```
index.html ──POST──▶ Apps Script ──▶ sheet "Pesanan" + folder Drive "SSI Bikers Bukti Pembayaran"
   │  (form)               │
   │  ◀── GET master ──────┘  (sheet "Master": Nama dan NPP)
   └─ (dashboard) GET tiap 10 detik ──▶ Apps Script ──▶ sheet "Pesanan"
```

## Fitur

**Form**
- Desain baju tampil di bawah header.
- NPP diketik manual. Setelah NPP cocok dengan data master, **Nama terisi otomatis** (tidak bisa diketik).
- Ukuran baju XS sampai 5XL (lebar dada, panjang badan, panjang lengan tampil saat dipilih, plus tabel panduan ukuran).
- No WhatsApp (contoh `081234567890`, juga bisa `62...` atau `+62...`).
- Status Pembayaran **Sudah** atau **Belum**. Jika **Sudah**, kolom **Upload Bukti Pembayaran** muncul dan wajib diisi (semua format file, maksimal 15 MB). Jika **Belum**, kolom itu tidak ditampilkan.
- Satu NPP hanya punya satu pesanan, yang bisa berisi **1 sampai 10 baju** (tombol **+ Tambah Pesanan**). Setiap baju punya pilihan **Dewasa** atau **Anak** beserta ukurannya.
- Satu pesanan tampil sebagai **satu baris** di dashboard (dengan jumlah baju) dan di sheet `Pesanan`; ukuran disusun ke bawah dalam satu sel. Total dan rekap di dashboard dihitung per baju. Status dan bukti pembayaran berlaku untuk seluruh baju dalam pesanan.
- Pesanan yang belum lunas bisa diedit untuk menambah, mengubah, atau menghapus baju.

**Ukuran anak (cm, toleransi 1–2 cm)**

| Ukuran | Umur | Lebar dada (LD) | Panjang badan (PB) |
|---|---|---|---|
| Anak S | 1–2 tahun | 29 | 41 |
| Anak M | 3–4 tahun | 32 | 45 |
| Anak L | 5–6 tahun | 34 | 48 |
| Anak XL | 7–8 tahun | 37 | 52 |
| Anak XXL | 9–10 tahun | 40 | 55 |

Setelah memperbarui `Code.gs`, jalankan `setup` sekali (menghapus dropdown Ukuran dan menggabungkan baris lama ber-NPP sama, dengan cadangan `Pesanan_Backup_...`), deploy **New version**, lalu unggah `index.html` terbaru.

**Dashboard**
- Kolom: Waktu Pemesan, NPP, Nama, Ukuran, Jumlah, Status Pembayaran, Aksi.
- Tombol **Edit** hanya muncul jika status **Belum**. Klik Edit membuka form yang sudah terisi NPP, Nama, ukuran, dan status sebelumnya.
- Jika status **Sudah**, tombol Edit tidak ditampilkan dan pesanan tidak bisa diubah lagi lewat form.
- Ringkasan angka (total, sudah bayar, belum bayar), rekap jumlah per ukuran, pencarian NPP/nama, filter ukuran dan status. Diperbarui otomatis tiap 10 detik.

**Aturan edit**
- Mengetik NPP yang sudah punya pesanan **Belum** di form otomatis membuka mode edit (sama seperti klik Edit di dashboard). Tombol berubah menjadi **Simpan Perubahan**.
- Mengetik NPP yang pesanannya sudah **Sudah** menampilkan pemberitahuan bahwa pesanan sudah lunas dan tidak bisa diubah. Server juga menolaknya.
- No WhatsApp pada mode edit tampil disamarkan (contoh `••••••••7890`). Biarkan jika tidak ingin mengganti, atau ketik nomor baru.

## Form Listing Tour

- Isian: **NPP** (diketik manual, Nama terisi otomatis dari data master), **Nama**, **No WhatsApp**, dan **Email**.
- Satu NPP satu pendaftaran. Jika NPP yang sama mengisi lagi, data sebelumnya dimuat dan tombol berubah menjadi **Simpan Perubahan**. Tidak ada baris ganda.
- No WhatsApp dan Email pada pengisian ulang tampil disamarkan. Biarkan jika tidak ingin mengganti, atau ketik yang baru.
- Data tersimpan di sheet **`ListingTour`**.
- **Dashboard** tab Listing Tour menampilkan Total pendaftar, pencarian, serta kolom Waktu, NPP, dan Nama. No WhatsApp dan Email tidak ditampilkan.
- Jika sebelumnya memakai kolom Keterangan, `setup` menyimpan salinan sheet `ListingTour_Backup_...` lalu mengosongkan kolom E untuk diisi Email.

## Mengaktifkan / menonaktifkan Form Tour

Di sheet **`ListingTour`**, sel **I1** berisi checkbox **Form Tour Aktif?** (keterangannya tampil di J1).

- **Dicentang (Aktif):** form tour tampil seperti biasa.
- **Tidak dicentang (Tidak Aktif):** form diganti tulisan bergerak **Coming Soon**, dan server menolak pengiriman.

Halaman yang sedang terbuka mengikuti perubahan dalam sekitar 10 detik. Checkbox dibuat dengan menjalankan `setup`, lalu deploy **New version**.

## Yang dibutuhkan

- Akun Google (pemilik spreadsheet dan folder bukti pembayaran)
- File data pegawai Excel (kolom: Nama, NPP, Departemen, Unit, Lokasi)
- Hosting untuk satu file HTML (Vercel, Netlify, GitHub Pages, atau server perusahaan)

---

## Langkah 1. Siapkan Spreadsheet dan sheet Master

1. Buat **Google Spreadsheet baru** (misalnya `SSI Bikers Pesanan Baju`).
2. Ganti nama sheet pertama menjadi **`Master`**.
3. Tempel isi file Excel data pegawai (termasuk baris judul) mulai dari sel **A1**. Urutan kolom: `Nama | NPP | Departemen | Unit | Lokasi`. Hanya kolom Nama dan NPP yang dipakai.

## Langkah 2. Pasang backend (Apps Script)

1. Di spreadsheet, klik **Extensions > Apps Script**.
2. Hapus kode bawaan, tempel seluruh isi `Code.gs`, lalu simpan.

## Langkah 3. Jalankan setup

1. Pilih fungsi **`setup`** di dropdown atas editor, klik **Run**.
2. Saat muncul **Authorization required**, klik **Review permissions**, pilih akun Anda, lalu **Advanced > Go to ... (unsafe) > Allow**. Peringatan ini normal untuk script buatan sendiri.
3. Sheet **`Pesanan`** terbentuk dengan kolom:

| Kolom | Isi |
|---|---|
| Waktu Pemesan | Waktu pesanan pertama dibuat |
| NPP, Nama | Dari data master |
| Ukuran | XS sampai 5XL, atau Anak S sampai Anak XXL |
| No WhatsApp | Nomor yang diisi pemesan |
| Status Pembayaran | `Belum` atau `Sudah` (dropdown, admin bisa mengubahnya langsung di sheet) |
| Bukti Pembayaran | Link file di Google Drive (kosong jika Belum) |
| Terakhir Diubah | Waktu perubahan terakhir |

Fungsi `setup` juga membuat sheet **`ListingTour`** dengan kolom:

| Kolom | Isi |
|---|---|
| Waktu Daftar | Waktu pertama kali mendaftar |
| NPP, Nama | Dari data master |
| No WhatsApp | Nomor yang diisi pendaftar |
| Email | Email yang diisi pendaftar |
| Terakhir Diubah | Waktu perubahan terakhir |

> Fungsi `doGet`, `doPost`, `cariPegawai`, `simpanBukti`, `daftarTour`, dan `tourProses` dipanggil otomatis oleh sistem. Jangan dijalankan lewat tombol Run.

## Langkah 4. Deploy sebagai Web App

1. Klik **Deploy > New deployment**.
2. Klik ikon roda gigi di samping "Select type", pilih **Web app**.
3. Isi: Execute as **Me**, Who has access **Anyone**.
4. Klik **Deploy**, lalu **salin Web app URL** (berakhiran `/exec`).

## Langkah 5. Masukkan URL ke index.html

Buka `index.html` dengan editor teks, cari baris ini di bagian `<script>`:

```js
const API="GANTI_DENGAN_URL_WEB_APP";
```

Ganti dengan URL dari Langkah 4, misalnya `const API="https://script.google.com/macros/s/AKfycb.../exec";`. Hanya satu URL, dipakai oleh dashboard dan form.

## Langkah 6. Hosting

Unggah `index.html` langsung di root proyek (bukan di dalam folder).

- **Vercel:** buat proyek baru, unggah `index.html`, lalu deploy.
- **Netlify:** buka https://app.netlify.com/drop dan seret filenya.
- **GitHub Pages:** unggah ke repository, aktifkan Pages.
- **Server perusahaan:** salin ke folder web.

Navigasi memakai tanda `#`, jadi tidak perlu pengaturan khusus di server. Logo SBC otomatis menjadi ikon tab browser setelah deploy.

## Langkah 7. Uji coba

1. Buka alamat situs. Dashboard tampil lebih dulu.
2. Klik **Form Pemesanan** di menu atas.
3. Ketik NPP. Pastikan Nama terisi otomatis. Pilih ukuran, isi No WhatsApp.
4. Pilih **Belum**, lalu **Kirim Pesanan**. Cek dashboard: pesanan tampil dengan tombol **Edit**.
5. Klik **Edit**, ganti status ke **Sudah**, unggah bukti pembayaran, lalu **Simpan Perubahan**.
6. Cek dashboard: status berubah menjadi **Sudah** dan tombol Edit hilang. Cek sheet `Pesanan` dan folder Drive **SSI Bikers Bukti Pembayaran**.

7. Klik **Form Listing Tour** di menu atas. Ketik NPP, isi No WhatsApp dan Email, lalu **Kirim Pengajuan**.
8. Buka Dashboard, pilih tab **Listing Tour**. Pendaftar tadi tampil. Cek juga sheet `ListingTour`.

## Penggunaan harian (admin)

- Pantau pesanan di dashboard atau sheet `Pesanan`.
- Rekap ukuran di dashboard membantu menghitung jumlah produksi per ukuran.
- Daftar peserta tour bisa dilihat di tab **Listing Tour** pada dashboard atau di sheet `ListingTour`.
- Jika pembayaran dikonfirmasi tanpa bukti di form, ubah kolom **Status Pembayaran** di sheet menjadi `Sudah`. Tombol Edit di dashboard otomatis hilang.
- Jika perlu membatalkan atau mengulang pesanan, hapus barisnya di sheet `Pesanan`.

## Memperbarui data master

Edit langsung sheet `Master` (tambah, hapus, atau ubah pegawai). Form membaca data terbaru setiap kali halaman dibuka. Urutan kolom dan baris judul jangan diubah.

## Mengubah kode backend

**Jika Anda sudah memakai versi sebelumnya (hanya pemesanan baju)**, untuk menambahkan Listing Tour: tempel `Code.gs` terbaru, jalankan fungsi `setup` sekali lagi (sheet `Pesanan` tidak terhapus, hanya sheet `ListingTour` yang ditambahkan), lalu deploy versi baru seperti langkah di bawah. Setelah itu ganti `index.html` di hosting.

Setelah mengedit `Code.gs`, perubahan tidak otomatis aktif:

1. **Deploy > Manage deployments**
2. Klik ikon pensil pada deployment yang ada
3. Pada Version pilih **New version**, lalu **Deploy**

URL tidak berubah. Jangan memakai "New deployment" karena akan menghasilkan URL baru.

## Pemecahan masalah

| Gejala | Penyebab dan solusi |
|---|---|
| Dashboard "Gagal memuat data" | URL salah, deployment belum "Anyone", atau sheet `Pesanan` belum dibuat (jalankan `setup`) |
| "Data master belum termuat" | URL salah atau sheet `Master` belum ada |
| "NPP tidak ditemukan di data master" | NPP salah ketik, atau belum ada di sheet `Master` |
| "Gagal mengirim" | Cek izin (Langkah 3), file bukti lebih dari 15 MB, atau deployment belum diperbarui |
| Halaman 404 di Vercel | File harus bernama `index.html` dan berada di root proyek |
| Tab Listing Tour di dashboard "Gagal memuat data", atau form tour gagal mengirim | Backend belum diperbarui. Tempel `Code.gs` terbaru, jalankan `setup`, lalu **Deploy > Manage deployments > New version** |
| Link bukti di sheet tidak bisa dibuka orang lain | File ada di Drive pemilik. Bagikan folder **SSI Bikers Bukti Pembayaran** ke admin |
| Error `TypeError` saat menjalankan fungsi selain `setup` di editor | Fungsi itu hanya dipanggil otomatis oleh sistem |

## Catatan keamanan dan batasan

- Halaman tidak memakai login. Siapa pun yang tahu alamatnya bisa membuka dashboard dan form, dan form memuat daftar Nama dan NPP dari sheet `Master` agar nama bisa terisi otomatis. Jika perlu, taruh di jaringan internal atau di belakang login perusahaan.
- Dashboard tidak menampilkan No WhatsApp maupun link bukti pembayaran. Pada mode edit, No WhatsApp hanya tampil disamarkan.
- Karena tanpa login, siapa pun yang mengetik NPP orang lain yang statusnya Belum dapat mengubah pesanan tersebut, dan siapa pun yang mengetik NPP orang lain di Form Listing Tour dapat mengubah No WhatsApp dan Email orang itu. Admin dapat memeriksa kolom Terakhir Diubah di kedua sheet.
- Ukuran file bukti dibatasi 15 MB (ubah angka `15e6` di `index.html` bila perlu; batas Apps Script sekitar 50 MB).
- "Realtime" berarti pembaruan otomatis tiap 10 detik (ubah angka `10000` di bagian akhir `index.html`).
- Huruf Sora dan Plus Jakarta Sans dimuat dari Google Fonts. Tanpa internet, tampilan memakai huruf bawaan sistem.
