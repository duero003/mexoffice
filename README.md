# mexoffice v0.3.15: kantor harness

mexoffice adalah **kantor harness**: seperti Hermes Agent, OpenClaw, atau OpenBot, bedanya harness-nya berbentuk kantor isometrik yang hidup. Tiap karyawan adalah agent sungguhan dengan otak, alat, memori, dan folder kerjanya sendiri. Kantornya yang mengatur siapa mengerjakan apa, rapatnya, kartu izinnya, dan hasil kerjanya.

Saat pertama dibuka, kantornya **kosong**: belum ada karyawan, tugas, notulen, catatan, atau memori. Kamu yang memilih harness utama, memilih karakter, memberi nama, dan menulis jobdesk-nya sesuai pekerjaanmu.

English version: [README.en.md](README.en.md)

## v0.3.15: gelembung kiri kanan, daftar chat ringkas

Dua lingkaran merah berikutnya dari pemilik kantor: gelembung karyawan tampil lebar di tengah layar, dan baris percakapan di sidebar kebesaran.

- **Gelembung nempel tepi utas.** Kolom pesan tidak lagi dikunci sempit di tengah layar lebar. Pesan karyawan mulai dari kiri, pesanmu berakhir di kanan, dan lebar gelembungnya paling banyak 75% utas di HP, 70% di layar sedang, dan 65% di layar lebar. Nama pengirim grup kecil di bagian atas gelembung kiri, jam dan centang di pojok gelembung. Pemisah tanggal dan baris tugas tetap kecil di tengah.
- **Baris percakapan dua baris.** Avatar kecil, nama satu baris, cap waktu kecil di kanan (jam untuk hari ini, `Kemarin`, atau tanggal pendek), pratinjau pesan satu baris berakhir titik-titik, lencana belum dibaca bila ada, dan pin kecil. Grup membawa jumlah anggotanya di pojok avatar. Baris aktif ditandai warna hangat yang tenang, bukan kartu hitam raksasa.
- **Info harness tetap di profil.** Otak, lencana koneksi, dan status online tidak lagi memenuhi baris daftar. Klik kepala utas untuk melihatnya di profil karyawan; pencarian percakapan tetap bisa menemukan karyawan dari otak dan jobdesk-nya.

Berlaku untuk Langsung dan Grup, di desktop maupun HP. Kepala utas ramping, bilah atas yang hilang di Chat, komposer satu baris, centang, kutipan, dan draf v0.3.14 tidak berubah.

## v0.3.14: chat clean seperti aplikasi chat

Utas chat dirombak dari screenshot lingkaran merah pemilik kantor: yang terlihat sekarang cuma siapa yang diajak bicara, isi percakapannya, dan tempat mengetik.

- **Bilah atas kantor hilang di Chat.** Nama kantor, status harness, visual, ruangan, dan jam tidak tampil selama kamu di menu Chat, di desktop maupun HP. Bilah itu tetap ada di Kantor dan menu lain, dan tombol **Kantor** di daftar percakapan adalah jalan kembali yang jelas.
- **Kepala utas ramping satu baris.** Avatar kecil, nama, dan satu status singkat seperti `online`, `lagi menjawab…`, `antre menjawab`, `sibuk`, atau `tidak tersambung`. Otak, status koneksi harness, dan lencana kemampuan pindah ke profil karyawan; anggota dan aturan penyahut tetap di pengaturan grup. Klik kepala utas membukanya.
- **Pesan yang mendominasi layar.** Gelembung seperti aplikasi chat, pemisah tanggal, indikator lagi menjawab yang kecil, dan pemberitahuan tugas sebagai baris kecil di tengah percakapan, bukan kartu besar.
- **Komposer satu baris.** Kolom **Tulis pesan**, tombol lampiran, mikrofon, dan kirim. Tugas adalah tombol kecil di samping kolom; pilihan pelaksana hanya muncul saat mode tugas menyala. Balasan voice dan batas berkas ada di menu lampiran, saran `@mention` hanya muncul saat kamu mengetik `@`, dan penjelasan panjangnya dibuang.
- **Centang yang jujur.** Satu centang berarti pesan tersimpan di server lokal. Dua centang hanya menyala saat job chat atau tugas karyawan untuk pesan itu benar-benar dimulai, bukan saat masih antre. Pesan yang jadi tugas membawa tanda kecil **Jadi tugas** di gelembungnya.
- **Balas dengan kutipan.** Tekan lama pesan di HP atau pakai tombol balas; kutipannya tampil di komposer dan gelembung, dan konteksnya ikut masuk ke karyawan atau brief tugas. Kutipan dari percakapan lain ditolak server.
- **Draf tidak hilang.** Tulisan, mode tugas, kutipan, dan balasan voice tersimpan per percakapan di browser ini saat kamu pindah menu, dan daftar percakapan menandainya `Draf:`. Berkas pilihan tetap di memori selama aplikasi terbuka. Enter mengirim, Shift+Enter membuat baris baru.

Chat langsung, grup, grup ruangan, `@mention`, penyahut relevan, berkas/gambar/voice, kemampuan model, tugas dari chat, notifikasi, dan riwayat tetap memakai jalur yang sama.

## v0.3.13: enam menu, katalog MCP tinggal sambungkan

Sidebar yang kepanjangan digabung, dan server MCP yang berguna tidak perlu lagi dicari lalu diketik perintah atau endpoint-nya satu-satu.

- **Enam menu.** Navigasi utama sekarang **Kantor, Chat, Tim, Kerja, Alat**, lalu profil dengan **Pengaturan** di bawah. Aktivitas terakhir tetap ringkas di sidebar. Bentuk penuh, rel ikon, sidebar sembunyi, dan mode chat memakai enam menu yang sama.
- **Kerja dan Alat punya tab.** **Kerja** berisi Tugas, Rapat, Papan, dan Delegasi. Tugas, Rapat, dan Papan tetap melayang di atas kantor yang hidup; Delegasi halaman penuh. **Alat** berisi Harness, Skill, MCP Katalog, dan MCP Saya. Di HP navigasi bawahnya Kantor, Chat, Tim, Kerja, dan Lainnya; Lainnya membuka Alat dan Pengaturan.
- **22 preset MCP resmi.** MCP Katalog bisa dicari dan disaring per kategori. Tiap preset menyebut guna, kategori, penerbit, perintah atau endpoint siap pakai, isian yang dibutuhkan, dan status **Belum tersambung, Terhubung, Gagal**, atau **Perlu OAuth**. Kamu hanya mengisi token, kunci, atau foldernya, mencentang karyawan yang boleh memakai, lalu **Sambungkan dan tes**. Tesnya membaca alat server itu beneran. Token tinggal di `data/config.json` lokal dan tidak dikirim balik ke browser. Alat berbahaya tetap selalu berhenti di kartu izin.
- **OAuth tidak dipura-purakan.** Slack resmi hanya menerima OAuth yang belum bisa diselesaikan mexoffice, jadi presetnya belum bisa disambungkan. Notion dan Sentry memakai paket lokal resmi dengan token, Figma memakai server Figma desktop lokal, dan Google Workspace memakai access token OAuth yang berumur pendek. MCP manual tetap ada di MCP Saya.

Daftar lengkap katalog dan cara menyambungkannya ada di bagian **4. Skill dan server MCP**.

## v0.3.12: teks sidebar utuh, status harness nyata

Dua koreksi setelah desain Figma v0.3.11 dipakai: huruf di sidebar tidak lagi terpotong, dan kantor sekarang menunjukkan harness mana yang benar-benar sudah konek.

- **Teks penting tampil utuh.** Nama kantor dan versi mendapat baris selebar sidebar. Label menu, status, nama pemilik, dan keterangan profil membungkus dengan tinggi baris yang cukup untuk huruf seperti `g` dan `y`; profil tidak lagi kejepit dua tombol ikon. Nama karyawan dan grup di sidebar chat juga membungkus utuh. Hanya pratinjau aktivitas, status panjang, pesan terakhir, nama berkas, dan duplikasi nama di bilah atas tetap yang boleh satu baris berakhir titik-titik, dengan teks penuhnya di judul elemen. Rel ikon tidak memaksa label masuk ke lebar ikon, dan menu HP memakai aturan bungkus yang sama.
- **Empat status yang bisa dibuktikan.** **Terhubung** berarti tes koneksi atau panggilan nyata terakhir berhasil untuk konfigurasi persis yang sekarang. **Belum dites** berarti kolomnya lengkap, tetapi belum ada tes atau panggilan untuk konfigurasi persis itu. **Belum diatur** menyebut kolom wajib yang masih kosong. **Gagal** menyimpan alasan tes atau panggilan terakhir yang gagal. Nilai bawaan CLI, Hermes, dan OpenClaw tidak lagi dianggap bukti koneksi.
- **Status mengikuti konfigurasi persisnya.** Hasil terakhir disimpan lokal dan bertahan setelah restart, diikat ke sidik jari satu arah dari model, endpoint, format, perintah, agent, folder OpenBot, dan kunci yang dipakai. Mengubah salah satunya membuat jalur itu **Belum dites** lagi. Mengetes draf lalu menyimpan konfigurasi yang sama mempertahankan hasil tesnya; mengetes draf lain tidak menghapus status konfigurasi tersimpan. Kunci dan sidik jarinya tidak dikirim ke browser.
- **Kelihatan di tempat kerja.** Menu Harness menandai harness utama, memberi label teks dan warna lembut ke semua 12 jalur, menghitung yang terhubung, serta menunjukkan rincian dan waktu tes atau panggilan terakhir. Ringkasan yang sama ada di sidebar penuh, rel ikon, bilah atas, dan menu Lainnya di HP, dan bisa diklik untuk membuka Harness. Kartu Tim, penerima Tugas, daftar dan kepala chat, profil karyawan, dialog kantor, serta pilihan otak karyawan menyebut harness yang dipakai, apakah ia mengikuti utama, dan statusnya.
- **Chat tetap bisa membuktikan sendiri.** Karyawan yang harness-nya **Belum dites** tidak ditampilkan online, tetapi pesan tetap boleh dicoba; panggilan aslinya yang mengubah status menjadi terhubung atau gagal. Tes CLI tetap hanya menjalankan `--version`, jadi detailnya mengatakan CLI ketemu dan login CLI tetap perlu dipastikan di terminal.

