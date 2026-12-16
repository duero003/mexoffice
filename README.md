# mexoffice v0.1

Kantor virtual isometrik yang jalan lokal di komputermu. Saat pertama dibuka, kantornya **kosong**: belum ada karyawan, tugas, notulen, atau catatan. Kamu yang memilih karakter, memberi nama, dan menulis jobdesk-nya sesuai pekerjaanmu.

English version: [README.en.md](README.en.md)

## Isi v0.1

- Kantor isometrik lengkap dengan area kerja, lab, robotik, ruang meeting, ruang kontrol, server, atrium, studio, lounge, dan ruang rapat.
- Sayap belakang berisi tempat ibadah universal, gym, kolam renang, dan taman rooftop.
- Interior kamera 360° untuk ruangan.
- Siklus siang-malam mengikuti jam asli.
- Pustaka berisi Robot Muse dan tujuh karakter lain, semuanya tanpa nama karyawan dan tanpa jobdesk bawaan.
- Upload karakter karyawan atau karaktermu sendiri.
- Karyawan bisa diajak ngobrol, diberi tugas teks, dan ikut rapat sesuai jobdesk yang kamu tulis.
- Papan catatan, papan tugas, dan notulen rapat tersimpan lokal.
- Provider langsung: **OpenAI, Anthropic, Gemini, dan OpenRouter**.
- Rekam tur kantor atau satu ruangan, maksimal 90 detik, dengan target hasil di bawah 25 MB.
- Tempat ibadah bisa dipilih menjadi masjid, gereja, klenteng, pura, vihara, atau ruang tenang. Untuk masjid, jadwal sholat dihitung dari kota yang dipilih.

## Cara menjalankan

Syarat:

- Node.js 18 atau lebih baru.
- Browser modern. Interior 360° dan rekam tur membutuhkan WebGL/MediaRecorder; Chrome atau Safari terbaru disarankan.

Bundle browser sudah disertakan, jadi untuk memakai v0.1 kamu **tidak perlu `npm install`**.

```bash
git clone https://github.com/duero003/mexoffice.git
cd mexoffice
npm start
```

Atau langsung:

```bash
node server.mjs
```

Lalu buka:

```text
http://127.0.0.1:4173
```

Biarkan terminalnya tetap jalan selama kantor dipakai. Tekan `Ctrl+C` untuk berhenti.

Kalau port 4173 sedang dipakai:

```bash
PORT=4174 npm start
```

Di Windows PowerShell:

```powershell
$env:PORT=4174; npm start
```

## 1. Atur provider

Klik **Provider** di bagian atas kantor, lalu pilih salah satu:

| Provider | Base URL bawaan |
| --- | --- |
| OpenAI | `https://api.openai.com/v1` |
| Anthropic | `https://api.anthropic.com/v1` |
| Gemini | `https://generativelanguage.googleapis.com/v1beta` |
| OpenRouter | `https://openrouter.ai/api/v1` |

Isi:

1. **API key** dari akunmu.
2. **Model** dengan nama persis dari provider-mu.
3. **Base URL** hanya kalau kamu memakai gateway atau server sendiri. Kalau tidak, biarkan bawaannya.
4. Klik **Jadikan aktif** bila provider itu yang mau dipakai.
5. Klik **Tes koneksi**, lalu **Simpan pengaturan**.

mexoffice sengaja tidak mengunci nama model bawaan karena nama model bisa berubah. Tes koneksi mengirim satu prompt sangat pendek dan bisa memakai sedikit kuota provider.

API key disimpan server lokal di `data/config.json`. File itu masuk `.gitignore`, dan API key tidak dikirim balik ke browser setelah disimpan. Kamu juga bisa memakai `.env` berdasarkan `.env.example`, tetapi jangan pernah commit `.env` asli.

## 2. Tambah karyawan dan jobdesk

Klik **Tambah karyawan** dari panduan awal atau tombol **Tim**.

1. Pilih Robot Muse/Karakter 1–7 dari pustaka, atau upload gambar sendiri.
2. Isi nama karyawan.
3. Isi jabatan bila perlu.
4. Tulis jobdesk-nya: tanggung jawab, jenis hasil, gaya jawaban, dan batasnya.
5. Klik **Masukkan ke kantor**.

Contoh jobdesk:

```text
Mengurus administrasi, merapikan catatan rapat, dan membuat daftar
tindak lanjut. Jawab ringkas, kelompokkan berdasarkan prioritas, dan
selalu tanya kalau tanggal atau penanggung jawabnya belum jelas.
```

Karakter baru menjadi karyawan setelah langkah ini. Nama dan jobdesk yang sama dipakai untuk obrolan, tugas, dan rapat. Karyawan bisa diedit atau dihapus dari panel Tim.

