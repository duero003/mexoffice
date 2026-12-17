# mexoffice v0.3.1 — kantor harness

mexoffice adalah **kantor harness**: seperti Hermes Agent, OpenClaw, atau OpenBot, bedanya harness-nya berbentuk kantor isometrik yang hidup. Tiap karyawan adalah agent sungguhan dengan otak, alat, memori, dan folder kerjanya sendiri. Kantornya yang mengatur siapa mengerjakan apa, rapatnya, kartu izinnya, dan hasil kerjanya.

Saat pertama dibuka, kantornya **kosong**: belum ada karyawan, tugas, notulen, catatan, atau memori. Kamu yang memilih harness utama, memilih karakter, memberi nama, dan menulis jobdesk-nya sesuai pekerjaanmu.

English version: [README.en.md](README.en.md)

## Perbaikan v0.3.1 — visual lebih ringan, menu yang kelihatan

- **Kualitas visual Otomatis/Ringan/Tajam** dari tombol **Visual** di bagian atas kantor. Bawaannya **Otomatis** yang aman untuk laptop lemah, dan pilihanmu tersimpan lokal di browser ini.
- Render kantor dan interior 360° tidak lagi mengejar refresh rate layar: Otomatis maksimal **30 FPS**, Ringan **20 FPS**, Tajam **60 FPS**. Resolusi canvas dibatasi lewat DPR dan budget total piksel; Otomatis menurunkannya sendiri secara bertahap kalau frame lambat berulang.
- Kantor yang diam hanya digambar pada cadence idle, lapisan statis tetap di-bake lalu di-blit, resize yang beruntun digabung, dan loop berhenti saat tab tidak terlihat atau panel besar terbuka. Interior 360°/WebGL hanya dibuat saat masuk ruangan dan dibuang saat keluar.
- Tombol **Skill**, **MCP**, **Delegasi**, dan **Visual** sekarang selalu kelihatan di bagian atas kantor. Skill dan MCP tidak lagi tersembunyi di bawah panel Harness.
- Kartu tiap karyawan di **Tim** punya tombol **Skill & alat** yang langsung membuka skill dan alat MCP karyawan itu. Panel **Delegasi** punya panduan, contoh tugas, antrean, dan pohon tugas.

## Isi v0.3 — kemampuan: skill, MCP, delegasi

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
- **Skill per karyawan**: paket instruksi + alat yang diizinkan. Empat skill contoh generik yang aman (riset rapi, tulisan & naskah, coding hati-hati, administrasi & checklist), plus skill sendiri yang kamu tulis, edit, pasang, dan lepas per karyawan.
- **Server MCP**: pasang server MCP **stdio lokal** atau **HTTP** ke kantor, lihat alat yang ia sediakan, lalu pilih karyawan mana yang boleh memakai alat mana. Karyawan hanya melihat alat yang dipasangkan ke dia — langsung atau lewat skill-nya — dan server menolak sisanya.
- **Kartu izin yang sama untuk MCP**: mode izin kantor dan karyawan berlaku, dan alat MCP berbahaya — termasuk yang tidak dinyatakan aman oleh servernya — selalu minta izin dan tidak bisa dimatikan. Token, env, dan header MCP tinggal di komputer ini dan tidak pernah ditampilkan lagi di browser.
- **Delegasi antar karyawan**: karyawan boleh mendelegasikan sub-tugas ke rekan sesuai jobdesk-nya. Sub-tugas masuk antrean rekan itu, hasilnya kembali ke yang mendelegasikan untuk dirangkum, dan pohon tugasnya kelihatan di papan tugas.
- **Batas delegasi ditegakkan server**: kedalaman maksimal 2, maksimal 4 sub-tugas per tugas dan 12 per pohon, tidak boleh ke diri sendiri, tidak boleh melingkar, dan izin berbahaya tetap minta izinmu di tingkat mana pun.
- **Rapat jadi tugas nyata**: tindak lanjut rapat bisa dijalankan semua atau satu-satu; yang lagi sibuk mengantre, dan tiap tugasnya boleh mendelegasikan lagi.

## Roadmap

Bertahap per versi, yang penting jalan sungguhan:

- **v0.2 — fondasi harness**: semua jalur otak, harness utama + ganti per karyawan, izin alat, memori karyawan dan kantor.
- **v0.3 — kemampuan**: skill dan alat MCP per karyawan, delegasi antar karyawan dengan antrean dan pohon tugas, tindak lanjut rapat jadi tugas nyata.
- **v0.3.1 — visual ringan dan menu jelas** (versi ini): batas FPS dan resolusi adaptif, jeda render, pengaturan kualitas visual, serta tombol Skill, MCP, Delegasi, dan Visual yang kelihatan.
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