Versi lama tidak menyimpan bukti tes terakhir. Karena itu harness yang sebelumnya bekerja bisa mulai sebagai **Belum dites** setelah upgrade sampai sekali dites atau dipakai lagi. Itu disengaja: mexoffice tidak mengarang status terhubung dari kolom yang terisi.

## v0.3.11: desain Figma, warna dilembutkan

Struktur 11 frame Figma pemilik kantor sekarang dipakai di UI package, tetapi hitam pekat dan putih kerasnya tidak ikut. Permukaan kerja memakai kertas hangat, arang lembut, dan abu hangat. Biru, tosca, dan kayu yang redup hanya menandai status atau aksen kecil, supaya antarmuka nyambung dengan kantor isometrik berwarna tanpa memenuhi layar. Kontras teks utama dan aksen kecil diperiksa sampai lolos WCAG AA. Kapsul dominan dipensiunkan: sidebar dan bilah atas datar nempel tepi, kartu memakai sudut sedang yang konsisten, dan pil tinggal untuk menu aktif, status ringkas, serta tombol utama.

- **Sidebar datar.** Kepala sidebar memuat mexoffice dan nama ruang. Menunya Kantor, Chat, Tim, Tugas, Rapat, Papan, Harness, Skill & MCP, dan Delegasi. Di bawahnya ada aktivitas terakhir dari tugas, rapat, dan pesan asli, lalu status kantor dan profil pemilik yang membuka Pengaturan. Sidebar tetap bisa dilipat, disembunyikan, dan dimunculkan lagi; bilah atas selalu terlihat.
- **Chat seperti frame Figma.** Sidebar berganti daftar percakapan dengan cari, filter **Semua / Langsung / Grup**, sematan, dan pratinjau satu baris. Utas tetap punya kepala karyawan atau grup, gelembung, indikator mengetik, saklar Pesan/Tugas, Berkas, Voice note, dan Kirim.
- **Tim, Harness, dan Pengaturan.** Kartu karyawan menunjukkan peran dan status asli, dengan tombol **Chat** ke percakapan karyawan itu dan **Tugas** yang sudah memilih pelaksananya. Harness yang belum tersambung punya keadaan kosong dan langkah berikutnya yang jelas sebelum 12 jalurnya. Pengaturan memakai kolom Umum, Profil, Bahasa, Aksesibilitas, dan Bantuan; Bahasa jujur menyebut antarmuka saat ini Bahasa Indonesia dan tidak menyediakan saklar pura-pura.
- **Kantor tetap hidup.** Tugas dan Rapat tetap panel melayang di atas denah. Di HP navigasi bawahnya Kantor, Chat, Tim, Tugas, dan Lainnya. Chat grup, 12 jalur harness, skill/MCP, delegasi, rapat, tugas, papan, izin berbahaya paling atas, animasi hidup, anti-kedip, mode bersih, dan interior 360° tetap memakai jalur yang sama.

## v0.3.10: mode chat sidebar

Chat tidak lagi menaruh daftar percakapan sebagai kolom kedua di dalam halaman. Di layar lebar, masuk **Chat** mengganti sidebar menu kiri dengan daftar percakapan yang lebih lebar, tanpa rel ikon di sampingnya, dan area utama menjadi utas pesan penuh. Tombol **Kantor** di atas daftar keluar dari chat dan mengembalikan sidebar menu persis seperti bentuk tersimpan sebelumnya: penuh, rel ikon, atau sembunyi. Transisinya memakai bahasa gerak shell yang sama dan tetap menghormati pengaturan gerak dikurangi.

- **Cari dan sematkan.** Kolom **Cari percakapan** mencari nama, grup, ruangan, anggota, role, jobdesk, status, dan pesan terakhir. Tombol semat di tiap baris menaruh percakapan penting di bagian **Disematkan** tanpa menggandakannya di daftar langsung atau grup. Sematan tersimpan lokal di browser ini.
- **Pratinjau tidak meluber.** Avatar, nama, status, tanda belum dibaca, dan pesan terakhir tetap di dalam barisnya. Pesan panjang menjadi satu baris yang berakhir titik-titik, termasuk kasus chat dadang dari screenshot pemilik kantor. Track daftar dan kolom teksnya juga dikunci supaya teks tanpa jeda tidak bisa melebarkan sidebar.
- **Kepala utas bisa diklik.** Chat langsung menunjukkan avatar, nama, status, dan lencana kemampuan; klik **Profil** membuka jobdesk, otak dan model, skill, alat MCP efektif, workspace, keberadaan memori, dan jalan ke editor karyawan. Grup menunjukkan anggota, ruangan, serta batas penyahutnya; klik **Pengaturan** membuka anggota tetap, jenis grup, ruangan, maksimum penyahut, cooldown, dan hapus grup.
- **Pesan dan Tugas jelas bedanya.** **Pesan** ditandai sebagai jawaban chat, dengan berkas, voice note, balasan voice, dan @mention grup. **Tugas** ditandai sebagai antrean + alat, punya pelaksana dan brief tugas, boleh memakai alat, skill, serta MCP, dan tetap tunduk pada kartu izin. Tombolnya juga menyebut **Kirim pesan** atau **Kirim tugas**.
- **Sudut sidebar dibersihkan.** Lapisan hitam tidak lagi berupa bidang datar yang menonjol melewati kurva putih di sudut atas dan bawah. Sidebar punya celah 12px di atas dan bawah, sisi lurusnya tetap menempel ke tepi kiri, dan lapisan hitam serta putih memakai satu siluet konsentris dengan inset 12px dan pusat lengkungan yang sama. Rel ikon tetap kapsul matematis 100/76px dengan radius 50/38px. Menu memakai radius luar/dalam 88/76px dan chat yang lebih lebar memakai 100/88px, diskalakan supaya menu dan daftar percakapan tetap lega, bukan dome selebar penuh sidebar.
- **Di HP**, Chat mulai dari daftar percakapan penuh di bawah kapsul atas. Ketuk percakapan untuk masuk utas, lalu pakai tombol kembali untuk ke daftar. Bilah bawah tidak menimpa mode chat, dan composer menjaga safe area.
- **Fungsi v0.3.9 tetap.** Grup ruangan, @mention, sahutan relevan terbatas, status, notifikasi, berkas/gambar/voice, kemampuan model, tugas dari chat, riwayat, memori, gelembung kantor, anti-kedip, dan kartu izin paling atas tidak berubah.

## v0.3.9: chat, grup, dan kapsul atas tanpa background

Menu **Chat** saat itu menggantikan area kantor seperti Tim, Delegasi, Harness, dan Pengaturan. Di HP Chat ada di bilah bawah. Kapsul atas juga tidak lagi duduk di baris latar persegi: ia melayang sebagai setengah kapsul putih di atas kantor atau halaman yang mengisi sampai tepi, tanpa bidang abu, bayangan, atau sudut persegi di belakangnya. Celah 12px dari sidebar tetap ada saat sidebar terlihat dan hilang saat sidebar disembunyikan.

- **Langsung dan grup.** Tiap karyawan punya chat langsung persisten. Bos bisa membuat, mengedit, dan menghapus grup biasa atau grup ruangan, memilih anggota tetapnya, lalu menambah atau mengurangi anggota kapan saja. Dialog saat karyawan diketuk di kantor memakai riwayat langsung yang sama.
- **Mention dan sahutan yang dibatasi.** `@nama` dan `@semua` wajib menjawab. Tanpa mention, hanya karyawan yang role, jobdesk, atau skill-nya relevan yang boleh menyahut, dibatasi maksimum penyahut dan cooldown per grup; sahutan otomatis bisa dimatikan. Jawaban karyawan tidak pernah membangunkan karyawan lain, jadi mereka tidak chat sesama mereka tanpa bos. Delegasi tetap hanya terjadi di dalam tugas.
- **Status dan antrean nyata.** Chat menunjukkan online, sibuk beserta tugasnya, istirahat dari aktivitas kantor, atau otak tidak tersambung. Pesan ke karyawan sibuk atau yang otaknya belum lengkap tetap tersimpan dan mengantre; satu karyawan tidak menjalankan tugas dan jawaban chat bersamaan.
- **Belum dibaca dan notifikasi.** Lencana Chat dan Tugas menunjukkan pesan belum dibaca, tugas berjalan atau selesai/gagal, dan kartu izin menunggu. **Pengaturan → Chat & notifikasi** mengatur notifikasi browser/HP per jenis; izinnya tetap diminta browser dan tanda di dalam kantor selalu ada.
- **Berkas lokal.** Maksimal 3 berkas per pesan, 8 MB per berkas, dan 12 MB total: PNG/JPG/WebP/GIF, TXT/MD/CSV/JSON/PDF/DOCX, atau WebM/OGG/MP3/WAV/M4A. Byte-nya disimpan di `data/chat-files/`, hanya karyawan penerima yang menerima isinya dalam konteks, dan berkas hasil chat atau tugas bisa diunduh. Dokumen diekstrak menjadi teks di komputer ini; PDF pindai tanpa lapisan teks dinyatakan kosong, bukan dikarang atau di-OCR diam-diam.
- **Voice note lokal yang jujur.** Audio tidak dikirim ke layanan transkripsi cloud. Di Pengaturan, pemilik boleh menulis satu executable lokal yang menerima path audio sebagai argumen pertama dan mencetak transkrip ke stdout. Tanpa perintah itu voice note tetap tersimpan, tetapi karyawan tidak dibangunkan dari audio tanpa teks. Balasan voice hanya ditawarkan untuk model yang ditandai bisa voice dan diputar dengan suara perangkat melalui browser, bukan diklaim sebagai audio native provider.
- **Kemampuan model terlihat.** Tiap karyawan membawa lencana Gambar, File, Voice, atau Teks saja. Deteksi awal konservatif dari provider dan nama model, lalu bisa dikoreksi manual di editor karyawan. Gambar hanya dikirim ke otak yang ditandai vision; yang tidak mampu mengatakannya, tidak mengarang isi gambar, dan menawarkan alih ke rekan yang mampu. OpenBot Local scripts hanya menerima teks, jadi gambarnya tetap mati walaupun koreksi manual dinyalakan; dokumen tetap bisa masuk sebagai teks lokal.
- **Tugas dari chat.** Mode Tugas memakai antrean, alat, skill, MCP, delegasi, dan kartu izin yang sama. Hasil, kegagalan, dan berkas yang baru atau berubah selama tugas dilaporkan balik ke percakapan yang sama. Aksi berbahaya tetap selalu minta izin dan kunci tetap lokal.
- **Riwayat dan memori.** Grup, pesan, berkas, antrean, notifikasi, dan pengaturan chat terbaca lagi setelah restart. Baris ringkas chat masuk memori karyawan, grup, dan kantor; riwayat penuhnya tetap di Chat. Jawaban baru juga muncul sebagai gelembung bicara di kantor hidup.

