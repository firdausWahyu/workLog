# workLog - Fitur Aplikasi

## Ringkasan Singkat

**workLog** adalah aplikasi mobile untuk mencatat, menghitung, merangkum, dan melaporkan aktivitas kerja harian. Aplikasi ini membantu pengguna memperoleh gambaran waktu kerja, pendapatan, bonus, denda, serta pajak dalam periode tertentu melalui tampilan kalender yang mudah dipahami.

Aplikasi dibangun dengan **Expo dan React Native**, mendukung Android, iOS, dan tampilan web. Data log disimpan lokal pada perangkat berdasarkan akun pengguna, sementara autentikasi dan token push menggunakan Supabase.

---

## Masalah yang Diselesaikan

- Pencatatan jam kerja masih dilakukan manual atau tidak terorganisir.
- Sulit menghitung pendapatan berdasarkan durasi kerja atau kuantitas pekerjaan.
- Bonus, denda, dan pajak perlu dihitung secara terpisah.
- Data kerja sulit dirangkum berdasarkan hari, minggu, bulan, tahun, atau rentang khusus.
- Pekerjaan dengan durasi panjang, banyak hari, atau satuan berbeda memerlukan pencatatan yang fleksibel.
- Pengguna membutuhkan laporan yang dapat dibagikan sebagai teks atau disimpan sebagai file Excel.

---

## Sasaran Pengguna

- Pekerja lepas dan freelancer.
- Pegawai dengan log kerja harian.
- Pekerja proyek berbasis waktu atau kuantitas.
- Pengusaha kecil yang perlu mencatat pekerjaan dan pendapatan.
- Pengguna yang ingin melihat riwayat kerja dalam bentuk kalender.

---

## Fitur Utama

### 1. Autentikasi Pengguna

- Masuk menggunakan email dan password.
- Pendaftaran akun baru.
- Konfirmasi pendaftaran melalui email, jika diaktifkan oleh penyedia autentikasi.
- Melindungi layar aplikasi agar hanya pengguna yang sudah masuk dapat mengakses data.
- Menu ganti pengguna untuk keluar dari akun saat ini.
- Otentikasi dikelola oleh Supabase Auth.

**Nilai bagi pengguna:** setiap pengguna memiliki pemisahan data log dan pengaturan berdasarkan akun.

---

### 2. Kalender Aktivitas Kerja

- Menampilkan kalender bulanan.
- Navigasi ke bulan sebelumnya dan bulan berikutnya.
- Menandai tanggal hari ini.
- Memilih tanggal untuk melihat log pada tanggal tersebut.
- Memberi warna pada tanggal berdasarkan log pekerjaan.
- Menampilkan ringkasan singkat pekerjaan pada tanggal yang dipilih.
- Menampilkan daftar hari libur nasional pada bulan yang sedang dibuka.
- Mendukung data hari libur Indonesia melalui API Nager.Date.

**Nilai bagi pengguna:** riwayat kerja dapat dilihat secara cepat, visual, dan terstruktur.

---

### 3. Penambahan dan Pengeditan Log Kerja

- Menambah log untuk satu tanggal.
- Menambah log yang sama untuk rentang beberapa hari.
- Membatasi pembuatan log rentang maksimal 31 hari.
- Mengubah atau menghapus log yang sudah tersimpan.
- Menambahkan nama pekerjaan secara khusus.
- Menambah beberapa pekerjaan dalam satu entri.
- Menghapus pekerjaan dari entri yang belum disimpan.
- Menyediakan formulir catatan untuk informasi tambahan.

**Nilai bagi pengguna:** satu entri dapat merepresentasikan pekerjaan dengan beberapa jenis tugas.

---

### 4. Perhitungan Berdasarkan Waktu

- Menghitung pekerjaan berdasarkan jam dan menit.
- Mendukung durasi dalam format `jam:menit`, misalnya `08:30`.
- Mendukung durasi dalam satuan menit.
- Memasukkan tarif per jam atau tarif per menit.
- Menampilkan perkiraan pendapatan sebelum log disimpan.
- Mengubah durasi dan tarif setiap pekerjaan secara terpisah.

**Contoh:**

- Bekerja 8 jam dengan tarif Rp50.000 per jam.
- Bekerja 90 menit dengan tarif Rp1.000 per menit.

---

### 5. Perhitungan Berdasarkan Kuantitas

- Menghitung pekerjaan berdasarkan jumlah hasil.
- Satuan standar tersedia, seperti kilogram, ton, unit, buah, pcs, karung, liter, dan hektare.
- Mendukung satuan kustom sesuai jenis pekerjaan.
- Memasukkan kuantitas dan tarif per satuan.
- Menampilkan perkiraan pendapatan sebelum log disimpan.

**Contoh:**

- 25 kilogram dengan tarif Rp20.000 per kilogram.
- 100 pcs dengan tarif Rp5.000 per pcs.