Versi 0.1 menampung maksimal **8 karyawan**, sesuai kursi karyawan di ruang rapat.

Untuk upload, hasil paling rapi memakai satu karakter tampak penuh dengan latar transparan, PNG atau WebP. Gambar diperkecil otomatis dan disimpan lokal. GIF akan menjadi gambar diam.

## 3. Pakai kantornya

- Seret layar untuk menggeser kamera.
- Ketuk lantai untuk berjalan.
- Ketuk ruangan yang sama tiga kali cepat untuk zoom ke ruangan, lalu klik **Masuk** untuk interior 360°.
- Ketuk karyawan untuk ngobrol.
- **Tugas** untuk meminta hasil teks lengkap dari satu karyawan.
- **Rapat** untuk mengumpulkan semua karyawan dan menyimpan diskusi, keputusan, serta tindak lanjut.
- **Papan** untuk catatan tempel.
- **Karakterku** untuk nama, kantor, tampilan/upload pemain, tempat ibadah, dan kota jadwal sholat.
- **Rekam tur** untuk video kantor penuh atau satu ruangan.
- Di keyboard: WASD/tombol panah untuk berjalan, `E` untuk berinteraksi, dan `Esc` untuk kembali.

## Batas tugas v0.1

Chat, tugas, dan rapat memakai provider AI pilihanmu melalui server lokal. Hasil tugas v0.1 adalah **teks**.

Karyawan tidak otomatis bisa:

- membaca file di komputermu;
- browsing internet;
- membuat atau mengedit gambar/video/audio;
- mengirim pesan atau email;
- mengunggah, membayar, atau mengubah aplikasi lain.

Kalau pekerjaan membutuhkan bahan atau data terkini, tempel bahan itu ke tugasnya. Prompt bawaan meminta karyawan jujur soal batas ini dan tidak mengarang sumber, angka, atau URL, tetapi hasil provider tetap perlu kamu periksa.

Ruangan lab dan robotik adalah bagian visual kantor di v0.1. Monitornya tidak mengklaim tugas teks sedang menggerakkan alat sungguhan.

## Data lokal dan keamanan

Server membuat folder `data/` saat pertama kali ada data yang disimpan:

- `data/office.json` — profil, karyawan, catatan, tugas, dan rapat.
- `data/config.json` — provider, model, base URL, dan API key lokal.

Keduanya masuk `.gitignore`. Untuk backup, berhenti dulu servernya lalu salin folder `data/` ke tempat aman. Jangan bagikan `data/config.json` atau `.env`.

Secara bawaan server hanya mendengarkan `127.0.0.1`. mexoffice v0.1 belum punya login atau multi-user, jadi **jangan buka server ini langsung ke internet** tanpa autentikasi dan perlindungan tambahan.

## Rekam tur

Durasi yang tersedia 20, 35, 60, dan 90 detik. Bitrate disesuaikan dengan durasi dan ditargetkan di bawah 25 MB. Setelah selesai, UI menunjukkan ukuran file sebenarnya; encoder browser bisa sedikit berbeda antarperangkat. Video tidak membawa suara dan panel kontrol tidak masuk ke file.

## Membangun ulang dari source

Pengguna biasa tidak perlu langkah ini. Untuk mengubah source TypeScript/React, pasang Bun lalu:

```bash
bun install
bun run typecheck
bun run build
npm start
```

Source ada di `src/`, server lokal tanpa dependency runtime ada di `server.mjs`, dan bundle siap jalan ada di `public/`. Sprite pustaka ditanam sebagai base64 di `src/assets.ts` supaya package tetap berupa file teks.

## Catatan v0.1

- Satu kantor lokal, satu pengguna, maksimal 8 karyawan.
- Provider dan model dipilih sendiri oleh pengguna; biaya API ditanggung akun pengguna.
- Tidak ada akses file, browsing, tool eksternal, atau hasil file dari tugas.
- Jadwal sholat adalah perhitungan astronomis dari koordinat pusat kota dan bisa berbeda beberapa menit dari jadwal resmi setempat.
- Data awal benar-benar kosong. Tidak ada karyawan, jobdesk, tugas, notulen, catatan, atau API key bawaan.

## Lisensi

Boleh dipakai untuk diri sendiri atau kebutuhan internal organisasimu sendiri, dan boleh diubah untuk kebutuhanmu sendiri. **Tidak boleh dijual**, disewakan, dilisensikan ulang, atau dimasukkan ke produk/layanan berbayar.

Baca [LICENSE](LICENSE) untuk bunyi lengkapnya.