Semua 12 jalur otak yang sudah ada dipakai untuk chat sesuai transport-nya. Verifikasi package memakai mock provider, CLI, OpenBot, MCP HTTP, dan perintah transkripsi; itu membuktikan jalur mexoffice, bukan akun pihak ketiga sungguhan.

## v0.3.8: kapsul asli, tanpa sudut bocor

Screenshot v0.3.7 yang dilingkari pemilik kantor menunjukkan masalahnya dengan jelas: radius sudutnya hanya terlihat seperti kapsul, lapisan sidebar tidak konsentris, dan latar gelap kantor bocor sebagai segitiga melengkung di pertemuan sidebar dengan bilah atas serta di ujung kanan bilah atas. Versi ini memperbaiki geometrinya, bukan menambal warnanya. Fitur, data, pembagian menu, animasi hidup, dan visual anti-kedip tetap sama; chat langsung dan grup ala OpenBot **belum** dibuat.

- **Rel ikon kapsul sejati.** Lapisan hitamnya 100px dengan radius 50px. Inset hitam yang seragam 12px menyisakan kapsul putih 76px dengan radius 38px. Dua radius itu tepat setengah lebar lapisannya, jadi ujungnya setengah lingkaran sungguhan.
- **Sidebar penuh konsentris.** Radius luar dihitung dari radius dalam ditambah inset, bukan dipilih terpisah. Pusat lengkungan hitam dan putih yang menghadap kantor sama pada rel, sidebar 236px, dan sidebar 272px, jadi tepi hitam menjaga lebar yang sama mengikuti kurva atas dan bawah.
- **Bilah atas setengah kapsul yang bersih.** Tingginya tetap 56px dan radius bawahnya tepat 28px, rata di tepi atas layar, terpisah 12px dari sidebar yang terlihat, tanpa bayangan jatuh. Latar gelap hanya mulai di area kantor di bawahnya, jadi tidak ada sisa hitam atau abu di luar lengkungan kiri dan kanan. Saat sidebar disembunyikan atau mode bersih dipakai, celahnya hilang dan kapsul yang sama memanjang sampai tepi kiri.
- **HP ikut diperiksa.** Bilah bawah memakai radius kapsul yang di-clamp CSS menjadi tepat setengah tinggi sebenarnya, termasuk safe area, dan menu aktifnya pil hitam penuh. Halaman, panel melayang, tombol tutup besar, dan kartu izin paling atas tidak berubah.
- **Anti-slop diterapkan pada shell dan halaman yang terlihat.** Kapsul jadi motif navigasi; permukaan kerja memakai tangga radius 16/20/24px, kartu datar tidak lagi membawa bayangan, bayangan hanya untuk permukaan yang benar-benar melayang, titik dekoratif di logo dan label pembuka yang mengulang judul dihapus, dan angka statistik tidak lagi mengalahkan judul halaman. Palet tetap putih, hitam, dan abu lembut; kantor tetap berwarna.
- **Menu tetap seperti v0.3.7.** Tim, Delegasi, Harness, dan Pengaturan menggantikan area kantor. Skill & MCP, Tugas, Rapat, dan Papan melayang di atas kantor yang tetap hidup.

## v0.3.7 — kapsul, tanpa bingkai, menu halaman dan melayang

Bentuk shell-nya diputuskan pemilik kantor dari screenshot v0.3.6 yang dilingkari hitam: yang ada hanya sidebar kiri dan bilah atas, terpisah, dan kantor tidak lagi dibingkai. Fitur, data, bahasa desain monokrom, animasi hidup, dan visual anti-kedipnya sama persis; chat langsung dan grup ala OpenBot **belum** dibuat dan tetap langkah berikutnya.

- **Tanpa bingkai.** Kartu panggung membulat yang mengelilingi kantor sudah tidak ada. Kantor mengisi penuh ruang di kanan sidebar dan di bawah bilah atas, sampai tepi layar.
- **Sidebar kiri kapsul di dalam kapsul**, nempel ke tepi layar sebelah kiri, tidak melayang: kapsul hitam di belakang adalah setengah kapsul (rata di tepi layar, melengkung ke arah kantor), kapsul putih di depan full dan berisi menu. Sidebar tetap bisa dilipat jadi rel ikon dan disembunyikan penuh seperti v0.3.6, pilihannya tersimpan lokal.
- **Bilah atas setengah kapsul**, rata di tepi atas layar dan melengkung ke arah kantor, terpisah dari sidebar. Ia selalu terlihat, dan **memanjang ke kiri** sampai tepi layar saat sidebar disembunyikan — tombol kecil untuk memunculkan sidebar lagi ada di dalamnya.
- **Bug rel ikon diperbaiki.** Yang menutupi menu-menu di screenshot itu scrollbar Windows yang duduk di atas rel: ikon ketutup dan pil hitam menu aktif kepotong di tepi. Rel ikon sekarang lebih lega dan tidak pernah menggambar scrollbar — semua ikon utuh, pil aktif dan lencana muat; daftarnya tetap bisa digeser dengan roda mouse atau keyboard kalau jendelanya sangat pendek.
- **Menu yang menggantikan area kantor**: **Tim**, **Delegasi**, **Harness**, dan **Pengaturan** — pengelolaan dan formulir panjang — jadi halaman penuh di area kantor, dengan tombol **Kantor** untuk kembali (menu Kantor dan `Esc` juga bisa). Editor karyawan mengikuti Tim. Canvas kantor jeda di bawah halaman, bukan dibuang, jadi kembali tidak menggambar ulang dunia.
- **Menu yang melayang di atas kantor**: **Skill & MCP**, **Tugas**, **Rapat**, dan **Papan**. Rapat memang momen kantornya paling hidup dan kamu pasti ingin lihat karyawannya, papan cuma catatan tempel, tugas cukup kartu ringkas — jadi kantor dan karyawan tetap kelihatan hidup di belakang panelnya, tidak diredupkan di layar lebar dan render-nya tidak dijeda. Panel melayang ditutup tombol **Tutup**, klik di luarnya, `Esc`, atau menu yang sama sekali lagi.
- **Di HP**, bilah bawah membulat tetap: halaman penuh mengambil area kantor di antara kapsul atas dan bilah bawah itu, panel melayang menyisakan jalur kantor di atasnya dengan tombol **Tutup panel** besar. Kartu izin berbahaya tetap paling atas di mana pun, dan `Esc` tetap tidak bisa menyingkirkannya.

## v0.3.6 — sidebar bisa ditutup, bilah atas tipis

Tiga koreksi dari screenshot v0.3.5 yang dilingkari pemilik kantor. Fitur, data, bahasa desain monokrom, animasi hidup, dan visual anti-kedipnya sama persis; chat langsung dan grup ala OpenBot **belum** dibuat dan tetap langkah berikutnya.

- **Kolom chat bawah dihapus.** Kolom "Bilang sesuatu, yang terdekat jawab…" yang menutupi bagian bawah kantor sudah tidak ada — nanti chat punya menu sendiri. Mengobrol dengan karyawan tetap bisa seperti sebelumnya, cukup ketuk orangnya, dan emote tinggal satu tombol kecil di pojok panggung.
- **Sidebar bisa ditutup seperti aplikasi AI lain.** Tombol panel di kepala sidebar melipatnya jadi **rel ikon ramping** — menu yang sama, nama menu muncul saat kursor di atasnya, lencana tugas, titik status, dan tombol **Bersih** tetap ada — dan tombol yang sama membukanya penuh lagi. Sidebar juga bisa **disembunyikan penuh**; satu tombol kecil di bilah atas memunculkannya lagi. Pilihan bentuknya tersimpan lokal di browser ini. Di HP tidak berubah: bilah bawah membulat tetap seperti sebelumnya.
- **Bilah atas diperkecil dan dinaikkan ke atas.** Judul besar dua baris jadi satu baris tipis di tepi atas panggung: nama kantor, status harness dan visual, ruangan dan jumlah orang di layar lebar, plus jam. Kantor dapat ruang yang lebih besar. Bilah atas ini **tidak pernah disembunyikan** — yang disembunyikan hanya sidebar samping — jadi ia tetap terlihat saat sidebar dilipat atau disembunyikan penuh, dan juga di mode bersih.
- **Mode bersih disesuaikan.** Tombol **Bersih** atau tombol `H` menyembunyikan sidebar (di HP bilah bawahnya) dan kontrol panggung, tapi bilah atas ringkas tetap ada dan membawa tombol mata kecil untuk memunculkan UI lagi; `H` dan `Esc` juga bisa. Kartu izin berbahaya tetap di atas segalanya dan tetap tidak bisa disingkirkan `Esc`.
- **Ringan tetap syaratnya.** Mengganti bentuk sidebar mengubah tata letak sekali, resize canvas-nya tetap digabung seperti sebelumnya, dan animasinya tetap hanya `transform` dan `opacity` — tidak ada loop render baru, batas FPS dan resolusi adaptif tidak berubah.