**Nilai bagi pengguna:** aplikasi tidak hanya cocok untuk pekerjaan berbasis waktu, tetapi juga pekerjaan berbasis produksi atau hasil.

---

### 6. Bonus, Denda, dan Catatan

- Menambahkan bonus pada log kerja.
- Menambahkan denda atau potongan pada log kerja.
- Menulis catatan untuk menjelaskan detail pekerjaan.
- Menggabungkan bonus dan denda secara otomatis dalam perhitungan pendapatan bersih.

**Rumus pendapatan:**

`Pendapatan Bersih = Pendapatan Pekerjaan + Bonus - Denda`

---

### 7. Warna Penanda Kalender

- Pemilihan warna untuk setiap log.
- Warna akan ditampilkan pada tanggal terkait di kalender.
- Memudahkan pengguna membedakan jenis atau kategori aktivitas secara visual.

---

### 8. Ringkasan Pendapatan dan Aktivitas

- Ringkasan bulan berjalan.
- Ringkasan berdasarkan rentang tanggal khusus.
- Menampilkan total hari dengan log.
- Menampilkan total durasi dalam format jam dan menit.
- Menampilkan total pendapatan.
- Menampilkan pendapatan selama tahun berjalan.
- Menampilkan pajak berdasarkan tarif yang telah dikonfigurasi.
- Menampilkan bonus dan denda dalam data ringkasan.

**Nilai bagi pengguna:** pengguna dapat mengevaluasi produktivitas dan pendapatan tanpa menghitung manual.

---

### 9. Pengaturan Tarif Pajak

- Mengatur persentase pajak dari 0 sampai 100 persen.
- Menggunakan tarif pajak pada ringkasan dan laporan.
- Menyimpan pengaturan secara terpisah berdasarkan akun pengguna.
- Pajak dihitung dari pendapatan bersih.

**Contoh:**

- Pendapatan: Rp1.000.000
- Tarif pajak: 10%
- Nilai pajak: Rp100.000

---

### 10. Pengingat Harian

- Mengaktifkan atau menonaktifkan pengingat harian.
- Memilih waktu pengingat.
- Mengubah jadwal pengingat secara otomatis ketika waktu diperbarui.
- Menjalankan pengujian notifikasi lokal.
- Membuka Ringkasan atau tambah log ketika notifikasi diketuk.
- Memanfaatkan channel notifikasi khusus pada Android.

**Nilai bagi pengguna:** membantu pengguna tidak lupa mencatat aktivitas kerja setiap hari.

---

### 11. Push Notification

- Mendapatkan atau memperbarui push token pada perangkat.
- Menyimpan push token ke Supabase.
- Mendukung penghapusan push token.
- Memberikan penanganan khusus agar push Android jarak jauh menggunakan development build, bukan Expo Go.

---

### 12. Laporan Teks

- Memilih rentang:
  - Minggu ini.
  - Minggu lalu.
  - Bulan ini.
  - Bulan lalu.
  - Tahun ini.
  - Rentang tanggal khusus.
- Memilih informasi yang ingin ditampilkan.
- Membuat catatan laporan berisi tanggal, jam, pendapatan, pajak, bonus, dan denda.
- Membagikan catatan laporan melalui fitur share bawaan perangkat.

**Informasi yang dapat dipilih:**

- Jam.
- Pendapatan.
- Bonus.
- Denda.
- Total jam.
- Total pendapatan.
- Pajak.

---

### 13. Unduh dan Ekspor Excel

- Mengekspor laporan ke format `.xlsx`.
- Menyimpan data berdasarkan rentang dan kolom yang dipilih.
- Menampilkan data harian beserta total laporan.
- Android membuka pemilihan folder penyimpanan dan menyimpan file langsung ke folder pilihan.
- iOS menyimpan file ke folder Documents agar dapat diakses dari aplikasi Files.
- Tidak menggunakan share sheet pada proses unduh; pengguna benar-benar menyimpan file ke perangkat.

**Nama file:**

`laporan-workLog-[timestamp].xlsx`

---

### 14. Tema Terang dan Gelap

- Mengikuti tema sistem saat pertama kali dibuka.
- Menyediakan opsi ganti tema manual.
- Menggunakan warna utama, latar, teks, dan status yang konsisten.
- Mendukung antarmuka terang dan gelap.

---

### 15. Feedback Sentuh dan Status Interaksi

- Menggunakan haptic feedback untuk navigasi dan aksi penting.
- Menampilkan loading saat menyimpan atau mengekspor data.
- Menampilkan pesan error, sukses, dan konfirmasi.
- Menyediakan konfirmasi sebelum menghapus satu log atau seluruh log dalam satu bulan.

---

## Alur Penggunaan Utama

