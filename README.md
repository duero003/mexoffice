# mexoffice v0.2 — kantor harness

mexoffice adalah **kantor harness**: seperti Hermes Agent, OpenClaw, atau OpenBot, bedanya harness-nya berbentuk kantor isometrik yang hidup. Tiap karyawan adalah agent sungguhan dengan otak, alat, memori, dan folder kerjanya sendiri. Kantornya yang mengatur siapa mengerjakan apa, rapatnya, kartu izinnya, dan hasil kerjanya.

Saat pertama dibuka, kantornya **kosong**: belum ada karyawan, tugas, notulen, catatan, atau memori. Kamu yang memilih harness utama, memilih karakter, memberi nama, dan menulis jobdesk-nya sesuai pekerjaanmu.

English version: [README.en.md](README.en.md)

## Isi v0.2 — fondasi harness

- Kantor isometrik lengkap dengan area kerja, lab, robotik, ruang meeting, ruang kontrol, server, atrium, studio, lounge, ruang rapat, dan sayap belakang (tempat ibadah universal, gym, kolam renang, taman rooftop).
- Interior kamera 360° untuk ruangan dan siklus siang-malam mengikuti jam asli.
- Pustaka berisi Robot Muse dan tujuh karakter lain, semuanya tanpa nama karyawan dan tanpa jobdesk bawaan. Upload karakter sendiri tetap bisa.
- **Harness utama kantor**: pilih satu saat pengaturan awal, semua karyawan baru otomatis memakainya.
- **Otak bisa diganti per karyawan**: satu kantor bisa isinya campuran — riset pakai Gemini, coding pakai Claude Code, naskah pakai OpenRouter, satu lagi nyambung ke OpenClaw.
- **Semua jalur otak**:
  - API provider: **OpenAI, Anthropic, Gemini, OpenRouter**
  - **Custom provider**: base URL + API key + model sendiri, format OpenAI-compatible atau Anthropic-compatible (Ollama, LM Studio, gateway, DeepSeek, dan sejenisnya)
  - Agent CLI lokal: **Claude Code, Codex, OpenCode** — CLI yang sudah terpasang dan sudah login di komputermu, tanpa API key di kantor
  - Harness eksternal: **Hermes Agent, OpenClaw, OpenBot**, plus **adapter generik** untuk harness lain yang punya endpoint HTTP
- **Alat sungguhan dengan kartu izin**: karyawan yang diberi tugas bisa melihat folder, membaca dan menulis file di folder kerjanya, dan menjalankan perintah terminal — lewat lapisan alat mexoffice, jadi izinmu berlaku sama untuk semua otak.
- **Izin diatur di pengaturan**, per kantor dan bisa diganti per karyawan: tanya semua (bawaan), tanya yang berbahaya, atau bebas. **Tugas berbahaya selalu minta izin dan tidak bisa dimatikan.**
- **Memori tiap karyawan dan memori kantor bersama**: tersimpan lokal, bisa dilihat dan diedit di kantor, dipakai saat ngobrol, tugas, dan rapat. Hasil tugas masuk memori karyawan; keputusan rapat masuk memori kantor.
- Rapat tim sungguhan: tiap karyawan bicara dengan otaknya sendiri, harness utama menulis notulennya.
- Rekam tur **dihapus** di v0.2. Itu fitur konten, bukan fitur harness.

## Roadmap

Bertahap per versi, yang penting jalan sungguhan:

- **v0.2 — fondasi harness** (versi ini): semua jalur otak, harness utama + ganti per karyawan, izin alat, memori karyawan dan kantor.
- **v0.3 — kemampuan**: skill dan alat MCP per karyawan, delegasi antar karyawan, rapat jadi tempat tim menyelaraskan tugas besar.
- **v0.4 — hidup sendiri**: tugas terjadwal otomatis, karyawan bisa dihubungi lewat WhatsApp/Telegram, catatan biaya dan log lengkap per karyawan.

## Cara menjalankan

Syarat: Node.js 18 atau lebih baru dan browser modern. Bundle browser sudah disertakan, jadi untuk memakai mexoffice kamu **tidak perlu `npm install`**.

```bash
git clone https://github.com/duero003/mexoffice.git
cd mexoffice
npm start
```

Lalu buka `http://127.0.0.1:4173`. Biarkan terminalnya tetap jalan selama kantor dipakai; tekan `Ctrl+C` untuk berhenti. Port lain: `PORT=4174 npm start` (PowerShell: `$env:PORT=4174; npm start`).

## 1. Pilih harness utama