## v0.3.5 — bahasa desain dashboard, putih dan hitam

Animasi v0.3.4 saja belum menyembuhkan desainnya, jadi versi ini merombak bahasa visual UI-nya mengikuti arah dashboard yang dipilih pemilik kantor: sidebar samping yang lega, kartu besar membulat, dan hierarki yang jelas. Fitur dan datanya sama persis; chat langsung dan grup ala OpenBot **belum** dibuat dan tetap langkah berikutnya.

- **Sidebar putih membulat besar.** Logo mexoffice di atas, lalu **Kantor**, **Tim**, **Tugas**, **Rapat**, **Papan**, **Harness**, **Skill & MCP**, **Delegasi**, dan **Pengaturan** dengan ikon garis sederhana dan label di semua lebar layar lebar. Menu aktif adalah pil hitam penuh dengan teks putih. Di bawahnya ada status nyata harness dan chat/tugas, plus tombol **Bersih**.
- **Kantor tetap panggung utama.** Nama kantor jadi judul dashboard besar dengan status harness, visual, ruangan, dan jam sebagai keterangan abu atau pil putih. Kantor isometriknya dibingkai sebagai panggung membulat besar; mode bersih melepas seluruh bingkai dan UI seperti sebelumnya.
- **Panel dan kartu satu bahasa.** Panel bukan laci generik lagi, melainkan kartu melayang membulat besar. Isinya memakai kartu putih bersih, kartu hitam untuk status/ringkasan, kartu putih berbingkai hitam untuk hal penting, pil label kecil, angka besar tebal untuk statistik tim/tugas/delegasi/harness, dan avatar karakter nyata yang bertumpuk di kartu tim. Tombol dan kolomnya lebih lega; warna acak, bayangan berat, dan tombol kecil berdesakan dibuang.
- **Putih dan hitam saja, dengan abu lembut.** Tidak ada hijau lime atau aksen berwarna di UI. Status penting dibedakan lewat kontras hitam/putih/abu, bingkai, dan tipografi. Kartu izin berbahaya tetap paling atas: kartu hitam berbingkai putih tebal, pil peringatan putih, alasan bahayanya jelas, dan `Esc` tetap tidak bisa menyingkirkannya. Warna kantor isometrik, karakter, dan catatan pilihanmu sendiri tidak berubah — yang monokrom hanya bingkai UI-nya.
- **Di HP**, sidebar menjadi bilah bawah putih membulat dengan menu aktif pil hitam, sheet Menu berupa kartu putih membulat, dan panel menjadi kartu nyaris layar penuh dengan tombol **Tutup panel** besar yang aman dari bilah sistem.
- **Gerak dan anti-kedip dipertahankan.** Animasi hidup v0.3.4 disesuaikan ke permukaan baru, tetap hanya `transform` dan `opacity`, pengaturan **Hidup/Dikurangi** dan `prefers-reduced-motion` tetap berlaku, dan visual Otomatis/Ringan/Tajam, batas FPS, resolusi adaptif, serta jeda render tidak berubah. Dashboard tetap terang saat kantor malam; yang mengikuti jam asli adalah gedungnya.

## v0.3.4 — UI-nya hidup

Versi ini fokus satu hal: UI/UX yang terasa hidup, searah animasi halus harness modern seperti Antigravity, di dalam kantor yang memang sudah hidup. Chat langsung dan grup ala OpenBot **belum** dibuat di versi ini — itu menyusul setelah UI-nya beres. Fitur kantornya sama persis dengan v0.3.3.

- **Satu bahasa gerak di seluruh UI.** Panel laci meluncur masuk dan keluar dengan latar redup yang memudar di bawahnya, isinya menyusul sepersekian detik kemudian. Obrolan, kartu rapat, kartu ruangan, sheet Menu di HP, panduan awal, kolom chat, dan interior 360° semuanya pergi seperti datangnya — tidak ada permukaan yang berkedip muncul atau hilang. Berpindah panel juga lewat jalan yang sama: yang lama meluncur keluar, yang baru meluncur masuk.
- **Menu, tombol, dan tab menjawab sentuhan.** Pil menu dan tab yang aktif tumbuh di tempat barunya, indikator bilah bawah melebar, lencana tugas muncul dengan pantulan kecil, dan setiap tombol menekan dengan rasa yang sama. Isi tab, baris tugas, kartu tim, dan pesan chat naik halus; daftar panjang muncul berurutan sebentar, tidak diulur-ulur.
- **Karyawan yang bekerja kelihatan bekerja.** Tugas yang jalan punya batang pemindai (tidak pernah persen karangan), status tugas berganti dengan gerakan kecil, titik status berdenyut saat seseorang sibuk, dan yang lagi mengetik punya tiga titik dengan ritme yang sama di kartu chat dan di gelembung bicara di kantor. Gelembung bicara muncul dari ekornya, diam saat dibaca, lalu memudar. Notifikasi dan kartu izin muncul lembut — kartu izin tetap di atas segalanya, termasuk mode bersih, dan `Esc` tetap tidak bisa menyingkirkannya.
- **Mode bersih memudar.** Sidebar, bilah atas, dan bilah bawah mundur ke arah datangnya dan kartu panggung memudar, baru tata letaknya berubah sekali; memunculkan UI lagi berjalan sebaliknya.
- **Ringan tetap syaratnya.** Semua animasi UI hanya menggerakkan `transform` dan `opacity` — tidak ada layout, warna, bayangan, blur, atau filter yang dianimasikan — jadi canvas kantor di bawah panel yang bergerak tidak digambar ulang. Visual anti-kedip v0.3.1 tidak berubah: batas 30/20/60 FPS, resolusi adaptif, Otomatis/Ringan/Tajam, render jeda saat tab sembunyi atau panel besar terbuka, satu loop per scene. Gelembung bicara hanya membangunkan render di jendela masuk dan keluarnya yang pendek; tengahnya tetap cadence idle.
- **Bisa dimatikan.** **Pengaturan → Visual → Animasi UI**: **Hidup** atau **Dikurangi**, tersimpan lokal di browser ini dan berlaku seketika. Dikurangi berarti tanpa animasi UI sama sekali, bukan animasi lebih cepat. Kalau komputer atau HP-mu meminta gerak dikurangi (`prefers-reduced-motion`), permintaan sistem itu selalu menang apa pun pilihan di kantor.
- **Polesan visual**: tipografi sistem yang lebih rapi, bayangan lembut yang konsisten, fokus keyboard yang kelihatan, scrollbar panel yang tenang, warna terang/gelap yang dirapikan, dan panel yang ikut gelap saat kantor malam (19.00–05.00 jam kantor; siang mengikuti tema sistem). Navigasi v0.3.2, panel bisa ditutup dan mode bersih v0.3.3, target sentuh besar di HP, dan panel HP yang menyisakan area luar semuanya dipertahankan.

## v0.3.3 — panel bisa ditutup, kantor bisa dilihat bersih

Di v0.3.2 panel terasa tidak bisa ditutup: menu yang sedang aktif diklik lagi malah membuka panel yang sama, di HP panel menutupi seluruh layar jadi tidak ada area luar untuk diketuk, tombol silangnya kecil dan nyaris sewarna latar, panel editor karyawan kembali ke Tim bukannya menutup, dan sidebar, bilah atas, serta kolom chat memang tidak punya tombol sembunyi sama sekali. Semuanya diperbaiki di akarnya; fiturnya sama persis dengan v0.3.2.

- **Semua panel bisa ditutup dengan banyak jalan.** Tombol **Tutup** berlabel jelas dan kontras tinggi di kepala panel, klik atau ketuk kantor yang diredupkan di sebelah panel, tombol `Esc`, menu navigasi yang sama diklik sekali lagi, atau menu **Kantor**. Panel editor karyawan juga benar-benar menutup; tombol Batal di dalamnya tetap kembali ke Tim.
- **Di HP** panel tidak lagi menelan seluruh layar: ada jalur kantor yang tetap bisa diketuk di sebelahnya, dan tombol **Tutup panel** besar di bawah panel, gampang dijangkau jempol dan aman dari bilah sistem.
- **Mode lihat kantor bersih.** Tombol **Bersih** di bilah atas (di HP juga ada **Lihat kantor bersih tanpa UI** di sheet Menu), atau tombol `H` di keyboard, menyembunyikan seluruh UI — navigasi, bilah atas, bilah bawah, kolom chat, zoom, dan kartu panggung — jadi kantor tampil penuh tanpa gangguan. Kantornya tetap hidup dan tetap bisa diseret, dizoom, dan diketuk untuk berjalan. Satu tombol mata kecil di pojok kanan bawah memunculkan UI lagi; `H` dan `Esc` juga bisa. Mengklik karyawan atau papan catatan memunculkan UI kembali bersama obrolan atau panelnya.
- **Kartu izin berbahaya tetap muncul di atas segalanya**, termasuk saat UI disembunyikan, dan `Esc` tidak bisa menyingkirkannya.
- Navigasi rapi v0.3.2 dan visual ringan v0.3.1 tidak berubah: batas FPS, resolusi adaptif, mode Otomatis/Ringan/Tajam, render jeda saat tab sembunyi atau panel terbuka. Panel tetap melapisi canvas tanpa mengubah ukurannya; mode bersih mengubah ukuran panggung sekali saat masuk dan keluar, dan resize-nya tetap digabung seperti sebelumnya.