1. Pengguna membuka aplikasi dan masuk atau mendaftar.
2. Pengguna memilih tanggal pada kalender.
3. Pengguna menekan tombol tambah untuk membuat log kerja.
4. Pengguna memasukkan nama pekerjaan, durasi atau kuantitas, tarif, bonus, denda, dan catatan.
5. Aplikasi menghitung perkiraan pendapatan secara otomatis.
6. Pengguna menyimpan log.
7. Tanggal terkait ditandai pada kalender.
8. Pengguna membuka Ringkasan untuk melihat total dan pendapatan periode tertentu.
9. Pengguna membuka Laporan untuk membuat catatan atau mengunduh file Excel.
10. Pengguna mengatur tema, pajak, dan pengingat pada menu Pengaturan.

---

## Penyimpanan dan Integrasi

### Autentikasi

- Supabase Auth untuk registrasi, login, sesi, dan logout.

### Penyimpanan Aplikasi

- AsyncStorage menyimpan log kerja berdasarkan ID pengguna.
- AsyncStorage menyimpan pengaturan pengguna berdasarkan ID pengguna.
- Data log mendukung pembaruan dan penghapusan secara soft delete.

### Layanan Pihak Ketiga

- Supabase sebagai autentikasi dan penyimpanan push token.
- Nager.Date API untuk hari libur Indonesia.
- Expo Notifications untuk pengingat dan push notification.
- Expo Location tersedia sebagai dukungan teknis, meskipun antarmuka fitur lokasi belum menjadi alur utama.

### Penyimpanan File

- Expo FileSystem untuk penyimpan dan penyiapan file Excel.
- Storage Access Framework Android untuk pemilihan folder.
- Folder Documents iOS dan aplikasi Files.
- SheetJS/XLSX untuk pembuatan workbook `.xlsx`.

---

## Teknologi yang Digunakan

- Expo SDK 58.
- React Native 0.88.
- React 19.
- Expo Router untuk navigasi berbasis file.
- TypeScript.
- Supabase.
- AsyncStorage.
- Expo Notifications.
- Expo FileSystem.
- SheetJS/XLSX.
- Ionicons.
- React Native Safe Area Context.
- React Native Gesture Handler.
- React Native Reanimated.

---

## Keunggulan Aplikasi

- Fleksibel untuk pekerjaan berbasis waktu maupun kuantitas.
- Tampilan kalender mempermudah pencarian riwayat harian.
- Perhitungan pendapatan dilakukan otomatis.
- Mendukung beberapa pekerjaan dalam satu entri.
- Mendukung bonus, denda, pajak, dan catatan.
- Menyediakan ringkasan periode mingguan, bulanan, tahunan, dan khusus.
- Menyediakan laporan teks dan Excel.
- Memiliki pengingat harian.
- Mendukung tema terang dan gelap.
- Menyimpan file Excel secara langsung, bukan sekadar membagikannya.

---

## Potensi Pengembangan Selanjutnya

- Sinkronisasi log kerja penuh ke cloud.
- Penyimpanan lampiran atau bukti pekerjaan.
- Grafik tren pendapatan dan jam kerja.
- Ekspor PDF.
- Filter pekerjaan berdasarkan kategori.
- Lokasi kerja yang ditampilkan pada log.
- Dashboard statistik tahunan.
- Backup dan restore data.
- Statistik pendapatan per pekerjaan.
- Pengingat berdasarkan jadwal proyek.
- Dukungan multi-bahasa.

---

## Usulan Struktur Slide Presentasi

1. **Judul** - workLog: Pencatat Jam Kerja dan Pendapatan.
2. **Latar Belakang** - kesulitan pencatatan kerja manual.
3. **Solusi** - pengelolaan aktivitas kerja dalam satu aplikasi.
4. **Target Pengguna** - freelancer, pegawai, pekerja proyek, dan UMKM.
5. **Demo Autentikasi** - daftar, masuk, dan ganti pengguna.
6. **Fitur Kalender** - navigasi bulan, pemilihan tanggal, hari libur, dan warna log.
7. **Fitur Input Log** - waktu, kuantitas, beberapa pekerjaan, bonus, dan denda.
8. **Perhitungan Otomatis** - contoh perhitungan pendapatan dan pajak.
9. **Ringkasan** - statistik harian, bulanan, tahunan, dan rentang khusus.
10. **Laporan** - catatan teks dan unduh Excel.
11. **Pengaturan** - tema, tarif pajak, dan pengingat harian.
12. **Arsitektur dan Teknologi** - Expo, React Native, Supabase, AsyncStorage, Excel.
13. **Alur Pengguna** - dari login hingga unduh laporan.
14. **Keunggulan** - fleksibel, otomatis, visual, dan terstruktur.
15. **Pengembangan Selanjutnya** - cloud sync, grafik, PDF, dan backup.
16. **Penutup** - manfaat dan ajakan demo aplikasi.