Klik **Harness** di bagian atas kantor. Pilih satu jalur, lengkapi pengaturannya, klik **Jadikan harness utama**, **Tes koneksi**, lalu **Simpan pengaturan harness**. Semua karyawan baru otomatis memakai harness utama ini.

### API provider dan custom

| Jalur | Base URL bawaan |
| --- | --- |
| OpenAI | `https://api.openai.com/v1` |
| Anthropic | `https://api.anthropic.com/v1` |
| Gemini | `https://generativelanguage.googleapis.com/v1beta` |
| OpenRouter | `https://openrouter.ai/api/v1` |
| Custom provider | base URL-mu sendiri |

Isi API key dan nama model persis dari akunmu. mexoffice sengaja tidak mengunci nama model bawaan karena nama model bisa berubah. Untuk custom, pilih juga formatnya: OpenAI-compatible atau Anthropic-compatible. Tes koneksi API mengirim satu prompt sangat pendek dan bisa memakai sedikit kuota.

### Agent CLI lokal: Claude Code, Codex, OpenCode

Pasang dan login dulu di CLI-nya seperti biasa. Di kantor cukup isi perintahnya (`claude`, `codex`, `opencode`, atau path lengkapnya) dan model kalau mau mengganti bawaannya. Tidak ada API key atau login yang disimpan mexoffice. Tes koneksi hanya menjalankan `--version`.

CLI dijalankan dengan flag paling ketat yang stabil — Claude Code `dontAsk`, Codex sandbox `read-only`, OpenCode agent `plan` — dan diminta memakai alat mexoffice, supaya aksi file dan terminal melewati kartu izinmu.

### Harness eksternal

- **Hermes Agent** — lewat API server resmi Hermes (endpoint OpenAI-compatible). Nyalakan `API_SERVER_ENABLED=true` dan isi `API_SERVER_KEY` di `~/.hermes/.env`, jalankan `hermes gateway`, lalu di kantor isi kuncinya. Bawaan: `http://127.0.0.1:8642/v1`, model `hermes-agent`.
- **OpenClaw** — lewat HTTP API resmi Gateway (OpenAI-compatible, mati secara bawaan). Nyalakan `gateway.http.endpoints.chatCompletions.enabled` di konfigurasi OpenClaw. Kuncinya token gateway; kolom model memilih agent-nya, misalnya `openclaw/default`. Bawaan: `http://127.0.0.1:18789/v1`. Endpoint ini setara akses operator penuh ke gateway-mu — biarkan tetap di loopback.
- **OpenBot** — lewat Local scripts API resmi OpenBot. Nyalakan **Local scripts** untuk agent-nya di OpenBot (pengaturan agent → Permissions), lalu isi nama atau id agent itu di kantor. Server lokal membaca url dan token dari file automation OpenBot saat tugas jalan; token tidak disimpan mexoffice.
- **Adapter generik** — untuk harness lain yang punya endpoint HTTP OpenAI- atau Anthropic-compatible. Isi endpoint, kunci, model, dan formatnya sendiri.

**Catatan jujur soal pengujian:** jalur Hermes, OpenClaw, dan OpenBot diimplementasikan dari dokumentasi resmi masing-masing dan teruji lewat mock lokal yang meniru API itu (lihat `scripts/verify.mjs`), sama seperti provider dan CLI yang butuh akun. Belum ada yang diklaim teruji terhadap akun atau instalasi sungguhan di rilis ini — tombol **Tes koneksi** yang membuktikannya di komputermu. Harness eksternal juga punya alat dan izin bawaannya sendiri; atur izin di harness itu juga, karena kartu izin mexoffice berlaku untuk aksi yang dijalankan mexoffice.

## 2. Tambah karyawan, jobdesk, dan otaknya

Klik **Tambah karyawan** dari panduan awal atau tombol **Tim**.

1. Pilih Robot Muse/Karakter 1–7 dari pustaka, atau upload gambar sendiri.
2. Isi nama, jabatan bila perlu, dan jobdesk-nya.
3. **Otak (harness)** biarkan "Ikuti harness utama", atau ganti khusus karyawan ini.
4. **Izin alat** biarkan ikut kantor, atau atur sendiri.
5. Folder kerja boleh kosong — tiap karyawan dapat subfoldernya sendiri di folder kerja kantor (`data/workspace` secara bawaan).
6. Klik **Masukkan ke kantor**.

Versi ini menampung maksimal **8 karyawan**, sesuai kursi ruang rapat. Untuk upload, hasil paling rapi memakai satu karakter tampak penuh dengan latar transparan, PNG atau WebP.

## 3. Izin alat

Di tombol **Harness** ada mode izin kantor; tiap karyawan bisa diganti sendiri di panel Tim.