## v0.3.2 — satu navigasi, tombol tidak lagi di mana-mana

Kerangka UI-nya dirancang ulang seperti aplikasi harness lain. Fiturnya sama persis dengan v0.3.1; yang berubah tempat tombolnya.

- **Satu navigasi utama.** Di layar lebar ada sidebar kiri ramping — rel ikon di tablet, ikon + label di layar besar — berisi **Kantor**, **Tim**, **Tugas**, **Rapat**, **Papan**, **Harness**, **Skill & MCP**, **Delegasi**, dan **Pengaturan** di bawah. Menu yang sedang dibuka kelihatan aktif; tugas dan delegasi yang jalan punya angka kecil, harness yang belum diatur punya titik kuning.
- **Di HP**, bilah bawah berisi Kantor, Tim, Tugas, Rapat, dan **Menu** — Papan, Harness, Skill & MCP, Delegasi, dan Pengaturan ada satu ketukan di sheet Menu itu, dengan target sentuh besar. Panelnya layar penuh.
- **Kantor jadi panggung bersih di tengah.** Tidak ada lagi tombol fitur melayang di atas, di samping, dan di bawah kantor. Yang tinggal di panggung hanya yang memang milik panggung: zoom kamera, kartu ruangan/karyawan yang sedang dibuka, panduan awal, dan satu kolom chat di bawah (emote ada di dalam kolom chat itu).
- **Bilah atas tipis**: nama kantor, status harness utama, mode visual, ruangan dan jumlah orang di layar lebar, plus jam dan siklus siang-malam.
- **Panelnya satu bentuk**: laci di kanan panggung di layar lebar, layar penuh di HP, dibuka dari navigasi utama, satu dalam satu waktu, ditutup tombol silang, klik di luar panel, atau `Esc`. Skill dan server MCP jadi dua tab di panel **Skill & MCP**; karakter, kantor, tempat ibadah, dan kualitas visual jadi tab di **Pengaturan**. Aksi yang hanya relevan di dalam panel tetap tinggal di panelnya.
- **Kartu izin berbahaya tetap di lapisan teratas**, di atas panel mana pun, dan tetap tidak bisa dimatikan.
- Visual ringan v0.3.1 tidak berubah: batas FPS, resolusi adaptif, mode Otomatis/Ringan/Tajam, render jeda saat tab sembunyi atau panel terbuka. Panel melapisi canvas tanpa mengubah ukurannya, jadi kantor yang jeda tidak digambar ulang, dan navigasi barunya tidak menambah beban gambar.

## Perbaikan v0.3.1 — visual lebih ringan

- **Kualitas visual Otomatis/Ringan/Tajam** dari **Pengaturan → Visual**. Bawaannya **Otomatis** yang aman untuk laptop lemah, dan pilihanmu tersimpan lokal di browser ini.
- Render kantor dan interior 360° tidak lagi mengejar refresh rate layar: Otomatis maksimal **30 FPS**, Ringan **20 FPS**, Tajam **60 FPS**. Resolusi canvas dibatasi lewat DPR dan budget total piksel; Otomatis menurunkannya sendiri secara bertahap kalau frame lambat berulang.
- Kantor yang diam hanya digambar pada cadence idle, lapisan statis tetap di-bake lalu di-blit, resize yang beruntun digabung, dan loop berhenti saat tab tidak terlihat atau panel besar terbuka. Interior 360°/WebGL hanya dibuat saat masuk ruangan dan dibuang saat keluar.
- Skill dan MCP tidak lagi tersembunyi di bawah panel Harness; sejak v0.3.2 keduanya ada di menu **Skill & MCP** di navigasi utama.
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
- **v0.3.1 — visual ringan**: batas FPS dan resolusi adaptif, jeda render, dan pengaturan kualitas visual.
- **v0.3.2 — navigasi rapi**: satu navigasi utama seperti harness lain — sidebar di layar lebar, bilah bawah + Menu di HP — panel laci yang konsisten, dan kantor yang bersih di tengah.
- **v0.3.3 — panel bisa ditutup**: semua panel ditutup tombol Tutup berlabel, klik di luar, `Esc`, atau menu yang sama sekali lagi, plus mode lihat kantor bersih tanpa UI.
- **v0.3.4 — UI hidup**: satu bahasa gerak ala harness modern di seluruh UI — panel meluncur masuk/keluar, kartu dan indikator lembut, gelembung bicara halus, mode bersih memudar — hanya transform dan opacity, dengan pengaturan mengurangi animasi.
- **v0.3.5 — bahasa desain dashboard**: sidebar putih membulat dengan pil aktif hitam, kantor sebagai panggung membulat, panel kartu melayang, kartu putih/hitam/berbingkai, statistik besar dan avatar bertumpuk — UI putih, hitam, dan abu lembut saja, dengan animasi hidup dan visual anti-kedip yang sama.
- **v0.3.6 — sidebar bisa ditutup**: kolom chat bawah dihapus, sidebar penuh/rel ikon/sembunyi dengan pilihan tersimpan lokal, dan bilah atas satu baris tipis yang selalu terlihat, termasuk di mode bersih.
- **v0.3.7 — kapsul dan menu**: hanya sidebar kiri kapsul di dalam kapsul dan bilah atas setengah kapsul, tanpa bingkai kantor, rel ikon tanpa scrollbar, Tim/Delegasi/Harness/Pengaturan menggantikan area kantor dan Skill & MCP/Tugas/Rapat/Papan melayang di atas kantor yang tetap hidup.
- **v0.3.8: kapsul asli**: radius rel dan bilah atas tepat setengah ukurannya, sidebar konsentris, tidak ada latar atau bayangan yang bocor di sudut, kapsul HP bersih, dan tangga radius serta tipografi anti-slop.
- **v0.3.9: chat dan grup**: chat langsung, grup biasa dan ruangan, mention dan sahutan terbatas, status dan notifikasi, berkas/gambar/voice lokal, kemampuan model, tugas dari chat, dan kapsul atas tanpa background persegi.
- **v0.3.10: mode chat sidebar**: daftar percakapan lebih lebar menggantikan sidebar kiri, cari dan semat lokal, pratinjau satu baris titik-titik, kepala utas profil/pengaturan, saklar Pesan/Tugas yang jelas, sudut kapsul konsentris, dan daftar ke utas di HP.
- **v0.3.11: desain Figma, warna dilembutkan**: sidebar datar dengan aktivitas asli dan profil pemilik, filter Semua/Langsung/Grup, Pengaturan berkolom, harness kosong yang jelas, navigasi HP Kantor/Chat/Tim/Tugas/Lainnya, serta arang lembut, kertas hangat, dan aksen kantor redup menggantikan kapsul hitam-putih keras.
- **v0.3.12: teks sidebar utuh, status harness nyata**: nama, menu, status, dan profil membungkus tanpa huruf terpotong, pratinjau tetap titik-titik satu baris, dan 12 jalur harness menunjukkan Terhubung, Belum dites, Belum diatur, atau Gagal dari konfigurasi persis serta tes atau panggilan terakhirnya.
- **v0.3.13: enam menu, katalog MCP**: navigasi digabung jadi Kantor, Chat, Tim, Kerja, Alat, dan Pengaturan, plus 22 preset MCP resmi yang tinggal diisi token, kunci, atau foldernya lalu dites beneran.
- **v0.3.14: chat clean**: bilah atas kantor hilang di Chat, kepala utas ramping satu baris, komposer satu baris dengan tugas sebagai tombol kecil, centang terkirim/dibaca dari job yang benar-benar dimulai, balas dengan kutipan, dan draf per percakapan.
- **v0.3.15: gelembung dan daftar chat** (versi ini): gelembung karyawan rata kiri dan bos rata kanan dengan lebar 65 sampai 75% utas, baris percakapan ringkas dua baris dengan avatar kecil, jam, pratinjau, lencana belum dibaca, dan pin kecil, tanpa otak atau status online di daftar.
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

Buka **Alat → Harness** (di HP: **Lainnya → Alat**). Pilih satu jalur, lengkapi pengaturannya, klik **Jadikan harness utama**, **Tes koneksi**, lalu **Simpan pengaturan harness**. Semua karyawan baru otomatis memakai harness utama ini. Label **Terhubung** hanya muncul setelah tes atau panggilan nyata untuk konfigurasi persis itu berhasil; kolom lengkap yang belum dibuktikan bertuliskan **Belum dites**, kolom wajib yang kosong **Belum diatur**, dan hasil terakhir yang gagal **Gagal**. Mengubah model, endpoint, kunci, perintah, agent, atau folder OpenBot membuat jalur itu perlu dibuktikan lagi.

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

Klik **Tambah karyawan** dari panduan awal atau menu **Tim**.

1. Pilih Robot Muse/Karakter 1–7 dari pustaka, atau upload gambar sendiri.
2. Isi nama, jabatan bila perlu, dan jobdesk-nya.
3. **Otak (harness)** biarkan "Ikuti harness utama", atau ganti khusus karyawan ini.
4. **Izin alat** biarkan ikut kantor, atau atur sendiri.
5. Folder kerja boleh kosong — tiap karyawan dapat subfoldernya sendiri di folder kerja kantor (`data/workspace` secara bawaan).
6. Klik **Masukkan ke kantor**.

Versi ini menampung maksimal **8 karyawan**, sesuai kursi ruang rapat. Untuk upload, hasil paling rapi memakai satu karakter tampak penuh dengan latar transparan, PNG atau WebP.

## 3. Izin alat

Di panel **Harness** ada mode izin kantor; tiap karyawan bisa diganti sendiri di panel Tim.