**Catatan jujur soal pengujian:** jalur OpenCode sudah dicoba pemilik project dengan instalasi aslinya dan berhasil menjawab. Jalur Hermes, OpenClaw, dan OpenBot diimplementasikan dari dokumentasi resmi masing-masing dan teruji lewat mock lokal yang meniru API itu (lihat `scripts/verify.mjs`), sama seperti provider dan CLI lain yang butuh akun — tombol **Tes koneksi** yang membuktikannya di komputermu. Untuk MCP, verifikasi menjalankan program MCP stdio lokal sungguhan dan endpoint MCP HTTP mock (termasuk jawaban SSE); server MCP pihak ketiga tertentu belum diklaim teruji satu-satu. Harness eksternal juga punya alat dan izin bawaannya sendiri; atur izin di harness itu juga, karena kartu izin mexoffice berlaku untuk aksi yang dijalankan mexoffice.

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

## 4. Skill dan server MCP

Keduanya punya tombol sendiri di bagian atas kantor: **Skill** untuk skill karyawan dan **MCP** untuk server MCP. Untuk memasangnya ke seseorang, ketuk nama karyawan di bagian atas panel itu, atau buka **Tim → Skill & alat** pada kartu karyawannya.

**Server MCP.** Klik tombol **MCP**, lalu **Pasang server MCP**, dan pilih:

- **Stdio lokal** — perintah program MCP di komputermu (misalnya `npx`, `node`, `uvx`, atau path programnya), argumen satu per baris, dan environment variable `NAMA=nilai` per baris. Servernya dijalankan hanya saat alatnya dibaca atau dipakai.
- **HTTP** — URL endpoint MCP (HTTPS, atau HTTP di localhost), token bearer, dan header lain bila perlu. Jawaban JSON dan text/event-stream sama-sama dibaca.

Klik **Pasang dan lihat alatnya**: mexoffice menghubungi server itu, menanyakan daftar alatnya, dan menampilkannya dengan tingkat bahayanya. **Lihat alat lagi** membaca ulang daftarnya kapan saja. Hanya pasang server yang kamu percaya — server stdio adalah program lokal di komputermu. Taruh kunci di kolom token/env/header, bukan di argumen; nilainya disimpan di `data/config.json` dan tidak pernah ditampilkan lagi. Untuk mengganti kunci atau perintah server, hapus lalu pasang lagi.

Alatnya belum bisa dipakai siapa pun sampai kamu memasangkannya: ketuk nama karyawan di panel **MCP** atau buka **Tim → Skill & alat**, centang alat MCP untuk dia, atau masukkan alat itu ke skill yang ia pakai. Karyawan hanya melihat alat yang dipasangkan ke dia; alat lain ditolak server mexoffice walaupun otaknya memintanya.

Tingkat alat MCP: yang dinyatakan server hanya membaca adalah aksi biasa, yang dinyatakan tidak merusak berisiko, dan sisanya — yang merusak, mengirim ke luar, mengeluarkan biaya, menjalankan kode, atau **tidak dinyatakan apa-apa** — berbahaya dan selalu minta izin. Itu pagar yang hati-hati, bukan jaminan tentang isi server MCP-nya: untuk server yang belum kamu kenal, pakai mode tanya semua.

**Skill.** Klik tombol **Skill**. Skill adalah instruksi + alat yang diizinkan, seperti peralatan di meja karyawan. Empat skill contoh generik sudah tersedia dan tidak membawa nama atau jobdesk siapa pun. **Buat skill sendiri** untuk menulis nama, keterangan, instruksi, dan alat yang diizinkan — alat kantor dan alat MCP. Alat MCP di dalam skill ikut terpasang ke karyawan yang memakai skill itu. Pasang dan lepas skill per karyawan dari nama karyawan di panel Skill atau **Tim → Skill & alat**; skill dan alat tiap karyawan kelihatan di kartu timnya.

Alat kantor bawaan — file dan terminal di folder kerja — adalah peralatan standar semua karyawan, tetap sesuai mode izin. Skill menambah instruksi dan alat MCP; ia tidak mematikan kartu izin.

## 5. Delegasi dan tindak lanjut rapat

Klik tombol **Delegasi** di bagian atas kantor. Delegasi jalan saat tugas dikerjakan, bukan tombol terpisah di tengah jalan: pastikan ada minimal dua karyawan dengan jobdesk berbeda, pilih satu koordinator, lalu kasih tugas besar yang memang punya bagian jobdesk rekan lain. Panelnya menyediakan tombol **Pakai contoh tugas delegasi**:

> Koordinasikan pekerjaan ini: [tulis tujuan proyeknya]. Pecah jadi bagian-bagian yang jelas. Kerjakan sendiri bagian yang sesuai jobdeskmu, lalu delegasikan minimal satu sub-tugas yang berdiri sendiri ke rekan yang jobdesk-nya paling cocok. Tunggu hasilnya, periksa, lalu rangkum jadi hasil akhir yang rapi. Sebutkan siapa mengerjakan bagian apa.

Ganti bagian dalam kurung dengan proyekmu. Contoh itu membuat alasan delegasinya jelas; tugas kecil yang bisa selesai sendiri memang tidak perlu didelegasikan, dan keputusan membagi kerja tetap dibuat karyawan saat tugas berjalan. Sub-tugas masuk **antrean** rekan yang dipilih — satu karyawan satu tugas dalam satu waktu — lalu hasilnya kembali ke koordinator untuk dirangkum. Di **Pohon tugas delegasi**, sub-tugas menjorok di bawah induknya dengan tingkat, induk, siapa yang mengerjakan, dan statusnya: antrean, dikerjakan, selesai, atau belum berhasil. Bagian Delegasi yang sama juga ditunjuk dari papan **Tugas**.

Batasnya ditegakkan server, bukan cuma diminta ke model: kedalaman maksimal **2**, maksimal **4 sub-tugas per tugas** dan **12 tugas per pohon**, tidak boleh mendelegasikan ke diri sendiri, tidak boleh melingkar ke orang yang sudah ada di rantai tugas, dan dua pohon tugas tidak boleh saling menunggu. Delegasi juga tidak bisa mengelak izin: aksi berbahaya di sub-tugas tetap berhenti dan memunculkan kartu izinmu. Hasil delegasi masuk memori karyawan yang mengerjakan, karyawan yang mendelegasikan, dan memori kantor.

Tindak lanjut **rapat** sekarang tugas nyata: **Jalankan semua tindak lanjut**, atau jalankan satu-satu dari kartu rapatnya. Karyawan yang lagi sibuk mengantre, tindak lanjut yang sama tidak dijalankan dua kali, dan tiap tugas rapat boleh mendelegasikan lagi sesuai batas yang sama.

## 6. Memori

- **Memori kantor** ada di tombol Harness: dibaca semua karyawan, keputusan rapat ditambahkan sendiri ke sini.
- **Memori karyawan** ada di editor tiap karyawan di panel Tim: hasil tugasnya ditambahkan sendiri.

Dua-duanya teks biasa yang bisa kamu lihat, edit, atau hapus kapan saja. Tidak ada memori tersembunyi.

## 7. Kualitas visual dan layar berkedip

Klik **Visual** di bagian atas kantor:

- **Otomatis** (bawaan aman) — kantor dan interior 360° maksimal 30 FPS, kantor diam 5 FPS, DPR canvas maksimal 1,5 dan totalnya maksimal 3 juta piksel. Kalau frame lambat berulang, resolusi turun bertahap dan tidak naik-turun selama sesi. Interior memakai GPU low-power tanpa antialias.
- **Ringan** — maksimal 20 FPS, kantor diam 4 FPS, DPR maksimal 1 dan total canvas maksimal 2,2 juta piksel, dengan lapisan gambar statis yang lebih kecil. Ini pilihan pertama untuk laptop lemah, panas, atau yang layarnya pernah berkedip.
- **Tajam** — maksimal 60 FPS, kantor diam 8 FPS, DPR maksimal 2 dan total canvas maksimal 8,5 juta piksel, plus antialias di interior 360°. Untuk komputer dengan GPU kuat; batas total piksel tetap berlaku.

Di semua mode hanya ada satu loop kantor dan satu loop interior. Tab yang tidak terlihat atau panel besar yang terbuka menghentikan loop kantor; kantor yang tidak berubah tidak digambar ulang penuh pada FPS aktif; furnitur dan latar statis di-bake lalu di-blit; resize beruntun digabung; dan WebGL interior hanya dibuat saat kamu masuk ruangan, lalu tekstur, buffer, program, dan konteksnya dibuang saat keluar. Pilihan kualitas tersimpan di `localStorage` browser ini, bukan di folder `data/`.

Kalau **seluruh layar laptop berkedip**, bukan cuma tab kantornya, penyebabnya bisa driver GPU yang tidak stabil saat diberi canvas besar terus-menerus. v0.3.1 mengurangi pemicu yang paling masuk akal itu, tetapi tidak bisa menjamin driver atau hardware yang bermasalah pasti sembuh. Lakukan ini:

1. Kalau tampilannya masih bisa dipakai, pilih **Visual → Ringan**. Kalau tidak, tutup tab mexoffice dan hentikan servernya dengan `Ctrl+C` bila perlu.
2. Restart browser atau laptopnya, lalu buka mexoffice lagi dan pilih **Ringan**.
3. Perbarui driver GPU dan browser. Kalau masih terjadi, coba browser lain untuk membedakan masalah browser dari driver.
4. Kalau layar tetap berkedip tanpa mexoffice dibuka, periksa driver dan hardware laptopnya; itu di luar yang bisa diperbaiki kantor ini.

## 8. Pakai kantornya

- Seret layar untuk menggeser kamera; ketuk lantai untuk berjalan.
- Ketuk ruangan yang sama tiga kali cepat untuk zoom, lalu **Masuk** untuk interior 360°.
- Ketuk karyawan untuk ngobrol (tanpa alat).
- **Tugas** untuk pekerjaan sungguhan dengan alat, antrean, dan kartu izin.
- **Skill** untuk skill contoh dan sendiri; **MCP** untuk server dan alat MCP; **Delegasi** untuk panduan, contoh tugas besar, dan pohon tugas; **Visual** untuk Otomatis/Ringan/Tajam.
- **Tim → Skill & alat** untuk memasang skill dan alat MCP ke satu karyawan.
- **Rapat** untuk mengumpulkan semua karyawan; tiap orang bicara dengan otaknya sendiri, dan tindak lanjutnya bisa dijalankan jadi tugas.
- **Harness** untuk otak, izin, dan memori kantor.
- **Papan** untuk catatan, **Karakterku** untuk nama, kantor, tampilan, tempat ibadah, dan kota jadwal sholat.
- Di keyboard: WASD/tombol panah, `E` untuk berinteraksi, `Esc` untuk kembali.

Tempat ibadah bisa dipilih menjadi masjid, gereja, klenteng, pura, vihara, atau ruang tenang. Untuk masjid, jadwal sholat dihitung dari kota yang dipilih dan bisa berbeda beberapa menit dari jadwal resmi setempat.

## Data lokal dan keamanan

- `data/office.json` — profil, karyawan, skill sendiri, memori, catatan, pohon tugas, rapat.
- `data/config.json` — harness, model, endpoint, kunci lokal, dan server MCP termasuk token/env/header-nya.
- `data/workspace/` — folder kerja karyawan, kalau tidak kamu ganti.

Pengaturan kualitas visual tersimpan terpisah di `localStorage` browser. Folder `data/` masuk `.gitignore`. Kunci tidak pernah dikirim balik ke browser dan tidak ikut repo. Login CLI tetap milik CLI-nya; token OpenBot dibaca saat tugas jalan dan tidak disimpan. Untuk backup, berhenti dulu servernya lalu salin folder `data/`.

Secara bawaan server hanya mendengarkan `127.0.0.1`. mexoffice belum punya login atau multi-user, dan karyawan bisa menjalankan alat di komputermu sesuai izinmu — **jangan buka server ini langsung ke internet**.

Upgrade dari v0.1: provider aktifmu menjadi harness utama dan kuncinya ikut terbawa; karyawan lama mengikuti harness utama sampai otaknya kamu ganti. Upgrade dari v0.2: karyawan lama mulai tanpa skill dan alat MCP, tugas lama menjadi akar pohonnya sendiri, dan tugas yang masih antre lanjut dari antreannya. Upgrade dari v0.3.0 tidak mengubah data; visual mulai di Otomatis sampai kamu memilih mode lain.

## Verifikasi

```bash
node scripts/verify.mjs
```

Menjalankan server dengan data sementara plus mock semua format HTTP, CLI palsu, OpenBot palsu, program MCP stdio lokal, dan endpoint MCP HTTP mock, lalu memeriksa regresi v0.2 dan v0.3: MCP stdio/HTTP dan kartu izinnya, karyawan tanpa alat yang ditolak, skill contoh dan sendiri, delegasi dua otak berbeda, antrean, pohon tugas, semua batas delegasi, tindak lanjut rapat, memori, dan tidak adanya rekam tur. Untuk v0.3.1, script yang sama mengimpor modul kualitas visual yang dipakai bundle dan membuktikan batas 30/20/60 FPS pada input 240 Hz, batas DPR dan total piksel, penurunan resolusi adaptif, jeda tab/panel, satu loop per scene, pembuangan interior, serta menu Skill/MCP/Delegasi/Visual di bundle. Linux/macOS.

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