- **Tanya semua** (bawaan) — setiap aksi alat minta izin dulu.
- **Tanya yang berbahaya** — baca file dan lihat folder bebas; tulis file dan perintah terminal ditanya.
- **Bebas** — karyawan jalan sendiri di folder kerjanya.

Apa pun modenya, **tugas berbahaya selalu minta izin dan tidak bisa dimatikan**: hapus file, perintah terminal merusak, keluar folder kerja, kirim data ke luar, install, push ke GitHub, dan yang mengeluarkan biaya. Kartu izin muncul di kantor dengan aksi persisnya — path, isi file lengkap, atau perintah terminalnya — dan karyawan berhenti menunggu sampai kamu setuju atau tolak. Aksi yang ditolak tidak dijalankan, dan itu dicatat di hasil tugas.

Mode bebas berarti kamu percaya karyawan itu di folder kerjanya. Klasifikasi perintah terminal adalah pagar, bukan sandbox sempurna — untuk pekerjaan yang tidak kamu percaya, pakai tanya semua.

## 4. Memori

- **Memori kantor** ada di tombol Harness: dibaca semua karyawan, keputusan rapat ditambahkan sendiri ke sini.
- **Memori karyawan** ada di editor tiap karyawan di panel Tim: hasil tugasnya ditambahkan sendiri.

Dua-duanya teks biasa yang bisa kamu lihat, edit, atau hapus kapan saja. Tidak ada memori tersembunyi.

## 5. Pakai kantornya

- Seret layar untuk menggeser kamera; ketuk lantai untuk berjalan.
- Ketuk ruangan yang sama tiga kali cepat untuk zoom, lalu **Masuk** untuk interior 360°.
- Ketuk karyawan untuk ngobrol (tanpa alat).
- **Tugas** untuk pekerjaan sungguhan dengan alat dan kartu izin.
- **Rapat** untuk mengumpulkan semua karyawan; tiap orang bicara dengan otaknya sendiri.
- **Papan** untuk catatan, **Karakterku** untuk nama, kantor, tampilan, tempat ibadah, dan kota jadwal sholat.
- Di keyboard: WASD/tombol panah, `E` untuk berinteraksi, `Esc` untuk kembali.

Tempat ibadah bisa dipilih menjadi masjid, gereja, klenteng, pura, vihara, atau ruang tenang. Untuk masjid, jadwal sholat dihitung dari kota yang dipilih dan bisa berbeda beberapa menit dari jadwal resmi setempat.

## Data lokal dan keamanan

- `data/office.json` — profil, karyawan, memori, catatan, tugas, rapat.
- `data/config.json` — harness, model, endpoint, dan kunci lokal.
- `data/workspace/` — folder kerja karyawan, kalau tidak kamu ganti.

Semuanya masuk `.gitignore`. Kunci tidak pernah dikirim balik ke browser dan tidak ikut repo. Login CLI tetap milik CLI-nya; token OpenBot dibaca saat tugas jalan dan tidak disimpan. Untuk backup, berhenti dulu servernya lalu salin folder `data/`.

Secara bawaan server hanya mendengarkan `127.0.0.1`. mexoffice belum punya login atau multi-user, dan karyawan bisa menjalankan alat di komputermu sesuai izinmu — **jangan buka server ini langsung ke internet**.

Upgrade dari v0.1: provider aktifmu menjadi harness utama dan kuncinya ikut terbawa; karyawan lama mengikuti harness utama sampai otaknya kamu ganti.

## Verifikasi

```bash
node scripts/verify.mjs
```

Menjalankan server dengan data sementara plus mock semua format HTTP, CLI palsu, dan OpenBot palsu, lalu memeriksa kantor kosong, harness utama, ganti otak, tiga mode izin, tugas berbahaya selalu tanya, memori, rapat beda otak, dan tidak adanya rekam tur. Linux/macOS.

## Membangun ulang dari source

Pengguna biasa tidak perlu langkah ini. Untuk mengubah source TypeScript/React, pasang Bun lalu:

```bash
bun install
bun run typecheck
bun run build
npm start
```

Source ada di `src/`, server lokal tanpa dependency runtime ada di `server.mjs`, dan bundle siap jalan ada di `public/`. Sprite pustaka ditanam sebagai base64 di `src/assets.ts` supaya package tetap berupa file teks.

## Lisensi

Boleh dipakai untuk diri sendiri atau kebutuhan internal organisasimu sendiri, dan boleh diubah untuk kebutuhanmu sendiri. **Tidak boleh dijual**, disewakan, dilisensikan ulang, atau dimasukkan ke produk/layanan berbayar.

Baca [LICENSE](LICENSE) untuk bunyi lengkapnya.