- **Tanya semua** (bawaan) — setiap aksi alat minta izin dulu.
- **Tanya yang berbahaya** — baca file dan lihat folder bebas; tulis file dan perintah terminal ditanya.
- **Bebas** — karyawan jalan sendiri di folder kerjanya.

Apa pun modenya, **tugas berbahaya selalu minta izin dan tidak bisa dimatikan**: hapus file, perintah terminal merusak, keluar folder kerja, kirim data ke luar, install, push ke GitHub, dan yang mengeluarkan biaya. Kartu izin muncul di kantor dengan aksi persisnya — path, isi file lengkap, atau perintah terminalnya — dan karyawan berhenti menunggu sampai kamu setuju atau tolak. Aksi yang ditolak tidak dijalankan, dan itu dicatat di hasil tugas.

Mode bebas berarti kamu percaya karyawan itu di folder kerjanya. Klasifikasi perintah terminal adalah pagar, bukan sandbox sempurna — untuk pekerjaan yang tidak kamu percaya, pakai tanya semua.

## 4. Skill dan server MCP

Buka **Alat**. Tabnya **Harness, Skill, MCP Katalog, dan MCP Saya**. Di HP: **Lainnya → Alat**.

**MCP Katalog.** Cari presetnya atau saring per kategori, ketuk **Sambungkan**, isi token, kunci, atau folder yang diminta, centang karyawan yang boleh memakai, lalu ketuk **Sambungkan dan tes**. Perintah atau endpoint-nya sudah diisi dari preset resmi. Mexoffice menghubungi server itu dan membaca alatnya; hanya tes yang lolos yang berstatus **Terhubung**. Tes yang gagal tetap tersimpan sebagai **Gagal** beserta alasannya, tanpa memasangkan alat ke siapa pun. Menyambungkan ulang preset yang sama mengganti isian server itu di tempat, bukan membuat kembaran.

Semua alat dari preset yang lolos dipasangkan ke karyawan yang dicentang. Kurangi satu-satu dari **Tim → Skill & alat** bila karyawan itu tidak perlu semuanya. Bila tidak ada yang dicentang, servernya tetap tersimpan di **MCP Saya** dan alatnya bisa dipasang nanti. Token, kunci, env, dan header tinggal di `data/config.json` lokal; browser hanya melihat namanya, bukan nilainya.

| Preset resmi | Kategori | Sambungan siap pakai | Yang kamu isi |
| --- | --- | --- | --- |
| Filesystem | Lokal | `npx -y @modelcontextprotocol/server-filesystem` | Satu folder |
| Fetch | Web | `uvx mcp-server-fetch` | Tidak ada; butuh `uvx` |
| Git | Kode | `uvx mcp-server-git` | Folder repository; butuh `uvx` dan Git |
| Memory | Lokal | `npx -y @modelcontextprotocol/server-memory` | Tidak ada |
| Sequential Thinking | Lokal | `npx -y @modelcontextprotocol/server-sequential-thinking` | Tidak ada |
| Time | Lokal | `uvx mcp-server-time` | Zona waktu IANA, boleh kosong; butuh `uvx` |
| Playwright | Web | `npx @playwright/mcp@latest` | Tidak ada |
| Context7 | Kode | `npx -y @upstash/context7-mcp` | API key, boleh kosong |
| GitHub | Kode | `https://api.githubcopilot.com/mcp/` | Personal access token |
| Notion | Kerja tim | `npx -y @notionhq/notion-mcp-server` | Token integrasi |
| Linear | Kerja tim | `https://mcp.linear.app/mcp` | API key |
| Slack | Kerja tim | `https://mcp.slack.com/mcp` | Perlu OAuth; belum bisa disambungkan |
| Sentry | Kode | `npx -y @sentry/mcp-server` | Access token |
| Supabase | Data | `https://mcp.supabase.com/mcp` | Personal access token; project ref sangat disarankan |
| Gmail | Google | `https://gmailmcp.googleapis.com/mcp/v1` | Access token OAuth Google |
| Google Drive | Google | `https://drivemcp.googleapis.com/mcp/v1` | Access token OAuth Google |
| Google Calendar | Google | `https://calendarmcp.googleapis.com/mcp/v1` | Access token OAuth Google |
| Figma | Desain | `http://127.0.0.1:3845/mcp` | Tidak ada; nyalakan MCP di Figma desktop |
| Stripe | Bisnis | `https://mcp.stripe.com` | Agent API key terbatas |
| Brave Search | Web | `npx -y @brave/brave-search-mcp-server --transport stdio` | API key |
| Exa | Web | `https://mcp.exa.ai/mcp` | API key, boleh kosong |
| Tavily | Web | `https://mcp.tavily.com/mcp/` | API key |

Mexoffice belum bisa menyelesaikan login OAuth browser untuk MCP. Karena itu Slack, yang server resminya hanya menerima OAuth lewat aplikasi Slack internal atau Marketplace, ditandai **Perlu OAuth** tanpa formulir sambung. Remote Notion `https://mcp.notion.com/mcp` dan Sentry `https://mcp.sentry.dev/mcp` memakai OAuth, jadi presetnya memakai paket lokal resmi dengan token. Remote Figma `https://mcp.figma.com/mcp` juga OAuth, jadi presetnya menyambung ke Figma desktop lokal dan butuh paket serta kursi yang mendukung Dev Mode. Gmail, Drive, dan Calendar butuh proyek Google Cloud dengan API MCP-nya aktif; access token Google berumur pendek, jadi sambungkan ulang saat kedaluwarsa.

**MCP Saya dan server manual.** Server dari katalog dan server manual tinggal di tab yang sama, lengkap dengan status, alat, dan karyawan yang memakainya. Untuk server lain, ketuk **Tambah manual**, lalu pilih:

- **Stdio lokal**: perintah program MCP di komputermu (misalnya `npx`, `node`, `uvx`, atau path programnya), argumen satu per baris, dan environment variable `NAMA=nilai` per baris. Servernya dijalankan hanya saat alatnya dibaca atau dipakai.
- **HTTP**: URL endpoint MCP (HTTPS, atau HTTP di localhost), token bearer, dan header lain bila perlu. Jawaban JSON dan text/event-stream sama-sama dibaca.

Klik **Pasang dan lihat alatnya**: mexoffice menghubungi server itu, menanyakan daftar alatnya, dan menampilkannya dengan tingkat bahayanya. **Lihat alat lagi** membaca ulang daftarnya kapan saja. Hanya pasang server yang kamu percaya, karena server stdio adalah program lokal di komputermu. Taruh kunci di kolom token/env/header, bukan di argumen. Untuk mengganti kunci atau perintah server manual, hapus lalu pasang lagi; preset katalog cukup disambungkan ulang.

Karyawan hanya melihat alat yang dipasangkan ke dia, langsung atau lewat skill. Alat lain ditolak server mexoffice walaupun otaknya memintanya.

Tingkat alat MCP: yang dinyatakan server hanya membaca adalah aksi biasa, yang dinyatakan tidak merusak berisiko, dan sisanya — yang merusak, mengirim ke luar, mengeluarkan biaya, menjalankan kode, atau **tidak dinyatakan apa-apa** — berbahaya dan selalu minta izin. Itu pagar yang hati-hati, bukan jaminan tentang isi server MCP-nya: untuk server yang belum kamu kenal, pakai mode tanya semua.

**Skill.** Buka tab **Skill** di panel yang sama. Skill adalah instruksi + alat yang diizinkan, seperti peralatan di meja karyawan. Empat skill contoh generik sudah tersedia dan tidak membawa nama atau jobdesk siapa pun. **Buat skill sendiri** untuk menulis nama, keterangan, instruksi, dan alat yang diizinkan — alat kantor dan alat MCP. Alat MCP di dalam skill ikut terpasang ke karyawan yang memakai skill itu. Pasang dan lepas skill per karyawan dari nama karyawan di tab Skill atau **Tim → Skill & alat**; skill dan alat tiap karyawan kelihatan di kartu timnya.

Alat kantor bawaan — file dan terminal di folder kerja — adalah peralatan standar semua karyawan, tetap sesuai mode izin. Skill menambah instruksi dan alat MCP; ia tidak mematikan kartu izin.

## 5. Delegasi dan tindak lanjut rapat

Buka **Kerja → Delegasi**. Delegasi jalan saat tugas dikerjakan, bukan tombol terpisah di tengah jalan: pastikan ada minimal dua karyawan dengan jobdesk berbeda, pilih satu koordinator, lalu kasih tugas besar yang memang punya bagian jobdesk rekan lain. Panelnya menyediakan tombol **Pakai contoh tugas delegasi**:

> Koordinasikan pekerjaan ini: [tulis tujuan proyeknya]. Pecah jadi bagian-bagian yang jelas. Kerjakan sendiri bagian yang sesuai jobdeskmu, lalu delegasikan minimal satu sub-tugas yang berdiri sendiri ke rekan yang jobdesk-nya paling cocok. Tunggu hasilnya, periksa, lalu rangkum jadi hasil akhir yang rapi. Sebutkan siapa mengerjakan bagian apa.

Ganti bagian dalam kurung dengan proyekmu. Contoh itu membuat alasan delegasinya jelas; tugas kecil yang bisa selesai sendiri memang tidak perlu didelegasikan, dan keputusan membagi kerja tetap dibuat karyawan saat tugas berjalan. Sub-tugas masuk **antrean** rekan yang dipilih — satu karyawan satu tugas dalam satu waktu — lalu hasilnya kembali ke koordinator untuk dirangkum. Di **Pohon tugas delegasi**, sub-tugas menjorok di bawah induknya dengan tingkat, induk, siapa yang mengerjakan, dan statusnya: antrean, dikerjakan, selesai, atau belum berhasil. Bagian Delegasi yang sama juga ditunjuk dari papan **Tugas**.

Batasnya ditegakkan server, bukan cuma diminta ke model: kedalaman maksimal **2**, maksimal **4 sub-tugas per tugas** dan **12 tugas per pohon**, tidak boleh mendelegasikan ke diri sendiri, tidak boleh melingkar ke orang yang sudah ada di rantai tugas, dan dua pohon tugas tidak boleh saling menunggu. Delegasi juga tidak bisa mengelak izin: aksi berbahaya di sub-tugas tetap berhenti dan memunculkan kartu izinmu. Hasil delegasi masuk memori karyawan yang mengerjakan, karyawan yang mendelegasikan, dan memori kantor.

Tindak lanjut **rapat** sekarang tugas nyata: **Jalankan semua tindak lanjut**, atau jalankan satu-satu dari kartu rapatnya. Karyawan yang lagi sibuk mengantre, tindak lanjut yang sama tidak dijalankan dua kali, dan tiap tugas rapat boleh mendelegasikan lagi sesuai batas yang sama.

## 6. Memori

- **Memori kantor** ada di **Alat → Harness**: dibaca semua karyawan, keputusan rapat ditambahkan sendiri ke sini.
- **Memori karyawan** ada di editor tiap karyawan di panel Tim: hasil tugasnya ditambahkan sendiri.

Dua-duanya teks biasa yang bisa kamu lihat, edit, atau hapus kapan saja. Tidak ada memori tersembunyi.

## 7. Animasi UI, kualitas visual, dan layar berkedip

Buka **Pengaturan → Visual** (di HP: **Lainnya → Pengaturan**). Di atas ada **Animasi UI** — **Hidup** (bawaan) atau **Dikurangi** (tanpa animasi UI sama sekali); permintaan gerak dikurangi dari sistemmu selalu menang. Di bawahnya kualitas visual kantornya:

- **Otomatis** (bawaan aman) — kantor dan interior 360° maksimal 30 FPS, kantor diam 5 FPS, DPR canvas maksimal 1,5 dan totalnya maksimal 3 juta piksel. Kalau frame lambat berulang, resolusi turun bertahap dan tidak naik-turun selama sesi. Interior memakai GPU low-power tanpa antialias.
- **Ringan** — maksimal 20 FPS, kantor diam 4 FPS, DPR maksimal 1 dan total canvas maksimal 2,2 juta piksel, dengan lapisan gambar statis yang lebih kecil. Ini pilihan pertama untuk laptop lemah, panas, atau yang layarnya pernah berkedip.
- **Tajam** — maksimal 60 FPS, kantor diam 8 FPS, DPR maksimal 2 dan total canvas maksimal 8,5 juta piksel, plus antialias di interior 360°. Untuk komputer dengan GPU kuat; batas total piksel tetap berlaku.

Di semua mode hanya ada satu loop kantor dan satu loop interior. Tab yang tidak terlihat atau panel besar yang terbuka menghentikan loop kantor; kantor yang tidak berubah tidak digambar ulang penuh pada FPS aktif; furnitur dan latar statis di-bake lalu di-blit; resize beruntun digabung; dan WebGL interior hanya dibuat saat kamu masuk ruangan, lalu tekstur, buffer, program, dan konteksnya dibuang saat keluar. Pilihan kualitas tersimpan di `localStorage` browser ini, bukan di folder `data/`.

Kalau **seluruh layar laptop berkedip**, bukan cuma tab kantornya, penyebabnya bisa driver GPU yang tidak stabil saat diberi canvas besar terus-menerus. Sejak v0.3.1 pemicu yang paling masuk akal itu dikurangi, tetapi tidak bisa menjamin driver atau hardware yang bermasalah pasti sembuh. Lakukan ini:

1. Kalau tampilannya masih bisa dipakai, pilih **Pengaturan → Visual → Ringan**. Kalau tidak, tutup tab mexoffice dan hentikan servernya dengan `Ctrl+C` bila perlu.
2. Restart browser atau laptopnya, lalu buka mexoffice lagi dan pilih **Ringan**.
3. Perbarui driver GPU dan browser. Kalau masih terjadi, coba browser lain untuk membedakan masalah browser dari driver.
4. Kalau layar tetap berkedip tanpa mexoffice dibuka, periksa driver dan hardware laptopnya; itu di luar yang bisa diperbaiki kantor ini.

## 8. Pakai kantornya

- Seret layar untuk menggeser kamera; ketuk lantai untuk berjalan.
- Ketuk ruangan yang sama tiga kali cepat untuk zoom, lalu **Masuk** untuk interior 360°.
- Ketuk karyawan untuk ngobrol (tanpa alat), atau buka **Chat** untuk riwayat langsung, grup, berkas, voice note, dan tugas dari percakapan yang sama.
- **Kerja → Tugas** untuk pekerjaan sungguhan dengan alat, antrean, dan kartu izin.
- Semua fitur dari enam menu: Kantor, Chat, Tim, Kerja, Alat, dan profil dengan Pengaturan di bawah. Sidebar datar di layar lebar bisa dilipat jadi rel ikon atau disembunyikan penuh, lalu dimunculkan lagi dari tombol kecil di bilah atas. Di HP navigasi bawahnya Kantor, Chat, Tim, Kerja, dan Lainnya. Bilah atas tipisnya selalu terlihat, termasuk di mode bersih.
- **Kerja** memegang Tugas, Rapat, Papan, dan Delegasi. **Alat** memegang Harness, Skill, MCP Katalog, dan MCP Saya.
- **Tim → Skill & alat** untuk memasang skill dan alat MCP ke satu karyawan.
- **Kerja → Rapat** untuk mengumpulkan semua karyawan; tiap orang bicara dengan otaknya sendiri, dan tindak lanjutnya bisa dijalankan jadi tugas.
- **Alat → Harness** untuk otak, izin, dan memori kantor.
- **Kerja → Papan** untuk catatan, **Pengaturan** untuk nama, kantor, tampilan, tempat ibadah, kota jadwal sholat, animasi UI, dan kualitas visual Otomatis/Ringan/Tajam.
- Di keyboard: WASD/tombol panah, `E` untuk berinteraksi, `Esc` untuk menutup panel atau kembali.

Tempat ibadah bisa dipilih menjadi masjid, gereja, klenteng, pura, vihara, atau ruang tenang. Untuk masjid, jadwal sholat dihitung dari kota yang dipilih dan bisa berbeda beberapa menit dari jadwal resmi setempat.

## Data lokal dan keamanan

- `data/office.json` — profil, karyawan, skill sendiri, memori, catatan, pohon tugas, rapat, grup dan riwayat chat, metadata berkas, antrean, notifikasi, dan pengaturan chat.
- `data/chat-files/` — byte gambar, dokumen, voice note, dan berkas hasil chat.
- `data/config.json`: harness, model, endpoint, kunci lokal, hasil tes atau panggilan terakhir per konfigurasi, dan server MCP termasuk token/env/header-nya.
- `data/workspace/` — folder kerja karyawan, kalau tidak kamu ganti.

Pengaturan kualitas visual, animasi UI, bentuk sidebar, dan sematan percakapan tersimpan terpisah di `localStorage` browser. Folder `data/` masuk `.gitignore`. Kunci tidak pernah dikirim balik ke browser dan tidak ikut repo. Login CLI tetap milik CLI-nya; token OpenBot dibaca saat tugas jalan dan tidak disimpan. Untuk backup, berhenti dulu servernya lalu salin folder `data/`.

Secara bawaan server hanya mendengarkan `127.0.0.1`. mexoffice belum punya login atau multi-user, dan karyawan bisa menjalankan alat di komputermu sesuai izinmu — **jangan buka server ini langsung ke internet**.

Upgrade dari v0.1: provider aktifmu menjadi harness utama dan kuncinya ikut terbawa; karyawan lama mengikuti harness utama sampai otaknya kamu ganti. Upgrade dari v0.2: karyawan lama mulai tanpa skill dan alat MCP, tugas lama menjadi akar pohonnya sendiri, dan tugas yang masih antre lanjut dari antreannya. Upgrade dari v0.3.0 tidak mengubah data; visual mulai di Otomatis sampai kamu memilih mode lain. Upgrade ke v0.3.2 juga tidak mengubah data apa pun — hanya kerangka UI-nya yang dirapikan. Upgrade ke v0.3.3 sama: tidak ada data yang berubah, hanya panel yang sekarang bisa ditutup dan mode lihat kantor bersih. Upgrade ke v0.3.4 juga tidak mengubah data; animasi UI mulai di Hidup sampai kamu memilih Dikurangi, dan permintaan gerak dikurangi dari sistemmu selalu menang. Upgrade ke v0.3.5 juga tidak mengubah data apa pun — hanya bahasa desain UI-nya yang dirombak menjadi dashboard putih, hitam, dan abu lembut. Upgrade ke v0.3.6 sama: tidak ada data yang berubah, kolom chat bawah dihapus, sidebar mulai dalam bentuk penuh sampai kamu melipat atau menyembunyikannya, dan bilah atasnya jadi tipis dan selalu terlihat. Upgrade ke v0.3.7 juga tidak mengubah data apa pun — hanya bentuk shell-nya jadi kapsul tanpa bingkai dan menu-menunya dibagi jadi halaman penuh dan panel melayang; pilihan bentuk sidebar-mu tetap terbaca. Upgrade ke v0.3.8 juga tidak mengubah data: hanya geometri kapsul, tangga radius, bayangan, dan hierarki tipografi shell serta halaman yang diperbaiki. Upgrade ke v0.3.9 menambahkan chat kosong, koreksi kemampuan kosong, dan pengaturan notifikasi/transkripsi tanpa menghapus karyawan, tugas, rapat, catatan, atau memori lama. Upgrade ke v0.3.10 tidak mengubah data kantor atau chat; daftar percakapan pindah ke sidebar, bentuk sidebar tersimpan tetap terbaca, dan sematan mulai kosong sampai kamu menyematkan percakapan. Upgrade ke v0.3.11 juga tidak mengubah data, server, atau preferensi sidebar dan sematan; hanya struktur dan warna UI browser yang berubah, dan filter chat mulai di Semua. Upgrade ke v0.3.12 tidak menghapus karyawan, chat, tugas, atau pengaturan lama. Catatan status harness mulai kosong karena versi lama tidak menyimpan bukti tes terakhir, jadi jalur lengkap mulai Belum dites sampai dites atau dipakai sekali. Upgrade ke v0.3.13 tidak menghapus karyawan, chat, tugas, skill, server MCP manual, atau pengaturan lama. Menu digabung di browser, katalog mulai belum tersambung, dan batas server MCP naik dari 12 menjadi 32 supaya katalog dan server manual muat bersama. Upgrade ke v0.3.14 tidak menghapus karyawan, chat, tugas, grup, skill, MCP, atau pengaturan lama. Pesan lama mulai tanpa kutipan dan tanpa tanda dibaca karyawan, karena data itu memang belum pernah disimpan; centang dua hanya menyala untuk job yang dimulai sesudah upgrade. Upgrade ke v0.3.15 tidak mengubah data, server, riwayat chat, draf, atau sematan; hanya tempat gelembung dan ukuran baris daftar chat di browser yang dibetulkan.

## Verifikasi

```bash
node scripts/verify.mjs
```

Menjalankan server dengan data sementara plus mock semua format HTTP, CLI palsu, OpenBot palsu, program MCP stdio lokal, dan endpoint MCP HTTP mock, lalu memeriksa regresi v0.2 dan v0.3: MCP stdio/HTTP dan kartu izinnya, karyawan tanpa alat yang ditolak, skill contoh dan sendiri, delegasi dua otak berbeda, antrean, pohon tugas, semua batas delegasi, tindak lanjut rapat, memori, dan tidak adanya rekam tur. Untuk v0.3.1, script yang sama mengimpor modul kualitas visual yang dipakai bundle dan membuktikan batas 30/20/60 FPS pada input 240 Hz, batas DPR dan total piksel, penurunan resolusi adaptif, jeda tab/panel, satu loop per scene, pembuangan interior. Untuk v0.3.2, pemeriksaan yang sama membuktikan satu navigasi utama berisi semua menu (sidebar dan bilah bawah dari definisi yang sama), tidak ada tombol fitur melayang tersebar di panggung kantor, satu panel yang konsisten, kartu izin di lapisan teratas, dan mode visual ringan tetap sama. Untuk v0.3.3, script yang sama mengimpor modul status UI yang dipakai bundle dan membuktikan tiap panel ditutup menu yang sama, menu Kantor, dan `Esc`, mode bersih menutup semua lapisan UI, pintasan `H` tidak mengganggu kolom teks, dan source/bundle-nya membuktikan tombol Tutup berlabel, area luar yang bisa diketuk, tombol jempol di HP, satu tombol tampilkan UI, dan kartu izin yang tetap di atas. Untuk v0.3.4, script yang sama mengimpor modul gerak yang dipakai bundle dan canvas dan membuktikan pengaturan animasi, kemenangan `prefers-reduced-motion` sistem, durasi yang runtuh ke nol, dan jendela gerak gelembung yang terbatas — lalu membaca CSS sungguhan untuk membuktikan setiap keyframes dan transisi hanya menyentuh transform dan opacity, panel/kartu/mode bersih/indikator memakai bahasa gerak yang sama, dan tidak ada loop render baru. Untuk v0.3.5, script yang sama membaca source dan bundle CSS sungguhan untuk membuktikan token putih-hitam-abu, sidebar berlabel dengan pil aktif hitam dan status nyata, panggung membulat, panel kartu melayang, statistik dan avatar bertumpuk, bilah bawah HP membulat, kartu izin berbahaya berbingkai putih, dan dashboard yang tetap terang saat kantor malam. Untuk v0.3.6, script yang sama mengimpor modul status UI yang dipakai bundle dan membuktikan sidebar dilipat jadi rel ikon, dibuka penuh lagi, disembunyikan penuh, dan dimunculkan lagi, plus mode bersih yang bilah atasnya tetap ada — lalu membaca source dan bundle sungguhan untuk membuktikan kolom chat bawah sudah tidak ada, emote tinggal satu tombol kecil, pilihan sidebar tersimpan lokal, bilah atas satu baris tipis yang tidak punya jalan untuk disembunyikan, bilah bawah HP tetap, dan kartu izin tetap di atas. Untuk v0.3.7, script yang sama mengimpor pembagian menu yang dipakai bundle dan membuktikan Tim, Delegasi, Harness, dan Pengaturan menggantikan area kantor sementara Skill & MCP, Tugas, Rapat, dan Papan melayang tanpa menjeda canvas — lalu membaca source dan bundle sungguhan untuk membuktikan bingkai panggung sudah tidak ada, kapsul sidebar dan bilah atas ada di bundle CSS, rel ikon tidak pernah menggambar scrollbar dan pil aktifnya muat secara hitungan lebar, sidebar sembunyi membuat bilah atas memanjang ke kiri, dan kartu izin tetap di atas. Untuk v0.3.8, script yang sama membaca angka CSS dari source dan bundle lalu membuktikan rel 100/76px memakai radius 50/38px, bilah atas 56px memakai radius 28px, pusat lengkungan sidebar sama pada semua lebar, latar gelap hanya ada di area kantor, bilah atas tidak punya bayangan jatuh, celah 12px hilang saat sidebar sembunyi, kapsul HP ada di bundle, dan radius permukaan kerja hanya 16/20/24px. Untuk v0.3.9, script yang sama menjalankan chat langsung dan grup ujung-ke-ujung dengan mock otak: mention, maksimum penyahut, cooldown, grup ruangan, status sibuk/terputus, belum dibaca, gambar vision dan penolakan/alihan, ekstraksi TXT/DOCX/PDF, batas dan privasi berkas, transkripsi lokal mock, balasan berkas dan voice, tugas serta izin berbahaya dari chat, restart antrean, dan CSS bundle kapsul atas absolut di kolom transparan. Untuk v0.3.10, script yang sama mengimpor status mode chat yang dipakai bundle dan membuktikan Chat menggantikan sidebar penuh, rel, dan sembunyi lalu memulihkannya, cari dan sematan tidak menggandakan percakapan, HP mulai dari daftar, sidebar chat lebih lebar dari menu di dua breakpoint, inset dan pusat lengkungan rel/menu/chat konsentris, pratinjau ellipsis serta track daftar aman ada di bundle, dan kepala utas serta saklar Pesan/Tugas terhubung ke permukaan aslinya. Untuk v0.3.11, pemeriksaan kapsul diganti struktur Figma dari modul, source, dan bundle: filter Semua/Langsung/Grup, sidebar dan bilah datar, aktivitas serta profil asli, Pengaturan berkolom, harness kosong, navigasi HP, token arang dan kertas hangat, kontras AA yang dihitung, dan tidak adanya hitam pekat atau putih keras dominan di tema UI. Untuk v0.3.12, mock yang sama membuktikan keadaan awal 12 jalur tanpa status karangan, draf yang tidak menimpa konfigurasi tersimpan, 12 tes berhasil, perubahan model, endpoint, kunci, dan perintah CLI, kegagalan HTTP dan CLI tanpa kebocoran kunci, chat Belum dites yang menjadi Terhubung dari panggilan nyata, serta status persis yang bertahan setelah restart. Source dan bundle juga membuktikan teks penting sidebar penuh, rel, chat, bilah atas, dan HP membungkus utuh, pratinjau satu baris punya tinggi baris aman, dan indikator utama serta karyawan tampil di Harness, sidebar, rel, bilah atas, HP, Tim, Tugas, dialog, dan chat. Untuk v0.3.13, script yang sama mengimpor menu dan katalog persis yang dipakai browser serta server, membuktikan tepat enam menu, tab Kerja dan Alat, panel melayang dan halaman penuh, 22 preset dengan perintah atau endpoint persis, cari dan saringan kategori, isian wajib, serta jalur OAuth yang jujur. Preset Context7 disambungkan lewat `npx` mock dan Figma lewat mock HTTP di port desktop resminya; kegagalan Brave, penolakan Slack, karyawan tercentang, rahasia yang tidak bocor, dan keadaan sesudah restart juga diperiksa. Bila port 3845 sedang dipakai Figma asli, verify berhenti dengan pesan untuk menutupnya, bukan melewati tes HTTP diam-diam. Untuk v0.3.14, script yang sama mengimpor modul utas bersih yang dipakai bundle dan membuktikan draf per percakapan, status kepala satu baris, centang dari keadaan server, serta pemisah tanggal; mock chat membuktikan kutipan hanya dari percakapan yang sama dan ikut masuk konteks karyawan serta brief tugas, tanda dibaca hanya saat job karyawan dimulai, pesan yang tidak membangunkan siapa pun tetap centang satu, dan keduanya bertahan setelah restart. Source dan bundle membuktikan bilah atas kantor hilang di Chat, kepala utas ramping tanpa otak atau lencana, komposer satu baris tanpa saklar besar, baris tugas kecil, tekan lama, dan Enter untuk kirim. Untuk v0.3.15, script yang sama mengimpor cap waktu daftar yang dipakai bundle dan membuktikan jam hari ini, Kemarin, tanggal pendek, serta percakapan tanpa pesan yang tidak diberi cap karangan. Source dan bundle juga membuktikan kolom pesan tidak lagi dikunci di tengah, gelembung karyawan rata kiri dan bos rata kanan dengan lebar 65 sampai 75%, dan baris Langsung serta Grup yang sama di desktop dan HP ringkas dua baris tanpa otak, lencana koneksi, atau status online. Linux/macOS.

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
