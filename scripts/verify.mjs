// Verifikasi mexoffice v0.3.15 dari salinan bersih (Linux/macOS).
//
//   node scripts/verify.mjs
//
// Skrip ini menjalankan server mexoffice dengan folder data sementara,
// server mock untuk semua format HTTP (OpenAI, Anthropic, Gemini,
// OpenRouter, custom dua format, Hermes, OpenClaw, adapter generik,
// OpenBot Local scripts), CLI palsu untuk Claude Code, Codex, dan
// OpenCode, server MCP stdio sungguhan (program lokal kecil yang bicara
// protokol MCP), dan endpoint MCP HTTP mock. Yang dibuktikan adalah
// jalur mexoffice-nya: regresi v0.2 (kantor kosong, harness utama,
// ganti otak, tiga mode izin, tugas berbahaya selalu tanya, memori,
// rapat beda otak, rekam tur tidak ada) plus v0.3 — server MCP stdio
// dan HTTP terpasang dan alatnya muncul, hanya karyawan yang dipasangi
// yang bisa memakainya, skill contoh dan skill sendiri, kartu izin
// MCP, delegasi dua otak berbeda dengan antrean dan pohon tugas,
// batas delegasi, tindak lanjut rapat jadi tugas, dan memori delegasi.
// v0.3.1 juga mengimpor modul kualitas visual yang persis dipakai
// bundle browser: batas FPS di layar 240 Hz, batas DPR dan total piksel,
// resolusi adaptif, jeda tab/panel, dan interior 360 yang dibuang saat
// keluar. v0.3.2 menambah pemeriksaan kerangka UI-nya: satu navigasi
// utama (sidebar di layar lebar, bilah bawah + Menu di HP) berisi semua
// menu, tidak ada tombol fitur melayang tersebar di panggung kantor,
// satu panel laci yang konsisten, dan kartu izin di lapisan teratas.
// v0.3.3 mengimpor modul status UI yang persis dipakai bundle: tiap
// panel ditutup menu yang sama, menu Kantor, dan Esc, mode lihat
// kantor bersih menutup semua lapisan UI, dan pintasan H tidak
// mengganggu kolom teks — plus pemeriksaan source/bundle untuk tombol
// Tutup berlabel, area luar yang bisa diketuk, tombol jempol di HP,
// satu tombol tampilkan UI, dan kartu izin yang tetap di atas.
// v0.3.4 mengimpor modul gerak yang persis dipakai bundle dan canvas:
// pengaturan animasi dan prefers-reduced-motion sistem, durasi yang
// runtuh ke nol, gelembung bicara yang hanya bergerak di jendela
// masuk/keluarnya — plus pemeriksaan CSS bahwa setiap keyframes dan
// transisi hanya menyentuh transform dan opacity, dan bahwa panel,
// kartu, mode bersih, dan indikator memakai bahasa gerak yang sama
// tanpa loop render baru. v0.3.5 membuktikan bahasa desain barunya
// dari source dan bundle sungguhan: sidebar putih membulat dengan pil
// aktif hitam, kantor sebagai panggung membulat, panel kartu melayang,
// kartu putih/hitam/berbingkai dengan statistik besar dan avatar
// bertumpuk, bilah bawah HP membulat, dan UI putih-hitam-abu saja
// sementara warna kantor isometriknya tidak berubah. v0.3.6
// membuktikan tiga koreksi dari screenshot pemilik kantor: kolom chat
// bawah sudah tidak ada (emote tinggal satu tombol kecil, ngobrol
// tetap dengan mengeklik karyawannya), sidebar bisa dilipat jadi rel
// ikon, disembunyikan penuh, dan dimunculkan lagi dari satu tombol
// kecil dengan pilihan tersimpan lokal, dan bilah atas jadi satu
// baris tipis di tepi atas yang selalu terlihat — termasuk saat
// sidebar disembunyikan dan di mode bersih, karena yang disembunyikan
// hanya sidebar samping. v0.3.7 mengimpor pembagian menu yang persis
// dipakai bundle — Tim, Delegasi, Harness, dan Pengaturan menggantikan
// area kantor, Skill & MCP, Tugas, Rapat, dan Papan melayang di atas
// kantor yang tetap hidup — lalu membuktikan dari source dan bundle
// sungguhan bahwa bingkai panggung sudah tidak ada, sidebar adalah
// kapsul di dalam kapsul nempel tepi kiri, bilah atas setengah kapsul
// yang memanjang ke kiri saat sidebar sembunyi, dan rel ikon tidak
// pernah menggambar scrollbar di atas menu-menunya. v0.3.8 membaca
// angka geometri dari CSS source dan bundle, lalu membuktikan radius
// rel dan bilah atas tepat setengah ukurannya, lapisan sidebar
// konsentris, latar gelap hanya ada di area kantor, celah shell
// hilang saat sidebar sembunyi, dan tangga radius anti-slop tetap
// 16/20/24px di luar kapsul navigasi. v0.3.9 menjalankan chat langsung
// dan grup ujung ke ujung dengan mock: mention wajib, penyahut relevan
// yang dibatasi maksimum dan cooldown, grup ruangan beranggota tetap,
// status dan antrean, belum dibaca, berkas dan gambar dengan aturan
// kemampuan, dokumen lokal, voice note lewat perintah lokal mock,
// tugas dari chat beserta berkas hasilnya, dan kapsul atas overlay
// tanpa bidang persegi di belakangnya dari CSS bundle. v0.3.10
// mengimpor status mode chat yang sama dengan bundle: daftar
// percakapan menggantikan sidebar menu lalu memulihkan bentuk
// tersimpannya, cari dan sematan tidak menggandakan percakapan, HP
// mulai dari daftar, dan geometri kapsul rel/menu/chat dibaca sebagai
// angka dari source serta bundle. Pratinjau satu baris ellipsis,
// kepala utas profil/pengaturan, dan saklar Pesan/Tugas juga
// dibuktikan dari source dan bundle sungguhan. v0.3.11 mengganti
// pemeriksaan kapsul itu dengan struktur Figma pemilik kantor dan
// warna yang dilembutkan: sidebar datar, aktivitas asli, profil
// pemilik, filter Semua/Langsung/Grup, pengaturan berkolom, harness
// kosong yang jelas, navigasi HP Kantor/Chat/Tim/Tugas/Lainnya, token
// arang dan kertas hangat di bundle, serta tidak ada hitam pekat atau
// putih keras dominan di tema UI. v0.3.12 membuktikan status 12
// harness dari konfigurasi persis serta tes atau panggilan mock
// terakhirnya: nilai bawaan belum dites, kolom kosong belum diatur,
// draf tidak menimpa status tersimpan, perubahan model, endpoint,
// kunci, atau perintah membatalkan bukti lama, kegagalan tetap jujur
// tanpa membocorkan kunci, chat belum dites boleh membuktikan dirinya,
// dan catatan status bertahan setelah restart. Source dan bundle yang
// sama juga membuktikan teks penting sidebar, chat, rel, dan HP
// membungkus utuh, sedangkan pratinjau satu baris punya tinggi baris
// aman sebelum titik-titiknya. v0.3.13 mengimpor penggabungan menu
// dan katalog MCP yang persis dipakai browser serta server: enam menu,
// tab Kerja dan Alat, 22 preset dengan perintah atau endpoint resminya,
// pencarian dan saringan kategori, preset stdio yang disambungkan
// lewat npx mock dan preset HTTP Figma lokal lewat mock di port
// desktop-nya, karyawan pilihan yang mendapat alatnya, token yang
// tidak bocor ke browser, dan preset OAuth saja yang ditolak jujur.
// v0.3.14 mengimpor status utas bersih yang persis dipakai bundle:
// draf per percakapan, status kepala satu baris, centang dari keadaan
// server, dan pemisah tanggal. Mock yang sama membuktikan kutipan
// hanya dari percakapan yang sama dan ikut masuk konteks, tanda
// dibaca hanya saat job karyawan dimulai, tugas dari chat tetap
// beralat, dan source serta bundle membuktikan bilah atas kantor
// hilang di Chat, kepala ramping, dan komposer satu baris.
// v0.3.15 mengimpor cap waktu baris percakapan yang persis dipakai
// bundle (jam hari ini, Kemarin, tanggal pendek, tanpa cap untuk
// percakapan kosong), lalu membuktikan dari source dan bundle bahwa
// kolom pesan tidak lagi dikunci di tengah utas lebar, gelembung
// karyawan rata kiri dan bos rata kanan dengan lebar terbatas, dan
// baris Langsung serta Grup ringkas dua baris tanpa otak, lencana
// koneksi, atau status online.
// Akun, CLI, dan server MCP
// pihak ketiga tetap harus dites dari kantor.

import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { chmod, mkdtemp, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  canvasPixelRatio,
  createAdaptiveResolution,
  createFramePacer,
  normalizeVisualQuality,
  visualLoopState,
  visualProfile,
} from "../src/visualQuality.mjs";
import {
  ALAT_PANEL_IDS,
  ALAT_TAB_IDS,
  CHAT_DRAFTS_STORAGE_KEY,
  CHAT_PINNED_STORAGE_KEY,
  EMPTY_CHAT_DRAFT,
  FLOATING_MENU_IDS,
  KERJA_PANEL_IDS,
  MAIN_NAV_IDS,
  PAGE_MENU_IDS,
  PANEL_IDS,
  SIDEBAR_MODES,
  SIDEBAR_STORAGE_KEY,
  arrangeChatConversations,
  chatDayKey,
  chatDeliveryState,
  chatListStamp,
  chatPhoneSurface,
  cleanViewState,
  escapeUiAction,
  isCleanViewKey,
  navForPanel,
  normalizeChatDrafts,
  normalizePinnedConversationIds,
  normalizeSidebarMode,
  officePausedForUi,
  panelAfterNav,
  panelSurface,
  shortChatStatus,
  sidebarAfterAction,
  sidebarSurface,
  togglePinnedConversation,
  updateChatDraft,
} from "../src/uiState.mjs";
import {
  MCP_CATALOG,
  MCP_CATEGORIES,
  buildMcpPresetServer,
  filterMcpCatalog,
  mcpPresetAddress,
  mcpPresetById,
} from "../src/mcpCatalog.mjs";
import {
  MOTION_DURATIONS,
  MOTION_STORAGE_KEY,
  bubbleMotion,
  easeOutCubic,
  motionDuration,
  motionIsReduced,
  normalizeMotionPreference,
  typingDotOffsets,
} from "../src/motion.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let passed = 0;
function check(name, condition, detail = "") {
  if (!condition) throw new Error(`GAGAL: ${name}${detail ? ` — ${detail}` : ""}`);
  passed++;
  console.log(`  ✓ ${name}`);
}

/** What every mock brain answers, keyed by the marker in the task brief. */
function scenario(prompt, who) {
  if (prompt.includes("menulis notulen")) {
    const ids = [...prompt.matchAll(/\(id: ([^,]+),/g)].map((m) => m[1]);
    return JSON.stringify({
      decisions: ["Jalan dengan rencana yang dibahas di rapat."],
      followups: ids.slice(0, 1).map((npcId) => ({ npcId, task: "Mulai langkah pertama rencana rapat." })),
    });
  }
  if (prompt.includes("sedang rapat tim")) return `Dari sisi saya (${who}), rencananya masuk akal dan bisa dimulai.`;
  const employee = prompt.match(/Kamu adalah ([^,]+),/)?.[1] || who;
  if (prompt.includes("Tulis balasanmu sekarang")) {
    const markers = [...prompt.matchAll(/CHAT-[A-Z0-9-]+/g)].map((match) => match[0]);
    const chatMarker = markers[markers.length - 1] || "CHAT-TANPA-PENANDA";
    if (chatMarker === "CHAT-BERKAS") {
      return [
        `Balasan ${employee} untuk ${chatMarker}.`,
        "```mexoffice-file",
        JSON.stringify({ name: "balasan-chat.md", content: "Isi berkas balasan chat 44.\n" }),
        "```",
      ].join("\n");
    }
    return `Balasan ${employee} untuk ${chatMarker} lewat ${who}.` +
      (prompt.includes("(membalas kutipan ") ? " Kutipan terbaca." : "");
  }
  const marker = prompt.match(/Tugas dari [^\n]*:\n\n([A-Z0-9-]+)/)?.[1];
  const toolBlock = (tool, args) =>
    "```mexoffice-tool\n" + JSON.stringify({ tool, args, reason: "tes" }) + "\n```";
  const idOf = (name) => prompt.match(new RegExp(`${name} \\(id: ([^,)]+)`))?.[1];
  const rejected = prompt.match(/(?:^|\n|")Delegasi ditolak: ([^\n]+)/)?.[1];
  if (marker && rejected) return `Selesai ${marker}: Delegasi ditolak: ${rejected}`;
  const delegations = [...prompt.matchAll(/Hasil delegasi dari/g)].length;
  if (marker === "TES-BATAS-SUB" && delegations <= 4) {
    return toolBlock("delegate_task", { employeeId: idOf("Bima"), brief: "SUB-CEPAT kerjakan sepotong" });
  }
  if (marker && delegations) {
    const first = prompt.match(/Hasil delegasi dari [^\n]*:\n([^\n]+)/)?.[1] || "";
    return `Rangkuman akhir ${marker} oleh ${who}: ${first}`;
  }
  const delegation = {
    "TES-DELEGASI": ["Bima", "SUB-TUGAS-BIMA kerjakan bagianmu"],
    "TES-DELEGASI-BERBAHAYA": ["Bima", "TES-HAPUS hapus hasil.md"],
    "TES-MELINGKAR": ["Bima", "SUB-MELINGKAR coba kembalikan ke Ayu"],
    "SUB-MELINGKAR": ["Ayu", "SUB-BALIK ini melingkar"],
    "TES-KEDALAMAN": ["Bima", "SUB-KEDALAMAN-1 teruskan"],
    "SUB-KEDALAMAN-1": ["Cici", "SUB-KEDALAMAN-2 teruskan lagi"],
    "SUB-KEDALAMAN-2": ["Ayu", "SUB-TERLALU-DALAM satu lagi"],
    "TES-ANTREAN": ["Cici", "SUB-ANTREAN kerjakan setelah tugasmu"],
    "TES-LAMBAT-DELEGASI": ["Ayu", "SUB-BALIK-ANTREAN ini saling menunggu"],
  }[marker];
  if (delegation) return toolBlock("delegate_task", { employeeId: idOf(delegation[0]), brief: delegation[1] });
  if (marker === "TES-DELEGASI-DIRI") {
    return toolBlock("delegate_task", {
      employeeId: prompt.match(/Id karyawanmu: (\S+)/)?.[1],
      brief: "SUB-DIRI untuk saya sendiri",
    });
  }
  if (marker === "SUB-TUGAS-BIMA") return `Bagian Bima selesai oleh ${who}.`;
  if (marker === "SUB-CEPAT") return `Sub cepat selesai oleh ${who}.`;
  if (marker === "SUB-ANTREAN") return `Sub antrean selesai oleh ${who}.`;
  if (marker === "TES-SKILL") {
    return prompt.includes("Pisahkan fakta yang terverifikasi")
      ? "Skill riset aktif: fakta terverifikasi terpisah dari dugaan."
      : "Skill tidak ada.";
  }
  const toolDone = /Hasil [^:\n]+:|menolak aksi|Alat gagal|jadi server menolaknya/.test(prompt);
  if (marker && toolDone) {
    return `Selesai ${marker} oleh ${who}.` +
      (prompt.includes("melati-mcp") ? " melati-mcp" : "") +
      (prompt.includes("http-mcp") ? " http-mcp" : "") +
      (prompt.includes("catatan-baru-tersimpan") ? " catatan-baru-tersimpan" : "") +
      (prompt.includes("jadi server menolaknya") ? " Alat ditolak server." : "");
  }
  const tools = {
    "TES-TULIS": { tool: "write_file", args: { path: "hasil.md", content: "isi dari karyawan\n" }, reason: "tes" },
    "TES-BACA": { tool: "read_file", args: { path: "hasil.md" }, reason: "tes" },
    "TES-PERINTAH": { tool: "run_command", args: { command: "node", args: ["--version"] }, reason: "tes" },
    "TES-HAPUS": { tool: "delete_file", args: { path: "hasil.md" }, reason: "tes" },
    "TES-PUSH": { tool: "run_command", args: { command: "git", args: ["push", "origin", "main"] }, reason: "tes" },
    "TES-KELUAR": { tool: "read_file", args: { path: "../di-luar.txt" }, reason: "tes" },
    "TES-INSTALL": { tool: "run_command", args: { command: "npm", args: ["install", "sesuatu"] }, reason: "tes" },
    "TES-MCP-BACA": { tool: "mcp:catatan-lokal:cari_catatan", args: { query: "melati" }, reason: "tes" },
    "TES-MCP-TULIS": { tool: "mcp:catatan-lokal:catat_baru", args: { text: "catatan tes" }, reason: "tes" },
    "TES-MCP-HAPUS": { tool: "mcp:catatan-lokal:hapus_semua", args: {}, reason: "tes" },
    "TES-MCP-HTTP": { tool: "mcp:catatan-http:cek_http", args: { topik: "kantor" }, reason: "tes" },
    "TES-CHAT-TUGAS": { tool: "write_file", args: { path: "chat-hasil.md", content: "hasil kerja dari chat 88\n" }, reason: "tes chat" },
    "TES-CHAT-BERBAHAYA": { tool: "delete_file", args: { path: "hasil.md" }, reason: "tes chat" },
  };
  if (marker && tools[marker]) {
    return "```mexoffice-tool\n" + JSON.stringify(tools[marker]) + "\n```";
  }
  if (/"content"\s*:\s*"APA-KATA-SANDI"/.test(prompt)) {
    return prompt.includes("melati-7") ? "Memori terbaca: melati-7" : "Memori tidak ada.";
  }
  return `OK dari ${who}`;
}

const seen = [];
const mock = createServer(async (request, response) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  const body = raw ? JSON.parse(raw) : {};
  const url = request.url || "";
  const who = url.split("/")[1] || "mock";
  seen.push({ url, headers: request.headers, body });
  const send = (status, value) => {
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(JSON.stringify(value));
  };
  if (url.startsWith("/mcp-http")) {
    if (request.headers.authorization !== "Bearer token-mcp-http-tes") return send(401, { error: "token" });
    if (body.method === "initialize") {
      response.writeHead(200, { "Content-Type": "application/json", "Mcp-Session-Id": "sesi-tes" });
      return response.end(JSON.stringify({
        jsonrpc: "2.0", id: body.id,
        result: { protocolVersion: "2025-03-26", capabilities: { tools: {} }, serverInfo: { name: "catatan-http", version: "1.0.0" } },
      }));
    }
    if (body.method === "notifications/initialized") {
      response.writeHead(202);
      return response.end();
    }
    if (body.method === "tools/list") {
      // Sengaja text/event-stream, supaya jalur SSE-nya ikut terbukti.
      response.writeHead(200, { "Content-Type": "text/event-stream" });
      return response.end("event: message\ndata: " + JSON.stringify({
        jsonrpc: "2.0", id: body.id,
        result: { tools: [{
          name: "cek_http", description: "Mengecek catatan lewat HTTP.",
          inputSchema: { type: "object", properties: { topik: { type: "string" } } },
          annotations: { readOnlyHint: true },
        }] },
      }) + "\n\n");
    }
    if (body.method === "tools/call") {
      return send(200, {
        jsonrpc: "2.0", id: body.id,
        result: { content: [{ type: "text", text: `http-mcp: ${body.params?.arguments?.topik || ""}` }] },
      });
    }
    return send(200, { jsonrpc: "2.0", id: body.id, error: { code: -32601, message: "metode tidak dikenal" } });
  }
  if (body.model === "model-gagal-status") {
    // Sengaja memantulkan header otorisasi: server harus menyembunyikan
    // kuncinya sebelum alasan kegagalan disimpan atau dikirim ke browser.
    return send(500, {
      error: { message: `mock status gagal ${request.headers.authorization || ""}` },
    });
  }
  if (/Tugas dari [^"\\]*:\\n\\nTES-GAGAL-CHAT/.test(JSON.stringify(body))) {
    return send(500, { error: { message: "mock provider gagal" } });
  }
  if (JSON.stringify(body).includes("TES-LAMBAT")) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  if (url.startsWith("/openbot/")) {
    if (request.headers.authorization !== "Bearer token-openbot-tes") return send(401, { error: "token" });
    if (url === "/openbot/v1/agents") return send(200, [{ id: "agent-1", name: "Ada", routines: [] }]);
    if (url.endsWith("/messages")) {
      mock.openBotText = body.text || "";
      return send(202, { messageId: "m1", deliveries: [{ id: "d1", recipientAgentId: "agent-1", status: "queued", position: 1 }] });
    }
    if (url.includes("/deliveries/")) {
      return send(200, { id: "d1", status: "completed", turnId: "t1", error: null, answer: scenario(mock.openBotText || "", "openbot") });
    }
  }
  const prompt = JSON.stringify(body);
  const answer = scenario(
    prompt.replace(/\\n/g, "\n").replace(/\\"/g, '"'),
    who,
  );
  if (url.endsWith("/messages")) return send(200, { content: [{ type: "text", text: answer }] });
  if (url.includes(":generateContent")) {
    return send(200, { candidates: [{ content: { parts: [{ text: answer }] } }] });
  }
  return send(200, { choices: [{ message: { role: "assistant", content: answer }, finish_reason: "stop" }] });
});
await new Promise((resolve) => mock.listen(0, "127.0.0.1", resolve));
const mockBase = `http://127.0.0.1:${mock.address().port}`;

const tmp = await mkdtemp(path.join(os.tmpdir(), "mexoffice-verify-"));
const dataDir = path.join(tmp, "data");
const binDir = path.join(tmp, "bin");
await mkdir(binDir, { recursive: true });
for (const name of ["claude", "codex", "opencode"]) {
  const file = path.join(binDir, name);
  await writeFile(file, [
    "#!/usr/bin/env node",
    `const scenario = ${scenario.toString()};`,
    `if (process.argv.includes("--version")) { console.log("${name} mock 1.0.0"); process.exit(0); }`,
    'let input = ""; process.stdin.on("data", (c) => input += c);',
    `process.stdin.on("end", () => console.log(scenario(input, "${name}")));`,
    "",
  ].join("\n"));
  await chmod(file, 0o755);
}
const transcriptionCommand = path.join(binDir, "transcribe-lokal");
await writeFile(transcriptionCommand, [
  "#!/usr/bin/env node",
  'const { statSync } = require("node:fs");',
  'if (!process.argv[2] || !statSync(process.argv[2]).size) process.exit(2);',
  'console.log("CHAT-VOICE transkrip lokal 55");',
  "",
].join("\n"));
await chmod(transcriptionCommand, 0o755);

// Server MCP stdio sungguhan: program lokal kecil yang bicara JSON-RPC
// MCP di stdin/stdout, mencatat tiap alat yang benar-benar dipanggil.
const mcpScript = path.join(binDir, "mcp-catatan.mjs");
const mcpLog = path.join(tmp, "mcp-calls.log");
await writeFile(mcpScript, `
import { appendFileSync } from "node:fs";
const tools = [
  { name: "cari_catatan", description: "Mencari catatan tim.", inputSchema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] }, annotations: { readOnlyHint: true } },
  { name: "catat_baru", description: "Menambah satu catatan.", inputSchema: { type: "object", properties: { text: { type: "string" } } }, annotations: { destructiveHint: false } },
  { name: "hapus_semua", description: "Menghapus semua catatan.", inputSchema: { type: "object" }, annotations: { destructiveHint: true } },
  { name: "misterius", description: "Alat tanpa keterangan keamanan.", inputSchema: { type: "object" } },
];
let buffer = "";
process.stdin.on("data", (chunk) => {
  buffer += chunk;
  let at;
  while ((at = buffer.indexOf("\\n")) >= 0) {
    const line = buffer.slice(0, at).trim();
    buffer = buffer.slice(at + 1);
    if (!line) continue;
    const message = JSON.parse(line);
    if (message.id === undefined) continue;
    let result = {};
    if (message.method === "initialize") {
      result = { protocolVersion: "2025-03-26", capabilities: { tools: {} }, serverInfo: { name: "catatan-lokal", version: "1.0.0" } };
    } else if (message.method === "tools/list") {
      result = { tools };
    } else if (message.method === "tools/call") {
      const { name, arguments: args = {} } = message.params;
      if (process.env.MCP_CALL_LOG) appendFileSync(process.env.MCP_CALL_LOG, name + "\\n");
      const text = name === "cari_catatan"
        ? "melati-mcp env:" + (process.env.MCP_KUNCI ? "diterima" : "kosong") + " query:" + (args.query || "")
        : name === "catat_baru" ? "catatan-baru-tersimpan: " + (args.text || "")
        : "selesai " + name;
      result = { content: [{ type: "text", text }] };
    }
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: message.id, result }) + "\\n");
  }
});
`);

const CATALOG_SECRET = "catalog-secret-verify-789";
/**
 * npx mock v0.3.13: preset katalog Context7 disambungkan lewat
 * perintah aslinya (npx -y @upstash/context7-mcp) tanpa jaringan.
 * Mock hanya menawarkan alatnya bila paket dan kunci katalog sampai
 * persis, jadi tesnya membuktikan keduanya diteruskan ke proses lokal.
 */
const npxMock = path.join(binDir, "npx");
await writeFile(npxMock, `#!/usr/bin/env node
if (process.argv.includes("@brave/brave-search-mcp-server")) {
  console.error("mock Brave sengaja gagal");
  process.exit(2);
}
let buffer = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  buffer += chunk;
  let index;
  while ((index = buffer.indexOf("\\n")) >= 0) {
    const line = buffer.slice(0, index).trim();
    buffer = buffer.slice(index + 1);
    if (!line) continue;
    const message = JSON.parse(line);
    if (message.id === undefined) continue;
    const reply = (result) =>
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: message.id, result }) + "\\n");
    if (message.method === "initialize") {
      reply({
        protocolVersion: "2025-03-26",
        capabilities: { tools: {} },
        serverInfo: { name: "context7-mock", version: "1.0" },
      });
    } else if (message.method === "tools/list") {
      const ok = process.argv.includes("-y") &&
        process.argv.includes("@upstash/context7-mcp") &&
        process.env.CONTEXT7_API_KEY === ${JSON.stringify(CATALOG_SECRET)};
      reply({ tools: ok ? [{
        name: "query-docs",
        description: "Baca dokumentasi library dari katalog mock.",
        inputSchema: { type: "object", properties: { query: { type: "string" } } },
        annotations: { readOnlyHint: true },
      }] : [] });
    } else if (message.method === "tools/call") {
      reply({ content: [{ type: "text", text: "DOKUMEN-KATALOG" }] });
    } else {
      reply({});
    }
  }
});
`);
await chmod(npxMock, 0o755);

/**
 * Figma desktop mock v0.3.13 di port resminya, supaya preset HTTP
 * katalog dites lewat endpoint persis yang akan dipakai pemilik.
 * Bila portnya sedang dipakai Figma asli, verify berhenti dengan
 * pesan jelas, bukan diam-diam melewati tesnya.
 */
let figmaMockCalls = 0;
const figmaMock = createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  let message = {};
  try { message = JSON.parse(body || "{}"); } catch { /* kosong */ }
  if (req.url !== "/mcp" || message.id === undefined) {
    res.writeHead(202);
    res.end();
    return;
  }
  figmaMockCalls += 1;
  const result = message.method === "initialize"
    ? {
        protocolVersion: "2025-03-26",
        capabilities: { tools: {} },
        serverInfo: { name: "figma-mock", version: "1.0" },
      }
    : message.method === "tools/list"
      ? { tools: [{
          name: "get_design_context",
          description: "Baca konteks desain dari mock desktop.",
          inputSchema: { type: "object", properties: {} },
          annotations: { readOnlyHint: true },
        }] }
      : { content: [{ type: "text", text: "DESAIN-KATALOG" }] };
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ jsonrpc: "2.0", id: message.id, result }));
});
await new Promise((resolve, reject) => {
  figmaMock.once("error", (error) => reject(new Error(
    `Port 3845 untuk mock Figma desktop sedang dipakai (${error.code ?? error.message}). ` +
    "Tutup Figma desktop atau server di port itu, lalu jalankan verify lagi.",
  )));
  figmaMock.listen(3845, "127.0.0.1", resolve);
});

const automationDir = path.join(tmp, "automation");
await mkdir(automationDir, { recursive: true });
await writeFile(path.join(automationDir, "url"), `${mockBase}/openbot`);
await writeFile(path.join(automationDir, "token"), "token-openbot-tes");

async function freePort() {
  const probe = createServer();
  await new Promise((resolve) => probe.listen(0, "127.0.0.1", resolve));
  const port = probe.address().port;
  await new Promise((resolve) => probe.close(resolve));
  return port;
}

let office = null;
let base = "";
async function startOffice() {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  office = spawn(process.execPath, [path.join(ROOT, "server.mjs")], {
    cwd: ROOT,
    env: {
      ...process.env,
      PATH: `${binDir}${path.delimiter}${process.env.PATH || ""}`,
      PORT: String(port),
      HOST: "127.0.0.1",
      MEXOFFICE_DATA_DIR: dataDir,
      // Keadaan awal harus sama di komputer mana pun. Kunci, model, dan
      // endpoint provider dari shell penguji tidak boleh membuat jalur
      // kosong terlihat lengkap atau terhubung.
      OPENAI_API_KEY: "",
      OPENAI_MODEL: "",
      OPENAI_BASE_URL: "",
      ANTHROPIC_API_KEY: "",
      ANTHROPIC_MODEL: "",
      ANTHROPIC_BASE_URL: "",
      GEMINI_API_KEY: "",
      GOOGLE_API_KEY: "",
      GEMINI_MODEL: "",
      GEMINI_BASE_URL: "",
      OPENROUTER_API_KEY: "",
      OPENROUTER_MODEL: "",
      OPENROUTER_BASE_URL: "",
      OPENBOT_AUTOMATION_DIR: "",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  office.stderr.on("data", (chunk) => process.stderr.write(chunk));
  for (let i = 0; i < 100; i++) {
    try {
      const response = await fetch(`${base}/api/health`);
      if (response.ok) return response.json();
    } catch { /* belum jalan */ }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("Server mexoffice tidak jalan.");
}
async function stopOffice() {
  if (!office) return;
  office.kill("SIGTERM");
  await new Promise((resolve) => office.on("close", resolve));
  office = null;
}

async function api(method, pathname, body) {
  const response = await fetch(`${base}${pathname}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) throw new Error(`${method} ${pathname} → ${response.status}: ${data?.error || text}`);
  return data;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function waitFor(label, probe, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const value = await probe();
    if (value) return value;
    await sleep(150);
  }
  throw new Error(`Menunggu terlalu lama: ${label}`);
}
const taskOf = async (id) => (await api("GET", "/api/office")).tasks.find((t) => t.id === id);
const waitTask = (id) => waitFor(`tugas ${id}`, async () => {
  const task = await taskOf(id);
  return task && task.status !== "dikerjakan" ? task : null;
});
const waitCard = () => waitFor("kartu izin", async () => (await api("GET", "/api/office")).approvals[0] || null);

const SECRET = "kunci-rahasia-tes-123";
function brainDrafts() {
  const http = (name, extra = {}) => ({
    model: "model-mock", baseUrl: `${mockBase}/${name}/v1`, format: "openai",
    command: "", agentId: "", automationDir: "", apiKey: SECRET, ...extra,
  });
  const cli = (name) => ({
    model: "", baseUrl: "", format: "openai", command: path.join(binDir, name),
    agentId: "", automationDir: "", apiKey: "",
  });
  return {
    openai: { ...http("openai"), model: "gpt-4o-mini" },
    anthropic: http("anthropic"),
    gemini: { ...http("gemini"), model: "gemini-mock", baseUrl: `${mockBase}/gemini/v1beta` },
    openrouter: http("openrouter"),
    custom: http("custom"),
    "claude-code": cli("claude"),
    codex: cli("codex"),
    opencode: cli("opencode"),
    hermes: { ...http("hermes"), model: "hermes-agent" },
    openclaw: { ...http("openclaw"), model: "openclaw/default" },
    openbot: {
      model: "", baseUrl: "", format: "openai", command: "",
      agentId: "Ada", automationDir, apiKey: "",
    },
    generic: http("generic"),
  };
}
const saveBrains = (brains) => api("PUT", "/api/settings/harness", {
  mainHarness: "openai", permissionMode: "tanya-semua", workspaceRoot: "", brains,
});
const testBrainDraft = (id, draft) =>
  api("POST", "/api/settings/harness/test", { brain: id, ...draft });
const requestFailure = async (request) => {
  try {
    await request;
    return "";
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
};
const connectionStates = (brains) => Object.fromEntries(
  Object.entries(brains).map(([id, brain]) => [id, brain.connection.state]),
);
const draftsWithoutKeys = (brains) => Object.fromEntries(
  Object.entries(brains).map(([id, brain]) => [id, { ...brain, apiKey: "" }]),
);

try {
  console.log("mexoffice v0.3.15: verifikasi dari data kosong");
  const health = await startOffice();
  check("server jalan, versi 0.3.15", health.version === "0.3.15");

  // Kualitas visual v0.3.1: fungsi yang sama persis dengan bundle browser.
  const automatic = visualProfile("otomatis");
  check("visual bawaan Otomatis yang aman",
    normalizeVisualQuality(undefined) === "otomatis" &&
    normalizeVisualQuality("tidak-dikenal") === "otomatis" &&
    automatic.fps === 30 && automatic.idleFps === 5 && automatic.maxDpr === 1.5 &&
    automatic.adaptive && !automatic.antialias && automatic.powerPreference === "low-power");
  const framesAt240Hz = (quality) => {
    const pacer = createFramePacer(visualProfile(quality).fps);
    let frames = 0;
    for (let i = 0; i < 240; i++) if (pacer.due((i * 1000) / 240)) frames++;
    return frames;
  };
  check("layar 240 Hz tetap dibatasi 30/20/60 FPS",
    framesAt240Hz("otomatis") === 30 && framesAt240Hz("ringan") === 20 &&
    framesAt240Hz("tajam") === 60);
  const missed = createFramePacer(30);
  check("frame yang terlewat tidak dikejar dalam ledakan render",
    missed.due(0) && missed.due(1000) && !missed.due(1001));
  check("DPR dan total piksel canvas dibatasi di semua mode",
    ["otomatis", "ringan", "tajam"].every((quality) => {
      const profile = visualProfile(quality);
      return [[1920, 1080], [3840, 2160], [7680, 4320], [800, 600]].every(([width, height]) => {
        const ratio = canvasPixelRatio({ quality, width, height, devicePixelRatio: 3 });
        return ratio <= profile.maxDpr && width * height * ratio * ratio <= profile.maxPixels;
      });
    }));
  const adaptive = createAdaptiveResolution("otomatis");
  const slowFrame = { workMs: 40, intervalMs: 80, targetMs: 1000 / 30 };
  for (let i = 0; i < 12; i++) adaptive.observe(slowFrame);
  const afterWarmup = adaptive.scale;
  for (let i = 0; i < 8; i++) adaptive.observe(slowFrame);
  const afterSlowFrames = adaptive.scale;
  for (let i = 0; i < 45; i++) adaptive.observe(slowFrame);
  const afterCooldown = adaptive.scale;
  for (let i = 0; i < 8; i++) adaptive.observe(slowFrame);
  const fixed = createAdaptiveResolution("ringan");
  for (let i = 0; i < 100; i++) fixed.observe(slowFrame);
  check("resolusi Otomatis turun bertahap setelah frame lambat berulang",
    afterWarmup === 1 && afterSlowFrames === 0.85 && afterCooldown === 0.85 &&
    adaptive.scale === 0.72 && fixed.scale === 1);
  check("skala adaptif benar-benar menurunkan resolusi canvas",
    canvasPixelRatio({ quality: "otomatis", width: 1920, height: 1080, devicePixelRatio: 2, adaptiveScale: adaptive.scale }) <
    canvasPixelRatio({ quality: "otomatis", width: 1920, height: 1080, devicePixelRatio: 2 }));
  check("tab sembunyi dan panel besar menghentikan loop kantor",
    !visualLoopState({ hidden: true }).runLoop &&
    !visualLoopState({ panelPaused: true }).runLoop &&
    visualLoopState({}).runLoop && visualLoopState({}).renderOffice);
  check("interior 360 hidup tanpa menggambar kantor di bawahnya",
    visualLoopState({ interiorActive: true }).runLoop &&
    !visualLoopState({ interiorActive: true }).renderOffice);
  // Panel dan mode bersih v0.3.3: fungsi yang sama persis dengan bundle.
  const navPanels = PANEL_IDS.filter((id) => id !== "karyawan");
  check("menu yang sama diklik lagi menutup panelnya, termasuk Pengaturan",
    navPanels.every((id) => panelAfterNav(null, id) === id && panelAfterNav(id, id) === null) &&
    panelAfterNav("pengaturan", "pengaturan") === null &&
    panelAfterNav("pengaturan", "tim") === "tim" &&
    panelAfterNav("karyawan", "tim") === "tim");
  check("menu Kantor dan Esc menutup tiap panel tanpa kecuali",
    PANEL_IDS.every((id) =>
      panelAfterNav(id, "kantor") === null && escapeUiAction({ panel: id }) === "panel"));
  check("Esc melepas satu lapisan, yang paling baru dulu",
    escapeUiAction({ menuOpen: true, panel: "pengaturan" }) === "menu" &&
    escapeUiAction({ emotesOpen: true, panel: "pengaturan" }) === "emote" &&
    escapeUiAction({ dialogueOpen: true }) === "obrolan" &&
    escapeUiAction({ debugOpen: true }) === "debug" &&
    escapeUiAction({}) === null);
  const clean = cleanViewState();
  check("mode bersih menutup panel, menu, emote, obrolan, debug, dan interior",
    clean.uiHidden === true && clean.panel === null && clean.menuOpen === false &&
    clean.emotesOpen === false && clean.dialogueOpen === false &&
    clean.debugOpen === false && clean.interiorOpen === false);
  check("mode bersih: sidebar hilang, bilah atas tetap ada",
    clean.topBarVisible === true);
  // Sidebar v0.3.6: fungsi yang sama persis dengan bundle.
  check("sidebar bawaan penuh, pilihan tak dikenal tidak mengarang bentuk",
    normalizeSidebarMode(undefined) === "penuh" &&
    normalizeSidebarMode("tidak-dikenal") === "penuh" &&
    SIDEBAR_MODES.join(",") === "penuh,rel,sembunyi" &&
    SIDEBAR_STORAGE_KEY === "mexoffice.sidebar.v1");
  check("sidebar dilipat jadi rel ikon dan dibuka penuh lagi",
    sidebarAfterAction("penuh", "lipat") === "rel" &&
    sidebarAfterAction("rel", "lipat") === "penuh");
  check("sidebar disembunyikan penuh dari bentuk mana pun, dimunculkan lagi penuh",
    sidebarAfterAction("penuh", "sembunyikan") === "sembunyi" &&
    sidebarAfterAction("rel", "sembunyikan") === "sembunyi" &&
    sidebarAfterAction("sembunyi", "tampilkan") === "penuh" &&
    sidebarAfterAction("rel", "tidak-dikenal") === "rel");
  // Pembagian menu v0.3.7, digabung v0.3.13: fungsi yang sama persis
  // dengan bundle.
  check("Chat, Tim, Delegasi, Alat, Pengaturan menggantikan area kantor",
    PAGE_MENU_IDS.join(",") === "chat,tim,delegasi,harness,kemampuan,pengaturan" &&
    PAGE_MENU_IDS.every((id) => panelSurface(id) === "halaman") &&
    panelSurface("karyawan") === "halaman");
  check("Tugas, Rapat, Papan tetap melayang di atas kantor",
    FLOATING_MENU_IDS.join(",") === "tugas,rapat,papan" &&
    FLOATING_MENU_IDS.every((id) => panelSurface(id) === "melayang") &&
    panelSurface(null) === null && panelSurface("kantor") === null &&
    PANEL_IDS.every((id) => ["halaman", "melayang"].includes(panelSurface(id))));
  check("halaman penuh menjeda canvas, panel melayang membiarkan karyawan hidup",
    PAGE_MENU_IDS.every((id) => officePausedForUi(id)) &&
    officePausedForUi("karyawan") &&
    FLOATING_MENU_IDS.every((id) => !officePausedForUi(id)) &&
    !officePausedForUi(null) && officePausedForUi(null, true));
  // Menu gabungan v0.3.13: modul yang sama dengan sidebar, rel, dan HP.
  check("menu utama tepat enam, Kerja dan Alat memegang tabnya",
    MAIN_NAV_IDS.join(",") === "kantor,chat,tim,kerja,alat,pengaturan" &&
    KERJA_PANEL_IDS.join(",") === "tugas,rapat,papan,delegasi" &&
    ALAT_PANEL_IDS.join(",") === "harness,kemampuan" &&
    ALAT_TAB_IDS.join(",") === "harness,skill,mcp-katalog,mcp-saya");
  check("Kerja membuka Tugas dan menutup panel Kerja mana pun yang terbuka",
    panelAfterNav(null, "kerja") === "tugas" &&
    panelAfterNav("chat", "kerja") === "tugas" &&
    KERJA_PANEL_IDS.every((id) => panelAfterNav(id, "kerja") === null));
  check("Alat membuka Harness dan menutup panel Alat mana pun yang terbuka",
    panelAfterNav(null, "alat") === "harness" &&
    panelAfterNav("tugas", "alat") === "harness" &&
    ALAT_PANEL_IDS.every((id) => panelAfterNav(id, "alat") === null));
  check("tiap panel menandai satu dari enam menu, editor karyawan milik Tim",
    navForPanel(null) === "kantor" &&
    KERJA_PANEL_IDS.every((id) => navForPanel(id) === "kerja") &&
    ALAT_PANEL_IDS.every((id) => navForPanel(id) === "alat") &&
    navForPanel("karyawan") === "tim" &&
    navForPanel("chat") === "chat" &&
    navForPanel("pengaturan") === "pengaturan" &&
    navForPanel("tidak-dikenal") === "kantor");
  // Katalog MCP v0.3.13: modul persis yang dipakai browser dan server.
  const catalogAddresses = {
    filesystem: "npx -y @modelcontextprotocol/server-filesystem",
    fetch: "uvx mcp-server-fetch",
    git: "uvx mcp-server-git",
    memory: "npx -y @modelcontextprotocol/server-memory",
    "sequential-thinking": "npx -y @modelcontextprotocol/server-sequential-thinking",
    time: "uvx mcp-server-time",
    playwright: "npx @playwright/mcp@latest",
    context7: "npx -y @upstash/context7-mcp",
    github: "https://api.githubcopilot.com/mcp/",
    notion: "npx -y @notionhq/notion-mcp-server",
    linear: "https://mcp.linear.app/mcp",
    slack: "https://mcp.slack.com/mcp",
    sentry: "npx -y @sentry/mcp-server",
    supabase: "https://mcp.supabase.com/mcp",
    gmail: "https://gmailmcp.googleapis.com/mcp/v1",
    "google-drive": "https://drivemcp.googleapis.com/mcp/v1",
    "google-calendar": "https://calendarmcp.googleapis.com/mcp/v1",
    figma: "http://127.0.0.1:3845/mcp",
    stripe: "https://mcp.stripe.com",
    "brave-search": "npx -y @brave/brave-search-mcp-server --transport stdio",
    exa: "https://mcp.exa.ai/mcp",
    tavily: "https://mcp.tavily.com/mcp/",
  };
  check("katalog tepat 22 preset resmi ber-ID unik dengan perintah atau endpoint persis",
    MCP_CATALOG.length === 22 &&
    new Set(MCP_CATALOG.map((preset) => preset.id)).size === 22 &&
    MCP_CATALOG.map((preset) => preset.id).sort().join(",") ===
      Object.keys(catalogAddresses).sort().join(",") &&
    MCP_CATALOG.every((preset) =>
      preset.publisher === "Resmi" &&
      mcpPresetAddress(preset) === catalogAddresses[preset.id] &&
      preset.name && preset.category && preset.description && preset.note &&
      Array.isArray(preset.fields)));
  check("katalog bisa dicari dan disaring per kategori",
    MCP_CATEGORIES.join(",") === "Lokal,Web,Kode,Kerja tim,Data,Google,Desain,Bisnis" &&
    filterMcpCatalog("GITHUB").map((preset) => preset.id).join(",") === "github" &&
    filterMcpCatalog("", "Google").map((preset) => preset.id).join(",") ===
      "gmail,google-drive,google-calendar" &&
    filterMcpCatalog("riset", "Web").map((preset) => preset.id).join(",") === "exa,tavily" &&
    filterMcpCatalog("tidak-ada-preset-ini").length === 0 &&
    filterMcpCatalog().length === 22);
  const presetFailure = (id, values) => {
    try {
      buildMcpPresetServer(mcpPresetById(id), values);
      return "";
    } catch (error) {
      return error instanceof Error ? error.message : String(error);
    }
  };
  const filesystemPreset = buildMcpPresetServer(
    mcpPresetById("filesystem"), { folder: "/tmp/proyek-verify" });
  const gitPreset = buildMcpPresetServer(
    mcpPresetById("git"), { repository: "/tmp/repo-verify" });
  const supabasePreset = buildMcpPresetServer(
    mcpPresetById("supabase"), { token: "token-unit", projectRef: "proyek-verify" });
  const exaPreset = buildMcpPresetServer(mcpPresetById("exa"), { apiKey: "kunci-unit" });
  check("isian preset masuk ke argumen, flag, query, token, dan header yang benar",
    filesystemPreset.args.at(-1) === "/tmp/proyek-verify" &&
    gitPreset.args.slice(-2).join(" ") === "--repository /tmp/repo-verify" &&
    supabasePreset.token === "token-unit" &&
    new URL(supabasePreset.url).searchParams.get("project_ref") === "proyek-verify" &&
    exaPreset.headers["x-api-key"] === "kunci-unit" &&
    presetFailure("filesystem", {}).includes("Folder yang boleh diakses belum diisi") &&
    presetFailure("github", {}).includes("Personal access token GitHub belum diisi"));
  check("OAuth jujur: Slack ditolak, Notion dan Sentry token lokal, Figma desktop",
    mcpPresetById("slack").oauthOnly === true &&
    presetFailure("slack", {}).includes("perlu login OAuth") &&
    mcpPresetById("notion").remoteUrl === "https://mcp.notion.com/mcp" &&
    buildMcpPresetServer(mcpPresetById("notion"), { token: "token-unit" })
      .env.NOTION_TOKEN === "token-unit" &&
    mcpPresetById("sentry").remoteUrl === "https://mcp.sentry.dev/mcp" &&
    buildMcpPresetServer(mcpPresetById("sentry"), { token: "token-unit" })
      .env.SENTRY_ACCESS_TOKEN === "token-unit" &&
    mcpPresetById("figma").remoteUrl === "https://mcp.figma.com/mcp" &&
    ["gmail", "google-drive", "google-calendar"].every((id) =>
      mcpPresetById(id).fields[0].help.includes("berumur pendek") &&
      mcpPresetById(id).note.includes("belum bisa diselesaikan")));
  // Mode chat sidebar v0.3.10: fungsi yang sama persis dengan bundle.
  check("Chat menggantikan sidebar menu dari bentuk tersimpan mana pun",
    SIDEBAR_MODES.every((mode) => sidebarSurface("chat", mode) === "chat"));
  check("keluar Chat memulihkan sidebar penuh, rel, atau sembunyi persis",
    SIDEBAR_MODES.every((mode) =>
      sidebarSurface(null, mode) === mode && sidebarSurface("tim", mode) === mode));
  check("sematan chat lokal menolak JSON rusak, kosong, bukan teks, dan duplikat",
    CHAT_PINNED_STORAGE_KEY === "mexoffice.chatPinned.v1" &&
    normalizePinnedConversationIds("{rusak").length === 0 &&
    normalizePinnedConversationIds(null).length === 0 &&
    JSON.stringify(normalizePinnedConversationIds('[" direct:a ", "", 7, "direct:a", "group:b"]')) ===
      JSON.stringify(["direct:a", "group:b"]));
  check("semat dan lepas sematan tidak mengubah sematan lain",
    JSON.stringify(togglePinnedConversation(["direct:a"], "group:b")) ===
      JSON.stringify(["direct:a", "group:b"]) &&
    JSON.stringify(togglePinnedConversation(["direct:a", "group:b"], "direct:a")) ===
      JSON.stringify(["group:b"]) &&
    JSON.stringify(togglePinnedConversation(["direct:a"], "  ")) ===
      JSON.stringify(["direct:a"]));
  const chatListFixture = [
    { id: "direct:dadang", title: "dadang", group: null, searchText: "dadang Editor OpenCode Otak saya OpenCode, dan model yang jalan" },
    { id: "direct:sari", title: "Sari", group: null, searchText: "Sari Desainer thumbnail" },
    { id: "group:robotik", title: "Grup Lab Robotik", group: {}, searchText: "Grup Lab Robotik dadang Sari render" },
    { id: "group:produksi", title: "Produksi", group: {}, searchText: "Produksi Sari jadwal" },
  ];
  const pinnedChatList = arrangeChatConversations(
    chatListFixture, "", ["group:robotik", "direct:dadang", "hilang"],
  );
  check("daftar chat: sematan sekali di atas, langsung dan grup tidak menggandakannya",
    pinnedChatList.pinned.map((item) => item.id).join(",") === "direct:dadang,group:robotik" &&
    pinnedChatList.direct.map((item) => item.id).join(",") === "direct:sari" &&
    pinnedChatList.groups.map((item) => item.id).join(",") === "group:produksi" &&
    pinnedChatList.total === 4);
  check("cari percakapan menemukan orang, grup, ruangan, jobdesk, dan pesan tanpa peduli kapital",
    arrangeChatConversations(chatListFixture, "DADANG", []).total === 2 &&
    arrangeChatConversations(chatListFixture, "lab robotik", []).groups[0]?.id === "group:robotik" &&
    arrangeChatConversations(chatListFixture, "thumbnail", []).direct[0]?.id === "direct:sari" &&
    arrangeChatConversations(chatListFixture, "MODEL YANG JALAN", []).direct[0]?.id === "direct:dadang" &&
    arrangeChatConversations(chatListFixture, "tidak-ada", []).total === 0 &&
    arrangeChatConversations(chatListFixture, "  ", []).total === 4);
  check("filter Semua, Langsung, dan Grup menghormati cari serta sematan",
    arrangeChatConversations(chatListFixture, "", [], "semua").total === 4 &&
    arrangeChatConversations(chatListFixture, "", [], "langsung").direct.length === 2 &&
    arrangeChatConversations(chatListFixture, "", [], "langsung").groups.length === 0 &&
    arrangeChatConversations(chatListFixture, "", [], "grup").groups.length === 2 &&
    arrangeChatConversations(chatListFixture, "dadang", ["group:robotik"], "grup").pinned[0]?.id === "group:robotik" &&
    arrangeChatConversations(chatListFixture, "", [], "tidak-dikenal").total === 4);
  check("HP mulai dari daftar chat, lalu utas untuk pilihan, editor, atau profil",
    chatPhoneSurface() === "daftar" &&
    chatPhoneSurface({ selectedId: null }) === "daftar" &&
    chatPhoneSurface({ selectedId: "direct:dadang" }) === "utas" &&
    chatPhoneSurface({ editorOpen: true }) === "utas" &&
    chatPhoneSurface({ profileOpen: true }) === "utas");
  // Utas bersih v0.3.14: modul yang sama dengan komposer dan kepala utas.
  let draftFixture = updateChatDraft({}, "direct:dadang", { text: "setengah jalan" });
  draftFixture = updateChatDraft(draftFixture, "group:konten", {
    text: "@dadang cek ini", mode: "tugas", replyToId: 7, taskEmployeeId: "dadang",
  });
  draftFixture = updateChatDraft(draftFixture, "direct:dadang", { voiceReply: true });
  check("draf tinggal di percakapannya sendiri saat pindah menu atau utas",
    CHAT_DRAFTS_STORAGE_KEY === "mexoffice.chatDrafts.v1" &&
    draftFixture["direct:dadang"].text === "setengah jalan" &&
    draftFixture["direct:dadang"].voiceReply === true &&
    draftFixture["group:konten"].mode === "tugas" &&
    draftFixture["group:konten"].replyToId === 7 &&
    normalizeChatDrafts(JSON.stringify(draftFixture))["group:konten"].text === "@dadang cek ini" &&
    Object.keys(normalizeChatDrafts("{rusak")).length === 0 &&
    Object.keys(normalizeChatDrafts({ x: { text: "" }, y: "bukan" })).length === 0);
  check("mengirim atau mengosongkan komposer menghapus draf itu saja",
    !updateChatDraft(draftFixture, "direct:dadang", { ...EMPTY_CHAT_DRAFT })["direct:dadang"] &&
    updateChatDraft(draftFixture, "direct:dadang", { ...EMPTY_CHAT_DRAFT })["group:konten"] &&
    normalizeChatDrafts({ a: { text: "x", replyToId: -3, mode: "aneh" } }).a.replyToId === null &&
    normalizeChatDrafts({ a: { text: "x", mode: "aneh" } }).a.mode === "pesan");
  check("kepala utas satu status singkat: menjawab, antre, online, sibuk, terputus",
    shortChatStatus({ state: "online", label: "Online" }, [{ status: "dikerjakan" }]) === "lagi menjawab…" &&
    shortChatStatus({ state: "online", label: "Online" }, [{ status: "antrean" }]) === "antre menjawab" &&
    shortChatStatus({ state: "online", label: "Online" }, []) === "online" &&
    shortChatStatus({ state: "belum-dites", label: "Harness belum dites" }, []) === "belum dites" &&
    shortChatStatus({ state: "istirahat", label: "Istirahat: ngopi" }, []) === "istirahat" &&
    shortChatStatus({ state: "sibuk", label: "Sibuk: render panjang" }, []) === "sibuk" &&
    shortChatStatus({ state: "sibuk", label: "Sibuk menjawab chat" }, []) === "lagi menjawab…" &&
    shortChatStatus({ state: "tidak-tersambung", label: "Otak tidak tersambung: kunci" }, []) === "tidak tersambung" &&
    shortChatStatus(null, []) === "tidak tersambung");
  check("centang hanya untuk bos, dibaca hanya dari readByIds server",
    chatDeliveryState({ authorType: "bos", readByIds: [] }) === "terkirim" &&
    chatDeliveryState({ authorType: "bos", readByIds: ["dadang"] }) === "dibaca" &&
    chatDeliveryState({ authorType: "karyawan", readByIds: ["dadang"] }) === null &&
    chatDeliveryState({ authorType: "sistem" }) === null &&
    chatDayKey("2026-12-18T02:00:00") !== chatDayKey("2026-12-17T23:00:00") &&
    chatDayKey("bukan-tanggal") === "");
  // Baris ringkas v0.3.15: cap yang sama dengan daftar percakapan.
  const stampNow = new Date(2026, 11, 18, 9, 0);
  check("cap baris chat: jam hari ini, Kemarin, tanggal pendek, kosong tanpa pesan",
    chatListStamp(new Date(2026, 11, 18, 2, 1).toISOString(), stampNow) === "02.01" &&
    chatListStamp(new Date(2026, 11, 17, 23, 5).toISOString(), stampNow) === "Kemarin" &&
    chatListStamp(new Date(2026, 11, 12, 8, 0).toISOString(), stampNow) === "12 Des" &&
    chatListStamp(new Date(2025, 11, 12, 8, 0).toISOString(), stampNow) === "12 Des 2025" &&
    chatListStamp(new Date(2026, 0, 1, 8, 0).toISOString(), new Date(2026, 0, 2, 9, 0)) === "Kemarin" &&
    chatListStamp("bukan-tanggal", stampNow) === "");
  check("Esc memunculkan UI lagi, kecuali saat ruangan dizoom",
    escapeUiAction({ uiHidden: true }) === "tampilkan-ui" &&
    escapeUiAction({ uiHidden: true, roomFocused: true }) === null);
  check("pintasan H jalan di kantor, tidak mengganggu kolom teks",
    isCleanViewKey({ key: "h", target: { tagName: "BODY" } }) &&
    isCleanViewKey({ key: "H", target: { tagName: "CANVAS" } }) &&
    !isCleanViewKey({ key: "h", target: { tagName: "INPUT" } }) &&
    !isCleanViewKey({ key: "h", target: { tagName: "TEXTAREA" } }) &&
    !isCleanViewKey({ key: "h", target: { tagName: "SELECT" } }) &&
    !isCleanViewKey({ key: "h", ctrlKey: true, target: { tagName: "BODY" } }) &&
    !isCleanViewKey({ key: "g", target: { tagName: "BODY" } }));
  // UI hidup v0.3.4: fungsi gerak yang sama persis dengan bundle dan canvas.
  check("animasi bawaan Hidup, pilihan tak dikenal tidak mengarang mode",
    normalizeMotionPreference(undefined) === "hidup" &&
    normalizeMotionPreference("tidak-dikenal") === "hidup" &&
    normalizeMotionPreference("dikurangi") === "dikurangi" &&
    MOTION_STORAGE_KEY === "mexoffice.motion.v1");
  check("prefers-reduced-motion sistem selalu menang atas pengaturan kantor",
    motionIsReduced("hidup", true) && motionIsReduced("dikurangi", false) &&
    !motionIsReduced("hidup", false));
  check("gerak dikurangi berarti durasi nol, bukan animasi lebih cepat",
    Object.keys(MOTION_DURATIONS).every((kind) => motionDuration(kind, true) === 0) &&
    motionDuration("panel") > motionDuration("exit") &&
    motionDuration("exit") >= 120 && motionDuration("panel") <= 340 &&
    easeOutCubic(0) === 0 && easeOutCubic(1) === 1 && easeOutCubic(0.5) > 0.5);
  const bubbleAt = (now, reduced = false) =>
    bubbleMotion({ now, startedAt: 10, until: 16, reduced });
  check("gelembung bicara muncul halus, diam saat dibaca, memudar saat pergi",
    bubbleAt(10).alpha === 0 && bubbleAt(10).scale < 1 && bubbleAt(10).moving &&
    bubbleAt(13).alpha === 1 && bubbleAt(13).scale === 1 && !bubbleAt(13).moving &&
    bubbleAt(15.95).alpha < 1 && bubbleAt(15.95).moving);
  check("jendela gerak gelembung terbatas, tengahnya tidak membangunkan render",
    [10.3, 11, 13, 15.5, 15.8].every((now) => !bubbleAt(now).moving) &&
    bubbleAt(10.1).moving && bubbleAt(15.9).moving);
  check("gerak dikurangi: gelembung dan titik mengetik berdiri tenang",
    bubbleAt(10, true).alpha === 1 && bubbleAt(10, true).scale === 1 &&
    !bubbleAt(10, true).moving &&
    typingDotOffsets(3.7, true).every((offset) => offset === 0) &&
    typingDotOffsets(3.7).length === 3 &&
    typingDotOffsets(3.7).every((offset) => offset <= 0 && offset >= -3));
  let state = await api("GET", "/api/office");
  check("kantor awal kosong", state.employees.length === 0 && state.tasks.length === 0 &&
    state.meetings.length === 0 && state.notes.length === 0 && !state.officeMemory);
  check("belum ada kartu izin", state.approvals.length === 0);
  check("chat awal kosong, ruangan grup tersedia",
    state.chat.groups.length === 0 && state.chat.messages.length === 0 &&
    state.chat.files.length === 0 && state.chat.queue.length === 0 &&
    state.chat.notifications.length === 0 && state.chat.rooms.length === 15);
  check("belum ada server MCP, skill contoh generik tersedia",
    state.mcpServers.length === 0 && state.skills.length === 4 && state.skills.every((skill) => skill.example));

  let settings = await api("GET", "/api/settings/harness");
  check("12 jalur otak tersedia", Object.keys(settings.brains).length === 12,
    Object.keys(settings.brains).join(","));
  check("izin bawaan tanya semua", settings.permissionMode === "tanya-semua");
  const initialConnectionStates = {
    openai: "belum-diatur",
    anthropic: "belum-diatur",
    gemini: "belum-diatur",
    openrouter: "belum-diatur",
    custom: "belum-diatur",
    "claude-code": "belum-dites",
    codex: "belum-dites",
    opencode: "belum-dites",
    hermes: "belum-dites",
    openclaw: "belum-dites",
    openbot: "belum-diatur",
    generic: "belum-diatur",
  };
  check("awal: nilai bawaan belum dites, kolom kosong belum diatur, tidak ada yang dikarang terhubung",
    JSON.stringify(connectionStates(settings.brains)) === JSON.stringify(initialConnectionStates) &&
    settings.brains.openai.connection.label === "Belum diatur" &&
    settings.brains.openai.connection.detail === "Nama modelnya belum diisi." &&
    settings.brains.custom.connection.detail === "Base URL-nya belum diisi." &&
    settings.brains.openbot.connection.detail === "Nama atau id agent OpenBot-nya belum diisi." &&
    settings.brains.codex.connection.label === "Belum dites" &&
    settings.brains.hermes.connection.detail.includes("belum ada tes atau panggilan"),
    JSON.stringify(connectionStates(settings.brains)));
  check("ringkasan kantor membawa status 12 jalur dan harness utama yang sama",
    state.harness.mainHarness === "openai" &&
    JSON.stringify(connectionStates(state.harness.brains)) === JSON.stringify(initialConnectionStates) &&
    JSON.stringify(state.harness.connection) === JSON.stringify(state.harness.brains.openai.connection) &&
    !Object.values(state.harness.brains).some((brain) => brain.connection.state === "terhubung"));

  const genericDraftTest = await testBrainDraft("generic", brainDrafts().generic);
  settings = await api("GET", "/api/settings/harness");
  check("mengetes draf membuktikan drafnya tanpa mengubah status tersimpan",
    genericDraftTest.ok && genericDraftTest.connection.state === "terhubung" &&
    genericDraftTest.connection.source === "tes" && Boolean(genericDraftTest.connection.checkedAt) &&
    settings.brains.generic.connection.state === "belum-diatur");

  settings = await saveBrains(brainDrafts());
  check("harness utama dipilih, tetapi lengkap saja tetap belum dites",
    settings.mainHarness === "openai" && settings.brains.openai.configured &&
    settings.brains.openai.connection.state === "belum-dites");
  check("draf yang disimpan persis mempertahankan tesnya, 11 jalur lain belum dites",
    settings.brains.generic.connection.state === "terhubung" &&
    settings.brains.generic.connection.checkedAt === genericDraftTest.connection.checkedAt &&
    Object.entries(settings.brains)
      .filter(([id]) => id !== "generic")
      .every(([, brain]) => brain.connection.state === "belum-dites"),
    JSON.stringify(connectionStates(settings.brains)));
  state = await api("GET", "/api/office");
  check("kunci, catatan koneksi, dan sidik jari tidak dikirim balik ke browser",
    ![settings, state].some((value) => {
      const text = JSON.stringify(value);
      return text.includes(SECRET) || text.includes("brainChecks") || /\b[a-f0-9]{64}\b/.test(text);
    }));

  const brainTestResults = {};
  for (const id of Object.keys(brainDrafts())) {
    const result = await testBrainDraft(id, { ...brainDrafts()[id], apiKey: "" });
    brainTestResults[id] = result;
    check(`tes koneksi ${id} tercatat terhubung`,
      result.ok && result.connection.state === "terhubung" &&
      result.connection.label === "Terhubung" && result.connection.source === "tes" &&
      Boolean(result.connection.checkedAt), result.message);
  }
  check("tes CLI jujur hanya --version dan login tetap harus dipastikan",
    ["claude-code", "codex", "opencode"].every((id) =>
      brainTestResults[id].message.includes("--version") &&
      brainTestResults[id].message.includes("sudah login di terminal")));
  settings = await api("GET", "/api/settings/harness");
  state = await api("GET", "/api/office");
  check("sesudah 12 tes mock semua jalur terhubung di Harness dan ringkasan kantor",
    Object.values(settings.brains).every((brain) => brain.connection.state === "terhubung") &&
    Object.values(state.harness.brains).every((brain) => brain.connection.state === "terhubung") &&
    state.harness.connection.state === "terhubung" &&
    JSON.stringify(state.harness.connection) === JSON.stringify(state.harness.brains.openai.connection));

  const savedCustomCheckedAt = settings.brains.custom.connection.checkedAt;
  const customAnthropic = await api("POST", "/api/settings/harness/test", {
    brain: "custom", model: "model-mock", baseUrl: `${mockBase}/custom-a/v1`,
    format: "anthropic", command: "", agentId: "", automationDir: "", apiKey: SECRET,
  });
  settings = await api("GET", "/api/settings/harness");
  check("custom provider format Anthropic-compatible", customAnthropic.ok);
  check("mengetes draf custom lain tidak menghapus status konfigurasi tersimpan",
    customAnthropic.connection.state === "terhubung" &&
    settings.brains.custom.connection.state === "terhubung" &&
    settings.brains.custom.connection.checkedAt === savedCustomCheckedAt);
  settings = await saveBrains(draftsWithoutKeys(brainDrafts()));
  check("menyimpan konfigurasi persis yang sama dengan kunci tersimpan mempertahankan status",
    Object.values(settings.brains).every((brain) => brain.connection.state === "terhubung") &&
    settings.brains.custom.connection.checkedAt === savedCustomCheckedAt);

  const savedCodexCheckedAt = settings.brains.codex.connection.checkedAt;
  const missingCodex = {
    ...brainDrafts().codex,
    command: path.join(binDir, "codex-tidak-ada"),
  };
  const missingCodexFailure = await requestFailure(testBrainDraft("codex", missingCodex));
  settings = await api("GET", "/api/settings/harness");
  check("draf CLI yang gagal tidak menimpa CLI tersimpan yang terhubung",
    missingCodexFailure.includes("tidak ketemu") &&
    settings.brains.codex.connection.state === "terhubung" &&
    settings.brains.codex.connection.checkedAt === savedCodexCheckedAt,
    missingCodexFailure);
  const missingCodexBrains = brainDrafts();
  missingCodexBrains.codex = missingCodex;
  settings = await saveBrains(missingCodexBrains);
  check("menyimpan perintah CLI yang tidak ada menunjukkan kegagalan tesnya",
    settings.brains.codex.connection.state === "gagal" &&
    settings.brains.codex.connection.label === "Gagal" &&
    settings.brains.codex.connection.source === "tes" &&
    settings.brains.codex.connection.detail.includes("tidak ketemu"));
  settings = await saveBrains(brainDrafts());
  check("mengembalikan perintah CLI asli mengembalikan bukti konfigurasi itu",
    settings.brains.codex.connection.state === "terhubung" &&
    settings.brains.codex.connection.checkedAt === savedCodexCheckedAt);
  check("Hermes dipanggil dengan bearer + model hermes-agent",
    seen.some((r) => r.url.startsWith("/hermes/") && r.headers.authorization === `Bearer ${SECRET}` && r.body.model === "hermes-agent"));
  check("OpenClaw dipanggil dengan token gateway + agent openclaw/default",
    seen.some((r) => r.url.startsWith("/openclaw/") && r.body.model === "openclaw/default"));

  const add = (name, extra = {}) => api("POST", "/api/employees", {
    name, role: "Penguji", jobdesk: "Menguji kantor harness.",
    character: { type: "library", id: "character-1" },
    harnessId: null, permissionMode: null, memory: "", workspace: "", ...extra,
  });
  const a = (await add("Ayu")).employee;
  const b = (await add("Bima", { harnessId: "codex", character: { type: "library", id: "character-2" } })).employee;
  check("karyawan baru mengikuti harness utama", a.harnessId === null);
  check("karyawan lain otaknya beda (Codex)", b.harnessId === "codex");

  await api("PUT", "/api/memory", { officeMemory: "Kata sandi kantor: melati-7" });
  const chat = await api("POST", "/api/chat", {
    npcId: a.id, message: "APA-KATA-SANDI", history: [], playerName: "Pemilik", activity: "", room: "",
  });
  check("memori kantor dipakai saat chat", chat.reply.includes("melati-7"), chat.reply);

  // Mode tanya-semua: tulis file pun minta izin.
  let task = (await api("POST", "/api/tasks", { npcId: a.id, brief: "TES-TULIS buat hasil.md", playerName: "Pemilik" })).task;
  let card = await waitCard();
  check("tanya-semua: kartu izin muncul sebelum aksi", card.title === "Tulis file" && card.detail.includes("isi dari karyawan"));
  check("karyawan menunggu, file belum ada", !(await stat(path.join(dataDir, "workspace", a.id, "hasil.md")).catch(() => null)));
  await api("POST", `/api/approvals/${card.id}`, { approved: true });
  task = await waitTask(task.id);
  check("setelah disetujui tugas selesai", task.status === "selesai", task.result);
  check("file benar-benar tertulis di folder kerja",
    (await readFile(path.join(dataDir, "workspace", a.id, "hasil.md"), "utf8")).includes("isi dari karyawan"));
  state = await api("GET", "/api/office");
  check("memori karyawan terisi hasil tugas",
    state.employees.find((e) => e.id === a.id).memory.includes("TES-TULIS"));

  const editA = (extra) => api("PUT", `/api/employees/${a.id}`, {
    name: "Ayu", role: "Penguji", jobdesk: "Menguji kantor harness.",
    character: { type: "library", id: "character-1" },
    harnessId: null, permissionMode: null, memory: "", workspace: "", ...extra,
  });

  // Mode tanya-berbahaya per karyawan: baca bebas, terminal ditanya.
  await editA({ permissionMode: "tanya-berbahaya" });
  task = (await api("POST", "/api/tasks", { npcId: a.id, brief: "TES-BACA hasil.md", playerName: "Pemilik" })).task;
  task = await waitTask(task.id);
  check("tanya-berbahaya: baca file jalan tanpa kartu", task.status === "selesai", task.result);
  task = (await api("POST", "/api/tasks", { npcId: a.id, brief: "TES-PERINTAH versi node", playerName: "Pemilik" })).task;
  card = await waitCard();
  check("tanya-berbahaya: terminal minta izin dengan perintah persis",
    card.detail.includes("node --version"), card.detail);
  await api("POST", `/api/approvals/${card.id}`, { approved: true });
  task = await waitTask(task.id);
  check("perintah benar-benar jalan", task.status === "selesai" && task.result.includes("Jalankan perintah"), task.result);

  // Mode bebas: tulis sendiri, tapi yang kritis tetap selalu tanya.
  await editA({ permissionMode: "bebas" });
  task = (await api("POST", "/api/tasks", { npcId: a.id, brief: "TES-TULIS lagi", playerName: "Pemilik" })).task;
  task = await waitTask(task.id);
  check("bebas: tulis file tanpa kartu", task.status === "selesai", task.result);
  for (const [marker, label] of [
    ["TES-HAPUS", "hapus file"], ["TES-PUSH", "git push"],
    ["TES-KELUAR", "keluar folder kerja"], ["TES-INSTALL", "install paket"],
  ]) {
    task = (await api("POST", "/api/tasks", { npcId: a.id, brief: `${marker} sekarang`, playerName: "Pemilik" })).task;
    card = await waitCard();
    check(`bebas pun ${label} selalu minta izin`, card.level === "kritis" && Boolean(card.criticalReason), JSON.stringify(card));
    await api("POST", `/api/approvals/${card.id}`, { approved: false });
    task = await waitTask(task.id);
    check(`${label} yang ditolak tidak dijalankan`, task.result.includes("Ditolak pemilik"), task.result);
  }
  check("file masih ada setelah hapus ditolak",
    Boolean(await stat(path.join(dataDir, "workspace", a.id, "hasil.md")).catch(() => null)));

  // Semua otak benar-benar dipanggil: CLI lewat tugas, sisanya lewat chat.
  const editB = (harnessId) => api("PUT", `/api/employees/${b.id}`, {
    name: "Bima", role: "Penguji", jobdesk: "Menguji kantor harness.",
    character: { type: "library", id: "character-2" },
    harnessId, permissionMode: "bebas", memory: "", workspace: "",
  });
  for (const [id, who] of [["claude-code", "claude"], ["codex", "codex"], ["opencode", "opencode"]]) {
    await editB(id);
    task = (await api("POST", "/api/tasks", { npcId: b.id, brief: "Halo, perkenalkan dirimu.", playerName: "Pemilik" })).task;
    task = await waitTask(task.id);
    check(`tugas jalan lewat CLI ${id}`, task.status === "selesai" && task.result.includes(`OK dari ${who}`), task.result);
  }
  for (const id of ["anthropic", "gemini", "openrouter", "custom", "hermes", "openclaw", "openbot", "generic"]) {
    await editB(id);
    const reply = await api("POST", "/api/chat", {
      npcId: b.id, message: "Halo", history: [], playerName: "Pemilik", activity: "", room: "",
    });
    check(`chat jalan lewat ${id}`, reply.reply.includes("OK dari"), reply.reply);
  }

  // Rapat: Ayu di harness utama, Bima di Codex.
  await editB("codex");
  const meeting = (await api("POST", "/api/meetings", { topic: "Rencana minggu ini", playerName: "Pemilik" })).meeting;
  check("rapat: semua bicara dengan otaknya sendiri", meeting.discussion.length === 2 &&
    meeting.discussion.some((t) => t.text.includes("codex")), JSON.stringify(meeting.discussion));
  check("rapat: keputusan dan tindak lanjut tersimpan",
    meeting.decisions.length > 0 && meeting.followups.length > 0);
  state = await api("GET", "/api/office");
  check("keputusan rapat masuk memori kantor", state.officeMemory.includes("Rencana minggu ini"));

  /* ---------------- v0.3: skill, MCP, delegasi ---------------- */

  const saveEmployee = async (id, extra) => {
    const e = (await api("GET", "/api/office")).employees.find((item) => item.id === id);
    return api("PUT", `/api/employees/${id}`, {
      name: e.name, role: e.role, jobdesk: e.jobdesk, character: e.character,
      harnessId: e.harnessId, permissionMode: e.permissionMode, memory: e.memory,
      workspace: e.workspace, skillIds: e.skillIds, mcpTools: e.mcpTools, ...extra,
    });
  };
  const giveTask = (npcId, brief) => api("POST", "/api/tasks", { npcId, brief, playerName: "Pemilik" });
  const c = (await add("Cici", {
    harnessId: "gemini", permissionMode: "bebas",
    character: { type: "library", id: "character-3" },
  })).employee;

  const MCP_SECRET = "kunci-mcp-tes-456";
  const stdioServer = (await api("POST", "/api/mcp/servers", {
    name: "Catatan Lokal", transport: "stdio", command: process.execPath,
    args: [mcpScript], env: { MCP_KUNCI: MCP_SECRET, MCP_CALL_LOG: mcpLog },
    url: "", token: "", headers: {},
  })).server;
  check("MCP stdio terpasang, alatnya terbaca dari servernya",
    stdioServer.id === "catatan-lokal" && stdioServer.tools.length === 4 && !stdioServer.lastError,
    JSON.stringify(stdioServer));
  check("klasifikasi alat MCP: baca biasa, tulis berisiko, hapus dan tak dikenal kritis",
    stdioServer.tools.find((t) => t.name === "cari_catatan").level === "biasa" &&
    stdioServer.tools.find((t) => t.name === "catat_baru").level === "berisiko" &&
    stdioServer.tools.find((t) => t.name === "hapus_semua").level === "kritis" &&
    stdioServer.tools.find((t) => t.name === "misterius").level === "kritis");
  const httpServer = (await api("POST", "/api/mcp/servers", {
    name: "Catatan HTTP", transport: "http", command: "", args: [], env: {},
    url: `${mockBase}/mcp-http`, token: "token-mcp-http-tes", headers: {},
  })).server;
  check("MCP HTTP terpasang lewat SSE, alatnya muncul",
    httpServer.tools.length === 1 && httpServer.tools[0].name === "cek_http", JSON.stringify(httpServer));
  state = await api("GET", "/api/office");
  check("kunci dan token MCP tidak bocor ke browser",
    !JSON.stringify(state).includes(MCP_SECRET) && !JSON.stringify(state).includes("token-mcp-http-tes"));

  const customSkill = (await api("POST", "/api/skills", {
    name: "Catatan tim",
    description: "Mencari catatan sebelum menjawab.",
    instructions: "Selalu sebut sumber catatan MCP yang kamu pakai, dan jangan mengarang isinya.",
    tools: ["read_file", "mcp:catatan-lokal:cari_catatan"],
  })).skill;
  check("skill sendiri dibuat dengan instruksi dan alatnya",
    customSkill.tools.includes("mcp:catatan-lokal:cari_catatan") && !customSkill.example);

  await saveEmployee(a.id, {
    permissionMode: "tanya-semua",
    skillIds: ["contoh-riset"],
    mcpTools: [
      "mcp:catatan-lokal:cari_catatan", "mcp:catatan-lokal:catat_baru",
      "mcp:catatan-lokal:hapus_semua", "mcp:catatan-http:cek_http",
    ],
  });
  await saveEmployee(c.id, { skillIds: [customSkill.id], mcpTools: [] });
  await saveEmployee(b.id, { harnessId: "codex", permissionMode: "bebas", skillIds: [], mcpTools: [] });

  task = (await giveTask(a.id, "TES-SKILL periksa bahan ini")).task;
  task = await waitTask(task.id);
  check("skill contoh terpasang dan masuk instruksi karyawan",
    task.result.includes("Skill riset aktif"), task.result);

  task = (await giveTask(a.id, "TES-MCP-BACA cari melati")).task;
  card = await waitCard();
  check("tanya-semua: alat MCP minta izin dengan argumen persis",
    card.title === "Alat MCP cari_catatan" && card.detail.includes('"query": "melati"'), JSON.stringify(card));
  await api("POST", `/api/approvals/${card.id}`, { approved: true });
  task = await waitTask(task.id);
  check("alat MCP stdio benar-benar jalan setelah disetujui",
    task.status === "selesai" && task.result.includes("melati-mcp"), task.result);

  task = (await giveTask(b.id, "TES-MCP-BACA coba alat orang lain")).task;
  task = await waitTask(task.id);
  check("karyawan yang tidak dipasangi tidak bisa memakai alat MCP",
    task.result.includes("Alat ditolak server") && task.result.includes("tidak dipasangkan"), task.result);
  check("server MCP hanya dipanggil karyawan yang berhak",
    (await readFile(mcpLog, "utf8")).trim().split("\n").filter((line) => line === "cari_catatan").length === 1);

  task = (await giveTask(c.id, "TES-MCP-BACA lewat skill")).task;
  task = await waitTask(task.id);
  check("skill sendiri memasangkan alat MCP ke karyawannya",
    task.status === "selesai" && task.result.includes("melati-mcp"), task.result);

  await saveEmployee(a.id, { permissionMode: "tanya-berbahaya" });
  task = (await giveTask(a.id, "TES-MCP-TULIS catat sesuatu")).task;
  card = await waitCard();
  check("tanya-berbahaya: alat MCP yang mengubah minta izin", card.level === "berisiko", JSON.stringify(card));
  await api("POST", `/api/approvals/${card.id}`, { approved: true });
  task = await waitTask(task.id);
  check("alat MCP tulis jalan setelah disetujui", task.result.includes("catatan-baru-tersimpan"), task.result);

  await saveEmployee(a.id, { permissionMode: "bebas" });
  task = (await giveTask(a.id, "TES-MCP-HTTP cek kantor")).task;
  task = await waitTask(task.id);
  check("bebas: alat MCP HTTP yang hanya membaca jalan tanpa kartu",
    task.status === "selesai" && task.result.includes("http-mcp"), task.result);
  task = (await giveTask(a.id, "TES-MCP-HAPUS sekarang")).task;
  card = await waitCard();
  check("bebas pun alat MCP berbahaya selalu minta izin",
    card.level === "kritis" && Boolean(card.criticalReason), JSON.stringify(card));
  await api("POST", `/api/approvals/${card.id}`, { approved: false });
  task = await waitTask(task.id);
  check("alat MCP berbahaya yang ditolak tidak dipanggil",
    task.result.includes("Ditolak pemilik") && !(await readFile(mcpLog, "utf8")).includes("hapus_semua"),
    task.result);

  // Delegasi dua otak berbeda: Ayu di harness utama, Bima di Codex.
  const parent = (await giveTask(a.id, "TES-DELEGASI proyek besar dua bagian")).task;
  const finishedParent = await waitTask(parent.id);
  state = await api("GET", "/api/office");
  const subtask = state.tasks.find((t) => t.parentTaskId === parent.id);
  check("delegasi: sub-tugas masuk ke rekan dengan otaknya sendiri",
    subtask && subtask.npcId === b.id && subtask.depth === 1 && subtask.delegatedBy === a.id &&
    subtask.status === "selesai" && subtask.result.includes("codex"), JSON.stringify(subtask));
  check("delegasi: hasil kembali dan dirangkum jadi hasil akhir",
    finishedParent.status === "selesai" && finishedParent.result.includes("Rangkuman akhir") &&
    finishedParent.result.includes("Bagian Bima selesai"), finishedParent.result);
  check("pohon tugas: akar, induk, dan rantai tersimpan",
    subtask.rootTaskId === parent.id && subtask.chain.join(",") === `${a.id},${b.id}`);
  check("memori delegasi masuk karyawan terkait dan kantor",
    state.officeMemory.includes("Delegasi Ayu → Bima") &&
    state.employees.find((e) => e.id === a.id).memory.includes("Delegasi ke Bima") &&
    state.employees.find((e) => e.id === b.id).memory.includes("Sub-tugas delegasi"));

  // Antrean: Cici lagi kerja, sub-tugas Ayu mengantre di dia.
  const slow = (await giveTask(c.id, "TES-LAMBAT-DELEGASI pekerjaan panjang")).task;
  const queueParent = (await giveTask(a.id, "TES-ANTREAN minta bantuan Cici")).task;
  const queued = await waitFor("sub-tugas mengantre", async () => {
    const rows = (await api("GET", "/api/office")).tasks;
    return rows.find((t) => t.parentTaskId === queueParent.id && t.status === "antrean") || null;
  }, 5000);
  check("sub-tugas mengantre selama karyawannya sibuk", queued.npcId === c.id);
  const slowDone = await waitTask(slow.id);
  check("delegasi yang saling menunggu ditolak, bukan macet",
    slowDone.result.includes("saling menunggu"), slowDone.result);
  const queueDone = await waitTask(queueParent.id);
  check("antrean jalan sendiri lalu dirangkum induknya",
    queueDone.result.includes("Sub antrean selesai"), queueDone.result);

  // Delegasi tidak bisa mengelak izin berbahaya.
  const dangerParent = (await giveTask(a.id, "TES-DELEGASI-BERBAHAYA bersihkan folder")).task;
  card = await waitCard();
  check("aksi berbahaya di sub-tugas tetap minta izin pemilik",
    card.level === "kritis" && card.employeeName === "Bima", JSON.stringify(card));
  await api("POST", `/api/approvals/${card.id}`, { approved: false });
  const dangerDone = await waitTask(dangerParent.id);
  state = await api("GET", "/api/office");
  check("penolakan izin di sub-tugas tercatat dan induknya tetap selesai",
    dangerDone.status === "selesai" &&
    state.tasks.find((t) => t.parentTaskId === dangerParent.id).result.includes("Ditolak pemilik"));

  for (const [marker, label, needle] of [
    ["TES-DELEGASI-DIRI", "delegasi ke diri sendiri", "dirinya sendiri"],
    ["TES-MELINGKAR", "delegasi melingkar", "melingkar"],
    ["TES-KEDALAMAN", "batas kedalaman", "batas kedalaman delegasi"],
  ]) {
    task = (await giveTask(a.id, `${marker} uji batas`)).task;
    task = await waitTask(task.id);
    check(`${label} ditolak server`, task.result.includes(needle), task.result);
  }
  state = await api("GET", "/api/office");
  const depthRoot = state.tasks.find((t) => t.brief.startsWith("TES-KEDALAMAN"));
  check("pohon kedalaman berhenti di tingkat 2",
    state.tasks.filter((t) => t.rootTaskId === depthRoot.id).map((t) => t.depth).sort().join(",") === "0,1,2");

  task = (await giveTask(a.id, "TES-BATAS-SUB pecah terus")).task;
  task = await waitTask(task.id);
  state = await api("GET", "/api/office");
  check("batas jumlah sub-tugas ditegakkan",
    state.tasks.filter((t) => t.parentTaskId === task.id).length === 4 &&
    task.result.includes("sudah punya 4 sub-tugas"), task.result);

  // Rapat v0.2 tadi: tindak lanjutnya jadi tugas beneran, sekali saja.
  const delegated = await api("POST", `/api/meetings/${meeting.id}/delegate`, { playerName: "Pemilik" });
  check("tindak lanjut rapat jadi tugas delegasi",
    delegated.tasks.length === 1 && delegated.tasks[0].source === "rapat" &&
    delegated.tasks[0].meetingId === meeting.id, JSON.stringify(delegated));
  await waitTask(delegated.tasks[0].id);
  const again = await api("POST", `/api/meetings/${meeting.id}/delegate`, { playerName: "Pemilik" });
  check("tindak lanjut yang sama tidak dijalankan dua kali",
    again.tasks.length === 0 && again.skipped.length === 1);
  state = await api("GET", "/api/office");
  check("hasil tindak lanjut rapat masuk memori kantor",
    state.officeMemory.includes("Tindak lanjut rapat oleh Ayu"));

  // Chat + grup v0.3.9. Otak tetap mock lokal, tetapi server, antrean,
  // berkas, ekstraksi, transkripsi lokal, tugas, dan izinnya sungguhan.
  const chatState = () => api("GET", "/api/office");
  const sendChat = (conversationId, text, extra = {}) => api("POST", "/api/chat/messages", {
    conversationId, text, mode: "pesan", taskEmployeeId: null, voiceReply: false, files: [], ...extra,
  });
  const waitChat = (label, predicate, timeout = 15000) => waitFor(label, async () => {
    const current = await chatState();
    return predicate(current) || null;
  }, timeout);
  const waitReply = (conversationId, marker, employeeId = null) => waitChat(
    `balasan ${marker}`,
    (current) => current.chat.messages.find((message) =>
      message.conversationId === conversationId && message.authorType === "karyawan" &&
      (!employeeId || message.employeeId === employeeId) && message.text.includes(marker)),
  );
  const apiFailure = async (method, route, body) => {
    try { await api(method, route, body); return ""; } catch (error) { return error.message; }
  };
  const upload = (name, bytes) => ({ name, dataBase64: Buffer.from(bytes).toString("base64") });
  const crc32 = (bytes) => {
    let crc = 0xffffffff;
    for (const byte of bytes) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
    return (crc ^ 0xffffffff) >>> 0;
  };
  const storedDocx = (text) => {
    const name = Buffer.from("word/document.xml");
    const data = Buffer.from(`<?xml version="1.0"?><w:document xmlns:w="urn:x"><w:body><w:p><w:r><w:t>${text}</w:t></w:r></w:p></w:body></w:document>`);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4);
    local.writeUInt32LE(crc32(data), 14); local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22); local.writeUInt16LE(name.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6);
    central.writeUInt32LE(crc32(data), 16); central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24); central.writeUInt16LE(name.length, 28);
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10);
    end.writeUInt32LE(central.length + name.length, 12);
    end.writeUInt32LE(local.length + name.length + data.length, 16);
    return Buffer.concat([local, name, data, central, name, end]);
  };
  const textPdf = (text) => Buffer.from(
    `%PDF-1.4\n1 0 obj\n<< /Length 44 >>\nstream\nBT (${text}) Tj ET\nendstream\nendobj\n%%EOF\n`,
  );
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=",
    "base64",
  );
  const wav = Buffer.alloc(44);
  wav.write("RIFF", 0); wav.writeUInt32LE(36, 4); wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(8000, 24); wav.writeUInt32LE(16000, 28); wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34); wav.write("data", 36);

  const d = (await api("POST", "/api/employees", {
    name: "Dedi", role: "Operator", jobdesk: "Memantau antrean operasional.",
    character: { type: "library", id: "character-4" }, harnessId: "generic",
    permissionMode: "bebas", memory: "", workspace: "", skillIds: [], mcpTools: [],
    capabilityOverride: { image: null, file: null, voice: null },
  })).employee;
  const saveChatEmployee = async (id, extra) => {
    const current = (await chatState()).employees.find((employee) => employee.id === id);
    return api("PUT", `/api/employees/${id}`, {
      name: current.name, role: current.role, jobdesk: current.jobdesk,
      character: current.character, harnessId: current.harnessId,
      permissionMode: current.permissionMode, memory: current.memory,
      workspace: current.workspace, skillIds: current.skillIds, mcpTools: current.mcpTools,
      capabilityOverride: current.capabilityOverride, ...extra,
    });
  };
  await saveChatEmployee(a.id, {
    role: "Penulis naskah", jobdesk: "Menulis naskah hook cerita dan judul.",
    capabilityOverride: { image: null, file: null, voice: true },
  });
  await saveChatEmployee(b.id, {
    role: "Desainer visual", jobdesk: "Membuat thumbnail visual warna dan komposisi.",
  });
  await saveChatEmployee(c.id, {
    role: "Akuntan keuangan", jobdesk: "Mengurus anggaran keuangan invoice dan kas.",
  });
  state = await chatState();
  check("kemampuan model terdeteksi dan bisa dikoreksi manual",
    state.chat.capabilities[a.id].detected.image === true &&
    state.chat.capabilities[a.id].detected.voice === false &&
    state.chat.capabilities[a.id].voice === true &&
    state.chat.capabilities[b.id].image === false &&
    state.chat.capabilities[c.id].image === true && state.chat.capabilities[c.id].voice === true,
    JSON.stringify(state.chat.capabilities));
  check("status online mengikuti otak yang tersambung",
    [a.id, b.id, c.id, d.id].every((id) => state.chat.statuses[id].state === "online"),
    JSON.stringify(state.chat.statuses));

  settings = await api("GET", "/api/settings/harness");
  const originalGenericCheckedAt = settings.brains.generic.connection.checkedAt;
  const untestedBrains = brainDrafts();
  untestedBrains.generic.model = "model-belum-dites";
  settings = await saveBrains(untestedBrains);
  state = await chatState();
  check("mengubah model membatalkan bukti lama dan chat tidak mengaku online",
    settings.brains.generic.connection.state === "belum-dites" &&
    state.harness.brains.generic.connection.state === "belum-dites" &&
    state.chat.statuses[d.id].state === "belum-dites" &&
    state.chat.statuses[d.id].label === "Harness belum dites",
    JSON.stringify(state.chat.statuses[d.id]));
  const untestedChat = await sendChat(`direct:${d.id}`, "CHAT-BELUM-DITES buktikan panggilan");
  check("harness belum dites tetap boleh dicoba lewat chat",
    untestedChat.queued.length === 1 && untestedChat.queued[0].employeeId === d.id &&
    !untestedChat.notice.includes("antrean"), JSON.stringify(untestedChat));
  await waitReply(`direct:${d.id}`, "CHAT-BELUM-DITES", d.id);
  settings = await api("GET", "/api/settings/harness");
  state = await chatState();
  check("panggilan chat nyata mengubah belum dites menjadi terhubung",
    settings.brains.generic.connection.state === "terhubung" &&
    settings.brains.generic.connection.source === "panggilan" &&
    settings.brains.generic.connection.detail === "Panggilan terakhir berhasil." &&
    state.chat.statuses[d.id].state === "online");

  const failedBrains = brainDrafts();
  failedBrains.generic.model = "model-gagal-status";
  settings = await saveBrains(failedBrains);
  check("model gagal yang baru disimpan belum dites sebelum ada bukti",
    settings.brains.generic.connection.state === "belum-dites");
  const genericFailure = await requestFailure(
    testBrainDraft("generic", { ...failedBrains.generic, apiKey: "" }),
  );
  settings = await api("GET", "/api/settings/harness");
  state = await chatState();
  check("tes HTTP gagal tercatat jujur, chat terputus, kunci disembunyikan",
    genericFailure.includes("mock status gagal") &&
    genericFailure.includes("[kunci disembunyikan]") && !genericFailure.includes(SECRET) &&
    settings.brains.generic.connection.state === "gagal" &&
    settings.brains.generic.connection.label === "Gagal" &&
    settings.brains.generic.connection.source === "tes" &&
    settings.brains.generic.connection.detail.includes("mock status gagal") &&
    !JSON.stringify(settings).includes(SECRET) &&
    state.chat.statuses[d.id].state === "tidak-tersambung" &&
    state.chat.statuses[d.id].label.includes("mock status gagal"),
    genericFailure);
  const changedKeyBrains = brainDrafts();
  changedKeyBrains.generic.model = "model-gagal-status";
  changedKeyBrains.generic.apiKey = "kunci-lain-tes-456";
  settings = await saveBrains(changedKeyBrains);
  check("mengubah kunci saja membuat konfigurasi belum dites lagi",
    settings.brains.generic.connection.state === "belum-dites" &&
    !JSON.stringify(settings).includes("kunci-lain-tes-456"));
  settings = await saveBrains(failedBrains);
  check("mengembalikan kunci asli mengembalikan kegagalan konfigurasi itu",
    settings.brains.generic.connection.state === "gagal");
  const changedEndpointBrains = brainDrafts();
  changedEndpointBrains.generic.model = "model-gagal-status";
  changedEndpointBrains.generic.baseUrl = `${mockBase}/generic-lain/v1`;
  settings = await saveBrains(changedEndpointBrains);
  check("mengubah endpoint saja membuat konfigurasi belum dites lagi",
    settings.brains.generic.connection.state === "belum-dites");
  settings = await saveBrains(brainDrafts());
  state = await chatState();
  check("mengembalikan konfigurasi asli mengembalikan bukti dan status online",
    settings.brains.generic.connection.state === "terhubung" &&
    settings.brains.generic.connection.checkedAt === originalGenericCheckedAt &&
    state.chat.statuses[d.id].state === "online");

  await api("POST", `/api/chat/conversations/${encodeURIComponent(`direct:${a.id}`)}/read`, {});
  const direct = await sendChat(`direct:${a.id}`, "CHAT-LANGSUNG halo Ayu");
  check("chat langsung tersimpan dan membangunkan karyawannya",
    direct.message.authorType === "bos" && direct.queued.length === 1 && direct.queued[0].employeeId === a.id);
  const directReply = await waitReply(`direct:${a.id}`, "CHAT-LANGSUNG", a.id);
  state = await chatState();
  check("balasan langsung belum dibaca, berlabel notifikasi, dan masuk memori",
    directReply.readAt === null &&
    state.chat.notifications.some((item) => item.type === "pesan" && item.messageId === directReply.id && !item.readAt) &&
    state.officeMemory.includes("CHAT-LANGSUNG") &&
    state.employees.find((employee) => employee.id === a.id).memory.includes("CHAT-LANGSUNG"));
  await api("POST", `/api/chat/conversations/${encodeURIComponent(`direct:${a.id}`)}/read`, {});
  state = await chatState();
  check("membuka percakapan menandai pesan dan notifikasinya terbaca",
    state.chat.messages.find((message) => message.id === directReply.id).readAt &&
    state.chat.notifications.find((item) => item.messageId === directReply.id).readAt);
  check("centang dua hanya setelah job karyawan untuk pesan itu dimulai",
    state.chat.messages.find((message) => message.id === direct.message.id)
      .readByIds.join(",") === a.id &&
    directReply.sourceMessageId === direct.message.id);
  const quotedChat = await sendChat(`direct:${a.id}`, "CHAT-KUTIPAN maksudku yang ini", {
    replyToId: directReply.id,
  });
  const quotedReply = await waitReply(`direct:${a.id}`, "CHAT-KUTIPAN", a.id);
  state = await chatState();
  check("balas dengan kutipan tersimpan dan masuk konteks karyawan",
    quotedChat.message.replyToId === directReply.id &&
    quotedReply.text.includes("Kutipan terbaca.") &&
    state.chat.messages.find((message) => message.id === quotedChat.message.id)
      .readByIds.includes(a.id),
    JSON.stringify(quotedReply));
  const foreignMessage = state.chat.messages.find((message) =>
    message.conversationId === `direct:${d.id}`);
  const foreignQuote = await apiFailure("POST", "/api/chat/messages", {
    conversationId: `direct:${a.id}`, text: "kutipan asing", mode: "pesan",
    taskEmployeeId: null, voiceReply: false, files: [], replyToId: foreignMessage.id,
  });
  const brokenQuote = await apiFailure("POST", "/api/chat/messages", {
    conversationId: `direct:${a.id}`, text: "kutipan rusak", mode: "pesan",
    taskEmployeeId: null, voiceReply: false, files: [], replyToId: "bukan-angka",
  });
  check("kutipan dari percakapan lain atau bentuk rusak ditolak server",
    foreignQuote.includes("tidak ada di percakapan ini") &&
    brokenQuote.includes("tidak valid"),
    `${foreignQuote} | ${brokenQuote}`);

  let chatGroup = (await api("POST", "/api/chat/groups", {
    name: "Tim produksi", kind: "grup", roomId: null, memberIds: [a.id, b.id, c.id],
    autoReply: { enabled: true, maxResponders: 2, cooldownSeconds: 600 },
  })).group;
  const mentioned = await sendChat(chatGroup.id, "@Cici CHAT-MENTION jawab sendiri ya");
  check("@mention wajib menjawab dan tidak membangunkan yang lain",
    mentioned.queued.length === 1 && mentioned.queued[0].employeeId === c.id &&
    mentioned.queued[0].reason === "mention", JSON.stringify(mentioned));
  await waitReply(chatGroup.id, "CHAT-MENTION", c.id);
  state = await chatState();
  check("jawaban karyawan tidak memicu obrolan sesama karyawan",
    state.chat.queue.length === 0 &&
    state.chat.messages.filter((message) => message.authorType === "karyawan" && message.text.includes("CHAT-MENTION")).length === 1);

  const relevantText = "naskah hook thumbnail visual anggaran keuangan";
  const relevant = await sendChat(chatGroup.id, `${relevantText} CHAT-RELEVAN`);
  check("penyahut relevan dibatasi maksimum per pesan",
    relevant.queued.length === 2 &&
    relevant.queued.map((job) => job.employeeId).join(",") === `${a.id},${b.id}` &&
    relevant.queued.every((job) => job.reason === "relevan"), JSON.stringify(relevant.queued));
  await waitReply(chatGroup.id, "CHAT-RELEVAN", a.id);
  await waitReply(chatGroup.id, "CHAT-RELEVAN", b.id);
  const cooled = await sendChat(chatGroup.id, `${relevantText} CHAT-RELEVAN-DUA`);
  check("cooldown menahan penyahut yang baru bicara",
    cooled.queued.length === 1 && cooled.queued[0].employeeId === c.id, JSON.stringify(cooled.queued));
  await waitReply(chatGroup.id, "CHAT-RELEVAN-DUA", c.id);
  const allCooled = await sendChat(chatGroup.id, `${relevantText} CHAT-RELEVAN-TIGA`);
  check("semua cooldown berarti tidak ada token yang dibakar",
    allCooled.queued.length === 0 && allCooled.notice.includes("cooldown"), JSON.stringify(allCooled));

  chatGroup = (await api("PUT", `/api/chat/groups/${chatGroup.id}`, {
    name: chatGroup.name, kind: "grup", roomId: null, memberIds: [a.id, b.id, c.id],
    autoReply: { enabled: false, maxResponders: 2, cooldownSeconds: 600 },
  })).group;
  const autoOff = await sendChat(chatGroup.id, "naskah hook CHAT-MATI");
  check("sahutan otomatis bisa dimatikan per grup",
    autoOff.queued.length === 0 && autoOff.notice.includes("@nama") &&
    autoOff.message.readByIds.length === 0);
  const everyone = await sendChat(chatGroup.id, "@semua CHAT-SEMUA");
  check("@semua membangunkan semua anggota tetap",
    everyone.queued.length === 3 && everyone.queued.every((job) => job.reason === "mention"));
  await waitReply(chatGroup.id, "CHAT-SEMUA", a.id);
  await waitReply(chatGroup.id, "CHAT-SEMUA", b.id);
  await waitReply(chatGroup.id, "CHAT-SEMUA", c.id);
  state = await chatState();
  check("riwayat grup menjadi memori grup dan kantor",
    state.chat.groups.find((group) => group.id === chatGroup.id).memory.includes("CHAT-SEMUA") &&
    state.officeMemory.includes("CHAT-SEMUA"));
  chatGroup = (await api("PUT", `/api/chat/groups/${chatGroup.id}`, {
    name: "Tim produksi inti", kind: "grup", roomId: null, memberIds: [a.id, b.id],
    autoReply: { enabled: true, maxResponders: 1, cooldownSeconds: 30 },
  })).group;
  check("grup bisa diedit dan anggotanya dikurangi",
    chatGroup.name === "Tim produksi inti" && chatGroup.memberIds.join(",") === `${a.id},${b.id}`);
  chatGroup = (await api("PUT", `/api/chat/groups/${chatGroup.id}`, {
    name: chatGroup.name, kind: "grup", roomId: null, memberIds: [a.id, b.id, c.id],
    autoReply: chatGroup.autoReply,
  })).group;
  check("anggota grup bisa ditambah lagi", chatGroup.memberIds.length === 3);

  let roomGroup = (await api("POST", "/api/chat/groups", {
    name: "Grup Lab Robotik", kind: "ruangan", roomId: "robotik", memberIds: [b.id, c.id],
    autoReply: { enabled: true, maxResponders: 2, cooldownSeconds: 60 },
  })).group;
  check("grup ruangan menyimpan ruangan dan anggota tetap pilihan bos",
    roomGroup.roomId === "robotik" && roomGroup.roomName === "Lab Robotik" &&
    roomGroup.memberIds.join(",") === `${b.id},${c.id}`);
  roomGroup = (await api("PUT", `/api/chat/groups/${roomGroup.id}`, {
    name: roomGroup.name, kind: "ruangan", roomId: "robotik", memberIds: [b.id],
    autoReply: roomGroup.autoReply,
  })).group;
  check("anggota grup ruangan tetap sampai bos mengubahnya", roomGroup.memberIds.join(",") === b.id);

  const temporary = (await api("POST", "/api/chat/groups", {
    name: "Sementara", kind: "grup", roomId: null, memberIds: [a.id],
    autoReply: { enabled: false, maxResponders: 0, cooldownSeconds: 0 },
  })).group;
  await sendChat(temporary.id, "CHAT-HAPUS");
  await api("DELETE", `/api/chat/groups/${temporary.id}`);
  state = await chatState();
  check("menghapus grup ikut menghapus riwayat grup itu",
    !state.chat.groups.some((group) => group.id === temporary.id) &&
    !state.chat.messages.some((message) => message.conversationId === temporary.id));

  const slowChatTask = (await giveTask(c.id, "TES-LAMBAT-CHAT pekerjaan panjang")).task;
  state = await chatState();
  check("status sibuk menyebut tugas yang sedang dikerjakan",
    state.chat.statuses[c.id].state === "sibuk" &&
    state.chat.statuses[c.id].label.includes("TES-LAMBAT-CHAT"), JSON.stringify(state.chat.statuses[c.id]));
  const busyChat = await sendChat(`direct:${c.id}`, "CHAT-ANTRE jawab setelah tugas");
  check("karyawan sibuk tetap bisa dikirimi dan jawabannya antre",
    busyChat.queued[0].status === "antrean" && busyChat.notice.includes("antrean"), JSON.stringify(busyChat));
  await waitTask(slowChatTask.id);
  await waitReply(`direct:${c.id}`, "CHAT-ANTRE", c.id);
  check("antrean chat jalan sendiri setelah tugas selesai", true);

  const disconnectedBrains = brainDrafts();
  disconnectedBrains.generic.model = "";
  await api("PUT", "/api/settings/harness", {
    mainHarness: "openai", permissionMode: "tanya-semua", brains: disconnectedBrains,
  });
  state = await chatState();
  check("otak belum lengkap tampil tidak tersambung",
    state.chat.statuses[d.id].state === "tidak-tersambung", JSON.stringify(state.chat.statuses[d.id]));
  const offlineChat = await sendChat(`direct:${d.id}`, "CHAT-TERPUTUS tunggu otak");
  check("pesan ke otak terputus tersimpan di antrean",
    offlineChat.queued[0].status === "antrean" && offlineChat.notice.includes("tidak tersambung"));
  await api("PUT", "/api/settings/harness", {
    mainHarness: "openai", permissionMode: "tanya-semua", brains: brainDrafts(),
  });
  await waitReply(`direct:${d.id}`, "CHAT-TERPUTUS", d.id);
  check("menyambungkan otak menjalankan antrean chat", true);

  const seenBeforeImage = seen.length;
  await sendChat(`direct:${a.id}`, "CHAT-GAMBAR lihat ini", { files: [upload("contoh.png", png)] });
  await waitReply(`direct:${a.id}`, "CHAT-GAMBAR", a.id);
  check("gambar benar-benar dikirim ke model vision",
    seen.slice(seenBeforeImage).some((item) => JSON.stringify(item.body).includes("image_url") &&
      JSON.stringify(item.body).includes("data:image/png;base64,")));
  await sendChat(`direct:${b.id}`, "CHAT-GAMBAR-TOLAK lihat ini", { files: [upload("tolak.png", png)] });
  const refusal = await waitChat("penolakan gambar", (current) =>
    current.chat.messages.find((message) => message.employeeId === b.id && message.transferToIds.length));
  check("model tanpa vision jujur dan menawarkan rekan yang mampu",
    refusal.text.includes("tidak ditandai bisa melihat gambar") && refusal.text.includes("tidak akan mengarang") &&
    refusal.transferToIds.includes(a.id), JSON.stringify(refusal));
  const transferred = await api("POST", `/api/chat/messages/${refusal.id}/transfer`, { employeeId: a.id });
  check("alihan membawa pesan dan gambar asli ke rekan vision",
    transferred.conversationId === `direct:${a.id}` && transferred.message.attachmentIds.length === 1);
  await waitReply(`direct:${a.id}`, "CHAT-GAMBAR-TOLAK", a.id);

  const seenBeforeDocs = seen.length;
  const docs = await sendChat(`direct:${a.id}`, "CHAT-DOKUMEN baca tiga berkas", {
    files: [
      upload("bahan.txt", "DOKUMEN-AYU-91"),
      upload("bahan.docx", storedDocx("DOCX-LOKAL-62")),
      upload("bahan.pdf", textPdf("PDF-LOKAL-73")),
    ],
  });
  await waitReply(`direct:${a.id}`, "CHAT-DOKUMEN", a.id);
  const docRequest = seen.slice(seenBeforeDocs).map((item) => JSON.stringify(item.body)).join("\n");
  state = await chatState();
  check("TXT, DOCX, dan PDF diekstrak lokal lalu teksnya sampai ke karyawan",
    ["DOKUMEN-AYU-91", "DOCX-LOKAL-62", "PDF-LOKAL-73"].every((text) => docRequest.includes(text)) &&
    docs.message.attachmentIds.every((id) => state.chat.files.find((file) => file.id === id).hasExtractedText));
  const scanned = await sendChat(`direct:${a.id}`, "CHAT-PDF-PINDAI", {
    files: [upload("pindai.pdf", "%PDF-1.4\n%%EOF\n")],
  });
  await waitReply(`direct:${a.id}`, "CHAT-PDF-PINDAI", a.id);
  state = await chatState();
  check("PDF tanpa teks tidak dikarang isinya",
    state.chat.files.find((file) => file.id === scanned.message.attachmentIds[0]).extractionNote.includes("tidak dikarang"));
  const seenBeforePrivacy = seen.length;
  await sendChat(`direct:${c.id}`, "CHAT-PRIVASI halo");
  await waitReply(`direct:${c.id}`, "CHAT-PRIVASI", c.id);
  check("karyawan lain tidak menerima isi berkas yang bukan untuknya",
    !seen.slice(seenBeforePrivacy).some((item) => JSON.stringify(item.body).includes("DOKUMEN-AYU-91")));
  check("jenis berkas chat dibatasi",
    (await apiFailure("POST", "/api/chat/messages", {
      conversationId: `direct:${a.id}`, text: "x", mode: "pesan", files: [upload("jahat.exe", "MZ")],
    })).includes("belum didukung"));
  check("jumlah berkas chat dibatasi",
    (await apiFailure("POST", "/api/chat/messages", {
      conversationId: `direct:${a.id}`, text: "x", mode: "pesan",
      files: [1, 2, 3, 4].map((n) => upload(`${n}.txt`, "x")),
    })).includes("Maksimal 3"));
  check("ukuran satu berkas chat dibatasi",
    (await apiFailure("POST", "/api/chat/messages", {
      conversationId: `direct:${a.id}`, text: "x", mode: "pesan",
      files: [upload("besar.txt", Buffer.alloc(8_000_001, 97))],
    })).includes("8 MB"));
  check("total berkas satu pesan dibatasi",
    (await apiFailure("POST", "/api/chat/messages", {
      conversationId: `direct:${a.id}`, text: "x", mode: "pesan",
      files: [upload("a.txt", Buffer.alloc(6_100_000, 97)), upload("b.txt", Buffer.alloc(6_100_000, 98))],
    })).includes("12 MB"));

  const voiceWithoutCommand = await sendChat(`direct:${c.id}`, "", {
    files: [upload("voice-note.wav", wav)],
  });
  check("voice tanpa perintah lokal tersimpan jujur tanpa membangunkan karyawan",
    voiceWithoutCommand.queued.length === 0 && voiceWithoutCommand.notice.includes("belum diatur"));
  await api("PUT", "/api/chat/settings", {
    browser: { messages: true, tasks: false, approvals: true },
    transcriptionCommand,
  });
  state = await chatState();
  check("notifikasi browser tersimpan per jenis",
    state.chat.settings.browser.messages === true && state.chat.settings.browser.tasks === false &&
    state.chat.settings.browser.approvals === true);
  const voice = await sendChat(`direct:${c.id}`, "", { files: [upload("voice-note.wav", wav)] });
  await waitReply(`direct:${c.id}`, "CHAT-VOICE", c.id);
  state = await chatState();
  check("voice note ditranskrip perintah lokal dan masuk ke karyawan",
    state.chat.files.find((file) => file.id === voice.message.attachmentIds[0]).transcript.includes("transkrip lokal 55"));
  await sendChat(`direct:${c.id}`, "CHAT-SUARA balas voice", { voiceReply: true });
  const voiceReply = await waitReply(`direct:${c.id}`, "CHAT-SUARA", c.id);
  check("balasan voice hanya ditandai untuk model yang mampu", voiceReply.voice === true);

  await sendChat(`direct:${a.id}`, "CHAT-BERKAS buatkan berkas");
  const fileReply = await waitReply(`direct:${a.id}`, "CHAT-BERKAS", a.id);
  state = await chatState();
  const replyFile = state.chat.files.find((file) => file.id === fileReply.attachmentIds[0]);
  const replyDownload = await fetch(`${base}/api/chat/files/${replyFile.id}?download=1`);
  check("karyawan bisa membalas berkas yang bisa diunduh",
    replyFile.name === "balasan-chat.md" && replyDownload.ok &&
    (await replyDownload.text()).includes("berkas balasan chat 44") &&
    replyDownload.headers.get("content-disposition").includes("attachment"));

  const chatTask = await sendChat(`direct:${a.id}`, "TES-CHAT-TUGAS buat hasil", {
    mode: "tugas", taskEmployeeId: a.id, replyToId: directReply.id,
  });
  const chatTaskDone = await waitTask(chatTask.task.id);
  const taskMessage = await waitChat("hasil tugas chat", (current) =>
    current.chat.messages.find((message) => message.taskId === chatTask.task.id && message.kind === "hasil-tugas"));
  state = await chatState();
  const taskFile = state.chat.files.find((file) => taskMessage.attachmentIds.includes(file.id) && file.name === "chat-hasil.md");
  check("tugas dari chat melaporkan hasil dan berkas berubah ke chat yang sama",
    chatTaskDone.status === "selesai" && taskMessage.conversationId === `direct:${a.id}` && Boolean(taskFile) &&
    (await (await fetch(`${base}/api/chat/files/${taskFile.id}?download=1`)).text()).includes("hasil kerja dari chat 88"));
  check("tugas selesai membuat notifikasi tugas",
    state.chat.notifications.some((item) => item.type === "tugas-selesai" && item.taskId === chatTask.task.id));
  check("pesan tugas bertanda jadi tugas, dibaca pelaksananya, kutipannya masuk brief",
    chatTask.message.kind === "tugas" && chatTask.message.taskId === chatTask.task.id &&
    chatTask.message.replyToId === directReply.id &&
    state.chat.messages.find((message) => message.id === chatTask.message.id)
      .readByIds.includes(a.id) &&
    chatTaskDone.brief.includes("Konteks kutipan dari chat:") &&
    chatTaskDone.brief.includes("CHAT-LANGSUNG"),
    JSON.stringify(chatTaskDone.brief));

  const dangerousChat = await sendChat(`direct:${a.id}`, "TES-CHAT-BERBAHAYA hapus hasil", {
    mode: "tugas", taskEmployeeId: a.id,
  });
  card = await waitCard();
  check("kartu izin berbahaya dari chat menunggu pemilik",
    card.level === "kritis" && card.employeeName === "Ayu", JSON.stringify(card));
  await api("POST", `/api/approvals/${card.id}`, { approved: false });
  await waitTask(dangerousChat.task.id);
  check("izin berbahaya yang ditolak tidak menghapus berkas",
    (await readFile(path.join(dataDir, "workspace", a.id, "hasil.md"), "utf8")).includes("isi dari karyawan"));

  const failedChat = await sendChat(`direct:${d.id}`, "TES-GAGAL-CHAT kerjakan", {
    mode: "tugas", taskEmployeeId: d.id,
  });
  const failedTask = await waitTask(failedChat.task.id);
  state = await chatState();
  check("kegagalan tugas chat dilaporkan jujur dan dinotifikasi",
    failedTask.status === "gagal" &&
    state.chat.messages.some((message) => message.taskId === failedChat.task.id && message.text.includes("belum berhasil")) &&
    state.chat.notifications.some((item) => item.type === "tugas-gagal" && item.taskId === failedChat.task.id));

  await saveChatEmployee(d.id, {
    harnessId: "openbot", capabilityOverride: { image: true, file: null, voice: null },
  });
  state = await chatState();
  check("OpenBot teks tidak dipaksa menerima gambar oleh koreksi manual",
    state.chat.capabilities[d.id].image === false &&
    state.chat.capabilities[d.id].note.includes("hanya menerima teks"));
  check("kunci provider tetap tidak bocor sesudah chat", !JSON.stringify(state).includes(SECRET));

  // Katalog MCP v0.3.13 ujung ke ujung: perintah dan endpoint dari
  // preset, tes alat sungguhan ke mock lokal, karyawan pilihan,
  // kegagalan jujur, dan rahasia yang tinggal di server lokal.
  const context7 = await api("POST", "/api/mcp/catalog/context7/connect", {
    values: { apiKey: CATALOG_SECRET }, employeeIds: [b.id],
  });
  check("preset stdio Context7 tersambung lewat npx dan alatnya ke karyawan pilihan",
    context7.server.presetId === "context7" &&
    context7.server.command === "npx" &&
    context7.server.argsCount === 2 &&
    context7.server.envKeys.join(",") === "CONTEXT7_API_KEY" &&
    context7.server.tools.map((tool) => tool.name).join(",") === "query-docs" &&
    !context7.server.lastError &&
    context7.assignedEmployeeIds.join(",") === b.id &&
    !JSON.stringify(context7).includes(CATALOG_SECRET),
    JSON.stringify(context7));
  const context7Again = await api("POST", "/api/mcp/catalog/context7/connect", {
    values: { apiKey: CATALOG_SECRET }, employeeIds: [],
  });
  const figma = await api("POST", "/api/mcp/catalog/figma/connect", {
    values: {}, employeeIds: [b.id],
  });
  check("preset HTTP Figma tersambung ke desktop lokal resminya",
    context7Again.server.id === context7.server.id &&
    figma.server.presetId === "figma" &&
    figma.server.url === "http://127.0.0.1:3845/mcp" &&
    figma.server.tools.map((tool) => tool.name).join(",") === "get_design_context" &&
    !figma.server.lastError &&
    figma.assignedEmployeeIds.join(",") === b.id &&
    figmaMockCalls >= 2,
    JSON.stringify(figma));
  const brave = await api("POST", "/api/mcp/catalog/brave-search/connect", {
    values: { apiKey: CATALOG_SECRET }, employeeIds: [b.id],
  });
  check("tes preset yang gagal tersimpan Gagal, tanpa alat dan tanpa pemasangan",
    brave.server.presetId === "brave-search" &&
    brave.server.lastError.includes("mock Brave sengaja gagal") &&
    brave.server.tools.length === 0 &&
    brave.assignedEmployeeIds.length === 0 &&
    !JSON.stringify(brave).includes(CATALOG_SECRET),
    JSON.stringify(brave));
  const slackFailure = await apiFailure("POST", "/api/mcp/catalog/slack/connect", {
    values: {}, employeeIds: [b.id],
  });
  const githubFailure = await apiFailure("POST", "/api/mcp/catalog/github/connect", {
    values: {}, employeeIds: [b.id],
  });
  state = await api("GET", "/api/office");
  check("Slack OAuth dan token wajib kosong tidak membuat server pura-pura",
    slackFailure.includes("perlu login OAuth") &&
    githubFailure.includes("Personal access token GitHub belum diisi") &&
    state.mcpServers.length === 5 &&
    !state.mcpServers.some((server) => ["slack", "github"].includes(server.presetId)) &&
    state.mcpServers.filter((server) => server.presetId === "context7").length === 1);
  check("alat katalog hanya ke karyawan tercentang dan kuncinya tidak bocor ke browser",
    state.employees.find((employee) => employee.id === b.id).mcpTools.includes("mcp:context7:query-docs") &&
    state.employees.find((employee) => employee.id === b.id).mcpTools.includes("mcp:figma:get_design_context") &&
    !state.employees.find((employee) => employee.id === a.id).mcpTools.includes("mcp:context7:query-docs") &&
    !JSON.stringify(state).includes(CATALOG_SECRET) &&
    !JSON.stringify(state).includes(MCP_SECRET));

  // Rekam tur sudah tidak ada; navigasi v0.3.2 dan penjaga visual ada.
  const bundle = await readFile(path.join(ROOT, "public", "app.js"), "utf8");
  const appSource = await readFile(path.join(ROOT, "src", "App.tsx"), "utf8");
  const officeSource = await readFile(path.join(ROOT, "src", "office.ts"), "utf8");
  const roomSource = await readFile(path.join(ROOT, "src", "room3d.ts"), "utf8");
  check("rekam tur tidak ada di bundle", !bundle.includes("Rekam tur") && !bundle.includes("Mulai rekam"));
  check("src/tour.ts sudah dihapus", !(await stat(path.join(ROOT, "src", "tour.ts")).catch(() => null)));
  check("panel skill MCP dan pohon tugas ada di bundle",
    bundle.includes("Server MCP") && bundle.includes("Buat skill sendiri") &&
    bundle.includes("Jalankan semua tindak lanjut") && bundle.includes("sub-tugas tingkat"));
  check("satu navigasi enam menu dan tab Kerja serta Alat ada di bundle",
    ["Navigasi utama", "Kantor", "Chat", "Tim", "Kerja", "Alat", "Pengaturan",
      "Tugas", "Rapat", "Papan", "Delegasi", "Harness", "MCP Katalog", "MCP Saya",
      "Profil dan kantor", "Lainnya", "v0.3.15", "Pasang skill ke karyawan",
      "Pilih alat MCP per karyawan", "Skill & alat"].every((text) => bundle.includes(text)) &&
    !bundle.includes("Skill & MCP"));
  check("enam menu didefinisikan sekali, sidebar rel dan bilah bawah memakainya",
    appSource.split('aria-label="Navigasi utama"').length - 1 === 2 &&
    MAIN_NAV_IDS.every((id) => appSource.includes(`  ${id}: { label:`)) &&
    ["tugas", "rapat", "papan", "harness", "kemampuan", "delegasi"]
      .every((id) => !appSource.includes(`  ${id}: { label:`)) &&
    appSource.includes('{ label: null, items: ["kantor", "chat", "tim", "kerja", "alat"] }') &&
    appSource.includes("NAV_SECTIONS.map") &&
    appSource.includes("MOBILE_PRIMARY_ITEMS.map(bottomItem)") &&
    appSource.includes("MOBILE_MENU_ITEMS.map") &&
    appSource.includes('label="Tab Kerja"') &&
    appSource.includes('label="Tab Alat"') &&
    appSource.includes('{ id: "mcp-katalog", label: `MCP Katalog · ${MCP_CATALOG.length}` }') &&
    appSource.includes('{ id: "mcp-saya", label: `MCP Saya · ${mcpServers.length}` }'));
  check("sidebar datar berlabel di layar lebar, navigasi Figma di HP",
    appSource.includes("ui-sidebar-shell hidden shrink-0 md:block") &&
    appSource.includes('"ui-sidebar-rail"') &&
    appSource.includes('"ui-sidebar-chat"') &&
    appSource.includes("ui-sidebar flex h-full flex-col overflow-hidden") &&
    appSource.includes("ui-mobile-nav flex shrink-0") &&
    appSource.includes('const MOBILE_PRIMARY_ITEMS: NavId[] = ["kantor", "chat", "tim", "kerja"]') &&
    appSource.includes('const MOBILE_MENU_ITEMS: NavId[] = ["alat", "pengaturan"]') &&
    appSource.includes('aria-label="Lainnya"') &&
    appSource.includes("pb-safe-offset-2 md:hidden"));
  check("tidak ada tombol fitur melayang tersebar di panggung kantor",
    !appSource.includes("Fitur harness dan visual") &&
    !appSource.includes("Buka Skill karyawan") &&
    !appSource.includes("Buka pengaturan kualitas visual") &&
    !appSource.includes("top-1/2 z-20 flex -translate-y-1/2") &&
    !appSource.includes('pointer-events-none absolute inset-x-0 top-0 z-20'));
  check("bilah atas satu baris tipis: nama kantor, harness, visual, jam",
    appSource.includes('className="ui-top-bar flex items-center gap-2 px-4 lg:px-6"') &&
    !appSource.includes("min-h-[76px]") &&
    appSource.includes("{profile.officeName}") &&
    appSource.includes("Harness belum diatur") &&
    appSource.includes("Visual {VISUAL_LABEL[visualQuality]}") &&
    appSource.includes("Jam kantor ${clock}"));
  check("menu melayang satu kartu konsisten, halaman penuh satu permukaan",
    appSource.includes('className="absolute inset-0 z-40" role="dialog"') &&
    appSource.includes('className="absolute inset-0 z-40" role="region"') &&
    appSource.includes("panel-in") && appSource.includes("page-in") &&
    appSource.includes("ui-panel absolute inset-x-2 bottom-2 top-[68px] flex flex-col overflow-hidden") &&
    appSource.includes("sm:w-[min(540px,calc(100%-24px))]") &&
    appSource.includes("ui-page absolute inset-0 flex flex-col overflow-hidden") &&
    appSource.includes('section="skill"') && appSource.includes('section="mcp"') &&
    appSource.split("<Sheet ").length - 1 >= 8);
  check("kartu izin di atas semua panel dan sheet",
    appSource.includes("z-[80]") &&
    appSource.indexOf("<ApprovalCards approvals=") >
      appSource.indexOf('panel === "pengaturan"') &&
    appSource.includes("Tugas berbahaya — selalu minta izin"));
  check("panel Sheet satu tombol Tutup, Chat keluar lewat Kantor, area luar bisa diketuk",
    appSource.split("onClose={closePanel}").length - 1 === 9 &&
    appSource.includes('onClose: () => setPanel(null)') &&
    appSource.includes('const closePanel = () => setPanel(null);') &&
    !appSource.includes('onClose={() => setPanel("tim")}') &&
    appSource.includes('aria-label="Tutup panel" onClick={onClose}') &&
    appSource.includes("ui-button-black flex min-h-11 shrink-0 items-center gap-1.5 rounded-full") &&
    ["Tutup panel", "Lihat kantor bersih", "Tampilkan UI lagi", "Bersih"]
      .every((text) => bundle.includes(text)));
  check("panel melayang HP menyisakan jalur kantor dan tombol jempol di bawah",
    appSource.includes("ui-panel absolute inset-x-2 bottom-2 top-[68px]") &&
    appSource.includes("sm:w-[min(540px,calc(100%-24px))]") &&
    appSource.includes("min-h-[54px] w-full") &&
    appSource.includes("pb-safe-offset-3 sm:hidden"));
  check("mode bersih menyembunyikan sidebar dan bilah bawah saja, bukan bilah atas",
    appSource.split('uiHidden ? "hidden"').length - 1 === 1 &&
    appSource.includes('uiHidden || panel === "chat" ? "hidden"') &&
    appSource.includes("const stageFree = !uiHidden && !dialogue && !session && !focusedZone && !panel && !interiorRoom;") &&
    appSource.includes("stageFree && !menuOpen") &&
    appSource.includes("enterCleanView") &&
    appSource.includes('aria-label="Lihat kantor bersih"') &&
    !appSource.includes("chrome-top-out"));
  check("mode bersih: bilah atas tetap, tombol tampilkan UI di dalamnya, kartu izin di atas",
    appSource.indexOf('aria-label="Tampilkan UI lagi"') >
      appSource.indexOf("ui-top-bar flex items-center") &&
    appSource.indexOf('aria-label="Tampilkan UI lagi"') <
      appSource.indexOf("{/* The office itself") &&
    appSource.indexOf("<ApprovalCards approvals=") > appSource.indexOf("Tampilkan UI lagi") &&
    !appSource.includes("{!uiHidden && <ApprovalCards") &&
    appSource.includes("z-[80]"));
  check("kolom chat bawah sudah tidak ada, emote satu tombol kecil, obrolan tetap",
    !appSource.includes("Bilang sesuatu") && !bundle.includes("Bilang sesuatu") &&
    appSource.includes("api.sendChatMessage") && !appSource.includes("composerPresence") &&
    appSource.includes('aria-label="Emote"') &&
    appSource.includes("absolute bottom-3 right-3 z-20") &&
    appSource.includes("Tanya ${shownDialogue.npc.name}") &&
    appSource.split("EMOTES.map").length - 1 === 1);
  check("delegasi punya panduan, contoh tugas, dan pohon tugas",
    ["Delegasi antar karyawan", "Pakai contoh tugas delegasi", "Pohon tugas delegasi",
      "Buka Delegasi"].every((text) => bundle.includes(text)));
  check("pengaturan visual tiga mode tersimpan lokal",
    ["Kualitas visual", "Otomatis", "Ringan", "Tajam", "Kalau seluruh layar berkedip",
      "mexoffice.visualQuality.v1"].every((text) => bundle.includes(text)) &&
    appSource.includes("localStorage.setItem(VISUAL_QUALITY_STORAGE_KEY, next)"));
  const harnessPanel = appSource.slice(
    appSource.indexOf('panel === "harness"'),
    appSource.indexOf('panel === "kemampuan"'),
  );
  check("Alat: Harness, Skill, MCP Katalog, dan MCP Saya tab yang jelas",
    harnessPanel.includes("Harness kantor") && harnessPanel.includes('{alatTabs("harness")}') &&
    !harnessPanel.includes("AbilitiesPanel") &&
    appSource.includes('section="skill"') && appSource.includes('section="mcp"') &&
    appSource.includes("<McpCatalogPanel") &&
    appSource.includes('title="Alat"'));
  check("katalog di bundle: cari, kategori, status, karyawan, manual, OAuth jujur",
    ["Tinggal sambungkan", "Cari katalog", "Saring katalog per kategori",
      "Belum tersambung", "Perlu OAuth", "Sambungkan dan tes",
      "Karyawan yang boleh memakai", "Lihat di MCP Saya", "Tambah manual",
      "https://api.githubcopilot.com/mcp/", "https://gmailmcp.googleapis.com/mcp/v1",
      "https://mcp.slack.com/mcp", "@playwright/mcp@latest",
      "belum bisa menyelesaikan login OAuth itu"].every((text) => bundle.includes(text)) &&
    appSource.includes("filterMcpCatalog(query, category)") &&
    appSource.includes('type={field.kind === "secret" ? "password" : "text"}') &&
    appSource.includes("!preset.oauthOnly") &&
    appSource.includes("api.connectMcpPreset(preset.id, values, employeeIds)"));
  check("kantor dan interior masing-masing hanya punya satu loop rAF",
    officeSource.split("requestAnimationFrame").length - 1 === 1 &&
    roomSource.split("requestAnimationFrame").length - 1 === 1);
  check("render jeda saat tab sembunyi atau halaman penuh terbuka, bukan panel melayang",
    officeSource.includes('document.addEventListener("visibilitychange"') &&
    officeSource.includes("setRenderPaused(paused: boolean)") &&
    roomSource.includes('document.addEventListener("visibilitychange"') &&
    appSource.includes("setRenderPaused(officePausedForUi(panel, Boolean(menuPresence.value)))"));
  check("kantor diam memakai idle cadence dan lapisan statis yang di-bake",
    officeSource.includes("profile.idleFps") && officeSource.includes("bakePending") &&
    officeSource.includes("renderDirty") && officeSource.includes("scheduleResize()"));
  check("interior 360 hanya dibuat saat masuk dan GPU-nya dibuang saat keluar",
    appSource.includes("{shownInterior && (") && appSource.includes("engine?.destroy()") &&
    roomSource.includes("deleteTexture") && roomSource.includes("deleteBuffer") &&
    roomSource.includes("deleteProgram") && roomSource.includes("WEBGL_lose_context"));
  check("tidak ada blur atau shadowBlur berat tiap frame",
    ![appSource, officeSource, roomSource].some((source) =>
      source.includes("shadowBlur") || source.includes("backdrop-filter") || source.includes("blur-")));

  // UI hidup v0.3.4: satu bahasa gerak, dibaca dari CSS dan source sungguhan.
  const themeSource = await readFile(path.join(ROOT, "src", "theme.css"), "utf8");
  const keyframes = [...themeSource.matchAll(/@keyframes ([a-z-]+) \{([\s\S]*?)\n\}/g)];
  const keyframeProperties = keyframes.flatMap(([, , body]) =>
    [...body.matchAll(/([a-z-]+)\s*:/g)].map((match) => match[1]));
  check("setiap keyframes UI hanya menggerakkan transform dan opacity",
    keyframes.length >= 20 &&
    keyframeProperties.length > 0 &&
    keyframeProperties.every((property) => ["transform", "opacity"].includes(property)),
    [...new Set(keyframeProperties)].join(","));
  const transitionValues = [...themeSource.matchAll(/transition:\s*([^;]+);/g)]
    .map((match) => match[1].trim());
  check("setiap transisi CSS hanya transform, opacity, atau tidak ada",
    transitionValues.length >= 4 &&
    transitionValues.every((value) =>
      value.startsWith("none") ||
      value.split(",").every((part) =>
        ["transform", "translate", "scale", "opacity"].includes(part.trim().split(/\s+/)[0]))) &&
    !/\btransition(-all|-colors|-shadow)?\b/.test(appSource) &&
    !appSource.includes("animate-pulse"));
  check("durasi CSS dan modul gerak tidak bisa berselisih",
    Object.entries(MOTION_DURATIONS).every(([kind, ms]) =>
      themeSource.includes(`--motion-${kind}: ${ms}ms;`)));
  check("panel meluncur masuk dan keluar lewat satu jalan perubahan panel",
    appSource.includes("panel-out pointer-events-none") &&
    appSource.includes("scrim-out") && appSource.includes("panel-content-in") &&
    appSource.includes("const setPanel = useCallback") &&
    appSource.includes("setPanelLeaving(true)") &&
    appSource.split("setPanelState(").length - 1 <= 3 &&
    themeSource.includes("@keyframes panel-in") && themeSource.includes("@keyframes panel-out"));
  check("permukaan panggung pergi seperti datangnya, bukan berkedip hilang",
    ["dialoguePresence", "sessionPresence", "roomPresence", "toastPresence",
      "menuPresence", "emotePresence", "interiorPresence", "emotesPresence"]
      .every((name) => appSource.includes(`const ${name} = usePresence`)) &&
    appSource.includes("sheet-down") && appSource.includes("toast-out") &&
    appSource.includes("interior-out") && appSource.includes("motionDuration(\"exit\", reduced)"));
  check("mode bersih memudar dulu, ukuran canvas berubah sekali sesudahnya",
    appSource.includes("chrome-left-out") && !appSource.includes("chrome-top-out") &&
    !themeSource.includes("chrome-top-out") &&
    appSource.includes("chrome-bottom-out") && appSource.includes("stage-ui-leaving") &&
    appSource.includes("chrome-left-in") &&
    themeSource.includes(".stage-ui-leaving > *:not(canvas):not(.approval-layer)") &&
    appSource.includes('className="approval-layer absolute'));
  check("kartu tugas, izin, notifikasi, dan indikator hidup satu bahasa",
    appSource.includes("approval-in") && appSource.includes("motion-stagger") &&
    appSource.includes("function TypingDots") && appSource.includes("function WorkingBar") &&
    appSource.includes("status-pulse") && appSource.includes("motion-pill") &&
    appSource.includes("motion-indicator") && appSource.includes("key={task.status}") &&
    appSource.includes("scaleX(${total ? (session.turn + 1) / total : 0})"));
  check("pengaturan mengurangi animasi ada, tersimpan lokal, sistem menang",
    ["Animasi UI", "Dikurangi", "mexoffice.motion.v1",
      "permintaan sistem itu selalu menang"].every((text) => bundle.includes(text)) &&
    appSource.includes("localStorage.setItem(MOTION_STORAGE_KEY, next)") &&
    appSource.includes('window.matchMedia("(prefers-reduced-motion: reduce)")') &&
    appSource.includes("document.documentElement.dataset.motion") &&
    themeSource.includes(':root[data-motion="dikurangi"]') &&
    themeSource.includes("@media (prefers-reduced-motion: reduce)") &&
    themeSource.split("animation: none !important;").length - 1 === 2);
  check("animasi UI tidak menambah loop dan tidak menggambar ulang canvas",
    officeSource.split("requestAnimationFrame").length - 1 === 1 &&
    roomSource.split("requestAnimationFrame").length - 1 === 1 &&
    !appSource.includes("requestAnimationFrame") &&
    officeSource.includes("this.bubbleMoving(person)") &&
    officeSource.includes("setReducedMotion(reduced: boolean)") &&
    appSource.includes("setRenderPaused(officePausedForUi(panel, Boolean(menuPresence.value)))") &&
    !themeSource.includes("backdrop-filter") && !themeSource.includes("filter:"));
  check("HP: panel melayang dan halaman penuh meluncur, target sentuh tetap besar",
    appSource.includes("ui-panel absolute inset-x-2 bottom-2 top-[68px]") &&
    appSource.includes("ui-page absolute inset-0") && appSource.includes("min-h-[58px]") &&
    appSource.includes("min-h-[54px] w-full") && appSource.includes("chrome-bottom-in") &&
    themeSource.includes("min-height: 2rem;"));
  check("dashboard tetap terang saat kantor malam, jam kantor tetap jalan",
    themeSource.includes(':root[data-office="malam"]') &&
    themeSource.includes("--bg: #d6cfc3;") &&
    themeSource.includes("color-scheme: light;") &&
    appSource.includes('document.documentElement.dataset.office = hour >= 19 || hour < 5 ? "malam" : "terang"') &&
    !themeSource.includes("@media (prefers-color-scheme: dark)"));

  // Desain Figma v0.3.11: strukturnya dipertahankan, kontrasnya
  // dilembutkan ke arang, kertas hangat, dan aksen kantor redup.
  // Kantor Canvas/WebGL sendiri tetap berwarna seperti sebelumnya.
  const stylesBundle = await readFile(path.join(ROOT, "public", "styles.css"), "utf8");
  const luminance = (hex) => {
    const channels = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255)
      .map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };
  const contrast = (a, b) => {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (light + 0.05) / (dark + 0.05);
  };
  check("token warna lembut Figma ada di source dan bundle CSS",
    ["--bg: #e4ded3;", "--surface: #fbf8f2;", "--ink: #343b40;",
      "--office-blue: #486678;", "--office-teal: #356d66;", "--office-wood: #815736;",
      ".ui-sidebar-shell", ".ui-sidebar", ".ui-top-bar", ".ui-panel", ".ui-card-outline",
      ".ui-card-black", ".ui-stat-number", ".ui-pill-outline"]
      .every((text) => themeSource.includes(text)) &&
    ["--bg:#e4ded3", "--surface:#fbf8f2", "--ink:#343b40", "--office-teal:#356d66",
      ".ui-sidebar-shell", ".ui-top-bar", ".ui-card-outline", ".ui-card-black", ".ui-stat-number"]
      .every((text) => stylesBundle.includes(text)));
  check("tidak ada hitam pekat atau putih keras dominan, teks utama lolos AA",
    !/#(?:000000|111111|ffffff)\b/i.test(themeSource) &&
    !/#(?:000000|111111|ffffff)\b/i.test(appSource) &&
    !/--ink:#111(?:;|})|--surface:#fff(?:;|})/i.test(stylesBundle) &&
    themeSource.includes("--color-white: #fbf8f2;") &&
    themeSource.includes("--color-black: #343b40;") &&
    contrast("#343b40", "#fbf8f2") >= 4.5 &&
    contrast("#5d666b", "#f6f1e8") >= 4.5 &&
    contrast("#c7cdd0", "#343b40") >= 4.5 &&
    contrast("#356d66", "#e0e9e4") >= 4.5 &&
    contrast("#486678", "#dfe7eb") >= 4.5 &&
    contrast("#815736", "#eee2d3") >= 4.5);
  check("sidebar Figma: mexoffice, nama ruang, menu, aktivitas asli, profil pemilik",
    appSource.includes(">mexoffice</span>") &&
    appSource.includes("{profile.officeName} · v0.3.15") &&
    appSource.includes('{ label: null, items: ["kantor", "chat", "tim", "kerja", "alat"] }') &&
    appSource.includes("motion-pill absolute inset-0 rounded-full bg-[var(--ink)]") &&
    appSource.includes('aria-label="Aktivitas terakhir"') &&
    appSource.includes("...tasks.map") && appSource.includes("...meetings.map") &&
    appSource.includes("...chat.messages.map") &&
    appSource.includes('aria-label="Status kantor dan profil pemilik"') &&
    appSource.includes("Pemilik kantor") &&
    appSource.includes('setSettingsTab("profil")') &&
    appSource.includes("lagi mengetik"));
  check("kantor tanpa bingkai panggung, mengisi ruang sampai tepi layar",
    !appSource.includes("ui-stage") && !themeSource.includes(".ui-stage") &&
    appSource.includes('className="design-shell flex h-dvh w-full overflow-hidden"') &&
    appSource.includes("relative min-h-0 flex-1 overflow-hidden bg-[var(--ink-soft)]") &&
    appSource.includes('{shownSidebar !== "sembunyi" && (') &&
    officeSource.length > 100000);
  check("kartu statistik, avatar bertumpuk, dan ringkasan harness nyata",
    appSource.includes("function AvatarStack") &&
    appSource.includes('aria-label="Ringkasan tim"') &&
    appSource.includes("ui-card-outline p-5") &&
    appSource.includes("Statistik tugas") &&
    appSource.includes("Statistik delegasi") &&
    appSource.includes("activeTaskCount") &&
    appSource.includes('aria-label="Ringkasan harness"') &&
    appSource.includes("BRAIN_OPTIONS.length") &&
    ["Statistik tugas", "Ringkasan harness", "harness terhubung"].every((text) => bundle.includes(text)));
  check("HP: menu aktif pil arang, sheet dan panel sudut sedang",
    appSource.includes("motion-indicator absolute inset-0 rounded-full bg-[var(--ink)]") &&
    appSource.includes("rounded-[16px] border border-[var(--border)] bg-white p-4") &&
    themeSource.includes("border-radius: var(--radius-panel);") &&
    appSource.includes("pb-safe-offset-2 md:hidden"));
  check("izin berbahaya tegas: kartu arang, bingkai dan pil kertas hangat",
    appSource.includes('critical ? "border-4 border-white" : "border border-white/20"') &&
    appSource.includes('critical ? "bg-white text-[var(--ink)]" : "bg-white/12 text-white"') &&
    appSource.includes("Ya, izinkan aksi berbahaya ini") &&
    appSource.includes("z-[80]"));

  // Tiga koreksi screenshot v0.3.6: tanpa kolom chat bawah, sidebar
  // bisa ditutup seperti aplikasi AI lain, bilah atas tipis dan selalu
  // ada. Fungsi bentuk sidebar-nya sendiri sudah diuji di atas dari
  // modul yang persis dipakai bundle.
  check("sidebar bisa dilipat, disembunyikan, dimunculkan lagi, tersimpan lokal",
    ["Lipat sidebar jadi rel ikon", "Buka sidebar penuh", "Sembunyikan sidebar",
      "Tampilkan sidebar", "mexoffice.sidebar.v1"]
      .every((text) => bundle.includes(text)) &&
    appSource.includes("localStorage.setItem(SIDEBAR_STORAGE_KEY, next)") &&
    appSource.includes("normalizeSidebarMode(localStorage.getItem(SIDEBAR_STORAGE_KEY))") &&
    appSource.includes('changeSidebar("lipat")') &&
    appSource.includes('changeSidebar("sembunyikan")') &&
    appSource.includes('changeSidebar("tampilkan")') &&
    appSource.includes('{shownSidebar !== "sembunyi" && ('));
  check("rel ikon menu yang sama, nama di hover, status dan Bersih tetap",
    appSource.includes('section.items.map(sidebarMode === "rel" ? railItem : sidebarItem)') &&
    appSource.includes("const railItem = (id: NavId)") &&
    appSource.includes("title={item.label}") &&
    appSource.includes('navBadgePill(id, "absolute -right-1 -top-1")') &&
    appSource.split('aria-label="Navigasi utama"').length - 1 === 2);
  check("bilah atas datar satu baris, kantor dapat ruang sisanya",
    appSource.includes('className="ui-top-bar flex items-center gap-2 px-4 lg:px-6"') &&
    themeSource.includes("height: var(--top-bar-height);") &&
    appSource.includes("text-[17px] font-extrabold") &&
    !appSource.includes("sm:text-[28px]") &&
    appSource.includes("flex h-9 shrink-0 items-center gap-2 rounded-full bg-[var(--ink)] px-3.5") &&
    appSource.includes("orang di kantor"));
  check("bilah atas kantor tetap di mode bersih, tombol sidebar ada di dalamnya",
    appSource.split('uiHidden ? "hidden"').length - 1 === 1 &&
    appSource.includes('uiHidden || panel === "chat" ? "hidden"') &&
    appSource.indexOf('aria-label="Tampilkan sidebar"') >
      appSource.indexOf("ui-top-bar flex items-center") &&
    appSource.indexOf('aria-label="Tampilkan sidebar"') <
      appSource.indexOf("{/* The office itself") &&
    !themeSource.includes("chrome-top-out"));
  check("HP: bilah bawah tetap, lipatan sidebar hanya urusan layar lebar",
    appSource.includes("ui-sidebar-shell hidden shrink-0 md:block") &&
    appSource.includes("hidden h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--chip)]") &&
    appSource.includes("md:grid") &&
    appSource.includes("pb-safe-offset-2 md:hidden") &&
    appSource.includes("MOBILE_PRIMARY_ITEMS.map(bottomItem)"));

  // Shell Figma v0.3.11 dan pembagian menu v0.3.7, dari source dan
  // bundle sungguhan. Fungsi pembagian menu dan jeda canvas-nya sudah
  // diuji di atas dari modul yang persis dipakai bundle. Lebar dan
  // tinggi di bawah dibaca sebagai angka, bukan hanya nama class.
  const cssNumber = (name) =>
    Number(themeSource.match(new RegExp(`${name}: (\\d+)px;`))?.[1]);
  const cssNumbers = (name) =>
    [...themeSource.matchAll(new RegExp(`${name}: (\\d+)px;`, "g"))]
      .map((match) => Number(match[1]));
  const topBarHeight = cssNumber("--top-bar-height");
  const railWidth = cssNumber("--sidebar-rail-width");
  const menuWidths = cssNumbers("--sidebar-menu-width");
  const chatWidths = cssNumbers("--sidebar-chat-width");
  const sidebarRule = themeSource.match(/\.ui-sidebar-shell \{([^}]+)\}/)?.[1] ?? "";
  const topBarRule = themeSource.match(/\.ui-top-bar \{([^}]+)\}/)?.[1] ?? "";
  check("hanya sidebar datar dan bilah atas, tanpa bingkai kantor",
    !appSource.includes("ui-stage") && !themeSource.includes(".ui-stage") &&
    !stylesBundle.includes(".ui-stage") &&
    appSource.includes('className="design-shell flex h-dvh w-full overflow-hidden"') &&
    appSource.includes("ui-sidebar-shell hidden shrink-0 md:block") &&
    appSource.includes("ui-top-bar flex items-center") &&
    appSource.includes("relative min-h-0 flex-1 overflow-hidden bg-[var(--ink-soft)]"));
  check("kapsul dominan pensiun dari source dan bundle",
    !/ui-capsule|ui-top-capsule|ui-mobile-capsule|--capsule-/.test(appSource) &&
    !/ui-capsule|ui-top-capsule|ui-mobile-capsule|--capsule-/.test(themeSource) &&
    !/ui-capsule|ui-top-capsule|ui-mobile-capsule|--capsule-/.test(stylesBundle) &&
    !sidebarRule.includes("border-radius") && !sidebarRule.includes("margin") &&
    !topBarRule.includes("border-radius") && !topBarRule.includes("box-shadow"));
  check("sidebar datar nempel tepi: satu kolom, garis hangat, tanpa lapisan kapsul",
    sidebarRule.includes("width: var(--sidebar-width);") &&
    sidebarRule.includes("background: var(--surface);") &&
    sidebarRule.includes("border-right: 1px solid var(--border);") &&
    stylesBundle.includes(".ui-sidebar-shell{--sidebar-width:var(--sidebar-menu-width);width:var(--sidebar-width);background:var(--surface);border-right:1px solid var(--border)}") &&
    stylesBundle.includes(".ui-sidebar-rail{--sidebar-width:var(--sidebar-rail-width)}") &&
    stylesBundle.includes(".ui-sidebar-chat{--sidebar-width:var(--sidebar-chat-width)}") &&
    appSource.indexOf("ui-sidebar-shell hidden") < appSource.indexOf("ui-sidebar flex h-full") &&
    appSource.indexOf("ui-sidebar flex h-full") < appSource.indexOf('aria-label="Navigasi utama"'));
  check("sidebar chat lebih lebar dari menu di dua breakpoint, tanpa kolom kedua",
    JSON.stringify(menuWidths) === JSON.stringify([252, 272]) &&
    JSON.stringify(chatWidths) === JSON.stringify([320, 340]) &&
    chatWidths.every((width, index) => width > menuWidths[index]) &&
    stylesBundle.includes("--sidebar-menu-width:252px") &&
    stylesBundle.includes("--sidebar-chat-width:320px") &&
    stylesBundle.includes("--sidebar-menu-width:272px") &&
    stylesBundle.includes("--sidebar-chat-width:340px") &&
    appSource.split("ui-sidebar-shell hidden shrink-0 md:block").length - 1 === 1);
  check("rel ikon datar tetap cukup lebar untuk target sentuh dan lencana",
    railWidth === 76 && railWidth - 16 === 60 && (railWidth - 16 - 44) / 2 === 8);
  check("bilah atas datar 56px ada di source dan bundle",
    topBarHeight === 56 &&
    topBarRule.includes("left: 0;") &&
    topBarRule.includes("border-bottom: 1px solid var(--border);") &&
    topBarRule.includes("height: var(--top-bar-height);") &&
    stylesBundle.includes("--top-bar-height:56px") &&
    stylesBundle.includes(".ui-top-bar{position:absolute;z-index:70;background:var(--surface);border-bottom:1px solid var(--border);height:var(--top-bar-height);top:0;left:0;right:0}") &&
    bundle.includes("ui-top-bar") && bundle.includes("ui-sidebar-shell"));
  check("sidebar sembunyi: kolom kantor dan bilah atas mulai dari kiri",
    appSource.includes('{shownSidebar !== "sembunyi" && (') &&
    appSource.includes('className="ui-office-column flex min-w-0 flex-1 flex-col"') &&
    appSource.indexOf('{shownSidebar !== "sembunyi" && (') <
      appSource.indexOf('className="ui-office-column flex min-w-0 flex-1 flex-col"') &&
    appSource.indexOf('className="ui-office-column flex min-w-0 flex-1 flex-col"') <
      appSource.indexOf("ui-top-bar flex items-center") &&
    appSource.indexOf("ui-top-bar flex items-center") <
      appSource.indexOf('aria-label="Tampilkan sidebar"') &&
    !themeSource.includes("chrome-top-out"));
  // Anti-slop pada shell dan halaman yang terlihat: kantor isometrik
  // adalah identitasnya, shell datar, komponen inti memakai radius
  // sedang, kartu datar tidak melayang, dan aksen hanya menandai status
  // nyata. Angka statistik juga tidak lagi mengalahkan judul.
  const arbitraryRadii = [...new Set(
    [...appSource.matchAll(/rounded-\[(\d+)px\]/g)].map((match) => Number(match[1])),
  )].sort((a, b) => a - b);
  const flatCardRule = themeSource.match(/\.ui-card \{([^}]+)\}/)?.[1] ?? "";
  check("anti-slop: hierarki radius, bayangan seperlunya, tanpa dekorasi kosong",
    arbitraryRadii.every((radius) => radius <= 24) &&
    cssNumber("--radius-inner") === 12 && cssNumber("--radius") === 14 &&
    cssNumber("--radius-panel") === 16 &&
    !flatCardRule.includes("box-shadow") &&
    themeSource.includes("--shadow-panel: -8px 12px 30px") &&
    !appSource.includes("Mulai di sini") &&
    !appSource.includes("absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white") &&
    !/gradient|backdrop-filter|blur\(/.test(themeSource) &&
    themeSource.includes("--dim: #5d666b;") &&
    themeSource.includes(":focus-visible") &&
    themeSource.includes("cursor: not-allowed;") &&
    themeSource.includes("@media (prefers-reduced-motion: reduce)") &&
    stylesBundle.includes(".ui-panel{background:var(--panel);border:1px solid var(--border);border-radius:var(--radius-panel)") &&
    stylesBundle.includes(".ui-card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius)}"));
  check("anti-slop: judul halaman memimpin, statistik dan label di bawahnya",
    appSource.includes("ui-wrap-text text-[32px] font-extrabold") &&
    appSource.includes("sm:text-[36px]") &&
    themeSource.includes("font-size: 32px;") &&
    themeSource.includes("font-size: 12px;\n  font-weight: 700;") &&
    stylesBundle.includes("font-size:32px;font-weight:800") &&
    !themeSource.includes("font-size: 38px;"));
  // Rel ikon dari screenshot pemilik kantor: scrollbar Windows menimpa
  // ikon dan memotong pil aktif. Sekarang scrollbar-nya tidak pernah
  // digambar, dan hitungan lebarnya membuktikan pil dan lencana muat.
  const railContent = railWidth - 16; // px-2 rel datar
  check("rel ikon bersih: tanpa scrollbar, ikon utuh, pil aktif tidak terpotong",
    themeSource.includes(".ui-rail-scroll {") &&
    themeSource.includes("scrollbar-width: none;") &&
    themeSource.includes(".ui-rail-scroll::-webkit-scrollbar") &&
    stylesBundle.includes(".ui-rail-scroll{scrollbar-width:none;overflow-x:hidden}") &&
    appSource.includes('sidebarMode === "rel" ? "ui-rail-scroll" : ""') &&
    railWidth === 76 && railContent === 60 &&
    (railContent - 44) / 2 >= 8 &&
    appSource.includes("h-10 w-10 shrink-0 place-items-center rounded-full") &&
    appSource.includes("[@media(min-height:840px)]:h-11") &&
    appSource.includes('navBadgePill(id, "absolute -right-1 -top-1")'));
  check("tiap menu Sheet membawa id-nya, Chat memakai permukaan shell sendiri",
    ["tim", "tugas", "delegasi", "rapat", "papan", "karyawan", "harness",
      "kemampuan", "pengaturan"].every((id) => appSource.includes(`panelId="${id}"`)) &&
    !appSource.includes('panelId="chat"') &&
    appSource.includes('role="region" aria-label="Chat"') &&
    appSource.includes('if (panelSurface(panelId) === "halaman")') &&
    appSource.split("<Sheet").length - 1 === 9);
  check("halaman penuh buram tanpa scrim, bisa kembali ke kantor",
    themeSource.includes(".ui-page {") && stylesBundle.includes(".ui-page{background:var(--panel)}") &&
    appSource.includes("ui-page absolute inset-0 flex flex-col overflow-hidden") &&
    appSource.includes("Kembali ke kantor dari ${title.toLowerCase()}") &&
    bundle.includes("Kembali ke kantor dari") &&
    themeSource.includes("@keyframes page-in") && themeSource.includes("@keyframes page-out"));
  check("panel melayang tidak meredupkan kantor di layar lebar, bisa ditutup",
    appSource.includes("bg-black/10 sm:bg-transparent") &&
    appSource.includes('aria-label="Tutup panel" onClick={onClose}') &&
    appSource.includes("sm:right-3 sm:top-[68px]") &&
    appSource.includes("setRenderPaused(officePausedForUi(panel, Boolean(menuPresence.value)))"));
  check("HP: bilah bawah datar nempel tepi, halaman dan panel di area kantor",
    appSource.includes("ui-mobile-nav flex shrink-0 items-stretch gap-1 px-2 pt-1.5") &&
    themeSource.includes(".ui-mobile-nav {") &&
    themeSource.includes("border-top: 1px solid var(--border);") &&
    stylesBundle.includes(".ui-mobile-nav{background:var(--surface);border-top:1px solid var(--border)}") &&
    appSource.split("motion-indicator absolute inset-0 rounded-full bg-[var(--ink)]").length - 1 === 2 &&
    appSource.includes("ui-panel absolute inset-x-2 bottom-2 top-[68px]") &&
    appSource.includes("pb-safe-offset-2 md:hidden") &&
    appSource.indexOf("<ApprovalCards approvals=") > appSource.indexOf('panel === "pengaturan"') &&
    appSource.includes("z-[80]"));

  check("bilah atas datar di atas kantor dan halaman selain Chat",
    themeSource.includes(".ui-office-column {\n  position: relative;\n  background: transparent;") &&
    topBarRule.includes("position: absolute;") &&
    topBarRule.includes("top: 0;") && topBarRule.includes("right: 0;") &&
    topBarRule.includes("left: 0;") &&
    topBarRule.includes("z-index: 70;") && !topBarRule.includes("box-shadow") &&
    stylesBundle.includes(".ui-office-column{position:relative;background:0 0}") &&
    appSource.includes('className="ui-office-column flex min-w-0 flex-1 flex-col"') &&
    !appSource.includes("ui-top-bar relative") &&
    !appSource.includes("ui-top-bar flex shrink-0") &&
    appSource.includes("relative min-h-0 flex-1 overflow-hidden bg-[var(--ink-soft)]") &&
    appSource.includes("ui-page absolute inset-0 flex flex-col overflow-hidden") &&
    appSource.includes("pt-[76px]") && appSource.includes("sm:pt-[84px]"));
  check("layar Chat lengkap ada di source dan bundle",
    ["Chat dan grup", "Grup baru", "Grup ruangan", "Maksimum penyahut", "Cooldown, detik",
      "Notifikasi browser dan HP", "Kemampuan model di chat", "Teks saja", "Putar suara perangkat",
      "Lihat papan tugas", "Balasan voice"].every((text) => bundle.includes(text)) &&
    appSource.includes("function useChatWorkspace") && appSource.includes("function ChatGroupEditor") &&
    appSource.includes("function ChatSettingsPanel") && appSource.includes("MediaRecorder") &&
    appSource.includes("speechSynthesis") && appSource.includes("Notification.requestPermission") &&
    appSource.includes("belum dibaca") && appSource.includes("Istirahat:"));
  check("mode Chat mengganti sidebar kiri, utas penuh, Kantor memulihkan menu",
    appSource.includes("const shownSidebar = sidebarSurface(panel, sidebarMode);") &&
    appSource.includes('shownSidebar === "chat" ? chatWorkspace.sidebar') &&
    appSource.includes('"ui-sidebar-chat"') &&
    appSource.includes("{chatWorkspace.main}") &&
    appSource.includes('(shownSidebar === "chat" && panelLeaving) ? "chrome-left-out" : "chrome-left-in"') &&
    appSource.includes('aria-label="Keluar chat dan kembali ke kantor"') &&
    appSource.includes("onClose: () => setPanel(null)") &&
    !appSource.includes("md:grid-cols-[320px_minmax(0,1fr)]") &&
    !appSource.includes("function ChatBoard") &&
    ["Keluar chat dan kembali ke kantor", "Percakapan", "Grup baru"]
      .every((text) => bundle.includes(text)));
  check("pratinjau dadang satu baris ellipsis dan tidak bisa melebarkan daftar",
    themeSource.includes(".ui-chat-preview {") &&
    themeSource.includes("text-overflow: ellipsis;") &&
    themeSource.includes("white-space: nowrap;") &&
    stylesBundle.includes(".ui-chat-preview{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;max-width:100%;line-height:1.4}") &&
    stylesBundle.includes("grid-template-columns:minmax(0,1fr)") &&
    appSource.includes("grid grid-cols-[minmax(0,1fr)] gap-1") &&
    appSource.includes("overflow-x-hidden overflow-y-auto") &&
    appSource.includes("ui-chat-preview flex-1") &&
    appSource.includes('.replace(/\\s+/g, " ").trim()') &&
    bundle.includes("ui-chat-preview") && bundle.includes("grid-cols-[minmax(0,1fr)]"));
  check("cari dan semat percakapan bekerja dari data nyata dan tersimpan lokal",
    ["Cari percakapan", "Disematkan", "Sematkan", "Lepas sematan",
      "Tidak ada percakapan yang cocok.", "mexoffice.chatPinned.v1"]
      .every((text) => bundle.includes(text)) &&
    appSource.includes("arrangeChatConversations(listItems, query, pinnedIds, conversationFilter)") &&
    appSource.includes('aria-label="Filter percakapan"') &&
    ["Semua", "Langsung", "Grup"].every((text) => bundle.includes(text)) &&
    appSource.includes("conversation.employee?.jobdesk") &&
    appSource.includes("conversation.group?.roomName") &&
    appSource.includes("conversationPreview(conversation)") &&
    appSource.includes("localStorage.setItem(CHAT_PINNED_STORAGE_KEY, JSON.stringify(next))") &&
    appSource.includes("aria-pressed={pinned}") &&
    appSource.includes('section("Disematkan", arranged.pinned)'));
  check("kepala utas membuka profil karyawan atau pengaturan grup asli",
    ["Profil karyawan", "Kembali ke chat", "Edit karyawan", "Pengaturan grup",
      "Otak dan model", "Workspace dan memori"].every((text) => bundle.includes(text)) &&
    appSource.includes("Buka profil ${active.title}") &&
    appSource.includes("Buka pengaturan grup ${active.title}") &&
    appSource.includes("if (active.employee) setProfileOpen(true);") &&
    appSource.includes("else if (active.group) setEditor(active.group);") &&
    appSource.includes("effectiveMcpTools(profileEmployee, skills, mcpServers)") &&
    appSource.includes("onEditEmployee(profileEmployee)") &&
    appSource.includes('{initial ? "Pengaturan grup" : "Grup baru"}'));
  // Utas bersih v0.3.14 dari dua screenshot lingkaran merah pemilik
  // kantor: kepala besar, tumpukan komposer, lalu bilah atas kantor.
  const threadSource = appSource.slice(
    appSource.indexOf("  const threadContent = editor ? ("),
    appSource.indexOf("  const phoneSurface = chatPhoneSurface({"),
  );
  const threadHeader = threadSource.slice(
    threadSource.indexOf("<header"),
    threadSource.indexOf("</header>"),
  );
  const rowSource = appSource.slice(
    appSource.indexOf("  const conversationRow = (conversation: ChatConversation) => {"),
    appSource.indexOf("  const listContent = (phone = false) => {"),
  );
  check("kepala utas ramping: avatar kecil, nama, satu status, klik membuka profil",
    threadHeader.includes('className="h-10 w-[34px] shrink-0 rounded-[12px]"') &&
    threadHeader.includes("{active.title}") &&
    threadHeader.includes("{headerStatus}") &&
    threadHeader.includes("Buka profil ${active.title}") &&
    !threadHeader.includes("EmployeeHarnessLine") &&
    !threadHeader.includes("CapabilityBadges") &&
    !threadHeader.includes("cooldown") &&
    !threadHeader.includes("min-h-[68px]") &&
    appSource.includes("shortChatStatus(") &&
    appSource.includes("Otak dan model") &&
    appSource.includes("<CapabilityBadges capabilities={profileCapabilities} />"));
  check("bilah atas kantor hilang total di Chat, Kantor tetap jalan kembali",
    appSource.includes('{panel !== "chat" && (\n        <header className="ui-top-bar') &&
    appSource.indexOf('{panel !== "chat" && (') < appSource.indexOf("ui-top-bar flex items-center") &&
    appSource.includes('ui-page absolute inset-0 flex flex-col overflow-hidden`}>') &&
    !appSource.includes("pt-[56px] md:p-3") &&
    appSource.includes('aria-label="Keluar chat dan kembali ke kantor"') &&
    appSource.includes('uiHidden || panel === "chat" ? "hidden"') &&
    bundle.includes("Keluar chat dan kembali ke kantor"));
  check("komposer satu baris: lampiran, tugas kecil, kolom, mikrofon, kirim",
    ["Tulis pesan", "Tulis tugasnya", "Brief tugas", "Tugas untuk",
      "Kirim pesan", "Kirim tugas", "Kirim sebagai tugas", "Lampiran",
      "Balasan voice", "Maksimal 3 berkas, 8 MB per berkas, 12 MB total"]
      .every((text) => bundle.includes(text)) &&
    !threadSource.includes("Antrean + alat") &&
    !threadSource.includes("Jawaban chat biasa") &&
    !threadSource.includes("min-h-[56px]") &&
    !threadSource.includes('aria-label="Mode kiriman chat"') &&
    threadSource.includes('className="flex items-end gap-1.5"') &&
    threadSource.includes('aria-pressed={mode === "tugas"}') &&
    threadSource.includes('aria-label="Lampiran dan balasan voice"') &&
    threadSource.includes("rows={1}") &&
    appSource.includes("taskEmployeeId: vars.mode === \"tugas\" ? vars.taskEmployeeId : \"\"") &&
    appSource.includes("kartu izin tetap berlaku"));
  check("area pesan mendominasi: tanggal, gelembung, baris tugas kecil, menjawab kecil",
    ["Hari ini", "Kemarin", "Jadi tugas #", "Hasil tugas #",
      "hasilnya kembali ke chat ini", "lagi menjawab", "antre menjawab"]
      .every((text) => bundle.includes(text)) &&
    threadSource.includes("chatDateLabel(message.createdAt)") &&
    threadSource.includes("chatDayKey(previous.createdAt)") &&
    threadSource.includes('notice?.conversationId === active.id') &&
    threadSource.includes("rounded-full bg-white px-3.5 py-1.5") &&
    threadSource.includes("<TypingDots") &&
    !threadSource.includes("karena di-mention"));
  // Dua lingkaran v0.3.15: gelembung lebar di tengah utas dan baris
  // daftar yang jadi kartu raksasa.
  check("gelembung tidak di tengah: karyawan kiri, bos kanan, lebar 65 sampai 75 persen",
    threadSource.includes('<div className="flex w-full flex-col gap-1.5">') &&
    !threadSource.includes("max-w-3xl") &&
    !threadSource.includes("max-w-[86%]") &&
    threadSource.includes('own ? "justify-end" : "justify-start"') &&
    threadSource.includes("max-w-[75%] rounded-[16px] px-3.5 py-2.5 sm:max-w-[70%] xl:max-w-[65%]") &&
    threadSource.includes("overflow-x-hidden overflow-y-auto") &&
    threadSource.includes('className="text-[11.5px] font-extrabold text-[var(--office-teal)]"') &&
    threadSource.includes("{employeeName(message.employeeId)}") &&
    threadSource.includes("mt-1 flex items-center justify-end gap-1.5") &&
    threadSource.includes("{chatClock(message.createdAt)}") &&
    threadSource.includes("<ChatTicks message={message} />") &&
    threadSource.includes("mx-auto my-3 w-fit") &&
    threadSource.includes("mx-auto my-1 max-w-[92%]") &&
    ["max-width:75%", "max-width:70%", "max-width:65%"]
      .every((rule) => stylesBundle.includes(rule)) &&
    bundle.includes("xl:max-w-[65%]") && !bundle.includes("max-w-3xl"));
  check("baris percakapan ringkas: avatar kecil, nama, jam, pratinjau, lencana, pin kecil",
    rowSource.includes("min-h-[60px]") &&
    rowSource.includes('className="relative h-11 w-[38px] shrink-0"') &&
    rowSource.includes("ui-one-line min-w-0 flex-1 text-[14.5px] font-extrabold") &&
    rowSource.includes("title={conversation.title}") &&
    rowSource.includes("dateTime={last.createdAt}") &&
    rowSource.includes("{chatListStamp(last.createdAt)}") &&
    rowSource.includes("ui-chat-preview flex-1 text-[12.5px]") &&
    rowSource.includes("title={preview}") &&
    rowSource.includes("h-5 min-w-5") &&
    rowSource.includes("bg-[var(--office-teal)]") &&
    rowSource.includes("<Icon d={ICONS.semat} size={13} />") &&
    rowSource.includes('aria-pressed={pinned}') &&
    rowSource.includes('selected ? "bg-[var(--chip)]"') &&
    rowSource.includes("conversation.group && conversation.memberIds.length > 1") &&
    !rowSource.includes("EmployeeHarnessLine") &&
    !rowSource.includes("conversationStatus") &&
    !rowSource.includes("HarnessConnectionPill") &&
    !rowSource.includes("Online") &&
    !rowSource.includes("min-h-[74px]") &&
    !rowSource.includes("h-14 w-12") &&
    !rowSource.includes('selected ? "bg-[var(--ink)]') &&
    appSource.includes("{items.map(conversationRow)}") &&
    appSource.includes('section("Langsung", arranged.direct)') &&
    appSource.includes('section("Grup", arranged.groups)') &&
    appSource.includes("{listContent(true)}") &&
    stylesBundle.includes("min-height:60px") &&
    bundle.includes("min-h-[60px]"));
  check("centang, kutipan tekan lama, dan tombol balas ada di utas asli",
    ["Terkirim", "Dibaca karyawan", "Balas dengan kutipan", "Membalas ",
      "Batalkan kutipan"].every((text) => bundle.includes(text)) &&
    appSource.includes("function ChatTicks") &&
    appSource.includes("chatDeliveryState(message)") &&
    threadSource.includes("<ChatTicks message={message} />") &&
    threadSource.includes("{...longPressReply(message)}") &&
    appSource.includes("window.setTimeout(() => startReply(message), 500)") &&
    threadSource.includes("quoteExcerpt(quoted)") &&
    threadSource.includes("replyToId: quotedMessage?.id ?? null"));
  check("draf per percakapan, Enter kirim, Shift+Enter baris baru, mention saat mengetik",
    bundle.includes("mexoffice.chatDrafts.v1") &&
    bundle.includes("Draf: ") &&
    appSource.includes("localStorage.setItem(CHAT_DRAFTS_STORAGE_KEY, JSON.stringify(next))") &&
    appSource.includes("filesByConversation") &&
    !appSource.includes("A conversation change is the boundary") &&
    threadSource.includes('event.key === "Enter" && !event.shiftKey') &&
    threadSource.includes("mentionOptions.map") &&
    appSource.includes("text.match(/(?:^|\\s)@([^\\s@]*)$/)"));
  check("HP: daftar chat penuh lalu utas, kembali jelas, bilah bawah tidak menimpa",
    appSource.includes("chatPhoneSurface({") &&
    appSource.includes('phoneSurface === "daftar" ? "flex" : "hidden"') &&
    appSource.includes('phoneSurface === "utas" ? "flex" : "hidden"') &&
    appSource.includes('aria-label="Kembali ke daftar percakapan"') &&
    appSource.includes('uiHidden || panel === "chat" ? "hidden"') &&
    appSource.includes("pb-safe-offset-3 pt-3 md:hidden") &&
    appSource.includes("px-2 pb-safe-offset-3 pt-2 sm:px-3 md:pb-3"));
  check("kartu izin tetap di atas mode Chat dan mode bersih",
    appSource.indexOf("<ApprovalCards approvals=") > appSource.indexOf("{chatWorkspace.main}") &&
    appSource.includes('className="absolute inset-0 z-40" role="region" aria-label="Chat"') &&
    appSource.includes("z-[80]") &&
    !appSource.includes("{!uiHidden && <ApprovalCards"));
  check("jawaban chat memunculkan gelembung dan dialog kantor memakai riwayat yang sama",
    appSource.includes("seenChatMessageRef") &&
    appSource.includes("gameRef.current?.npcSay(") &&
    appSource.split("api.sendChatMessage").length - 1 === 2 &&
    appSource.includes("conversationId: `direct:${vars.npc.id}`"));

  check("Pengaturan Figma berkolom dan semua kategori punya isi nyata",
    appSource.includes('aria-label="Kategori pengaturan"') &&
    ["Umum", "Profil", "Bahasa", "Aksesibilitas", "Bantuan"].every((text) => bundle.includes(text)) &&
    appSource.includes("sm:grid-cols-[176px_minmax(0,1fr)]") &&
    appSource.includes("<ChatSettingsPanel") && appSource.includes("<CharacterEditor") &&
    appSource.includes("<VisualSettingsPanel") &&
    appSource.includes("tidak ada saklar bahasa yang pura-pura") &&
    appSource.includes("Kartu izin berbahaya tidak bisa ditutup dengan Esc"));
  check("kartu Tim membuka Chat karyawan itu dan Tugas yang sudah dipilih",
    appSource.includes("chatWorkspace.openConversation(`direct:${npc.id}`)") &&
    appSource.includes('setPanel("chat")') &&
    appSource.includes("setTaskFor(npc.id)") &&
    appSource.includes('aria-label={`Chat dengan ${npc.name}`}') &&
    appSource.includes("displayChatStatus(chat, npc.id"));
  check("Harness kosong jelas, 12 jalur dan izin tetap di permukaan asli",
    appSource.includes('aria-label="Belum ada harness tersambung"') &&
    appSource.includes("connectedBrains.length === 0") &&
    appSource.includes("Pilih satu dari 12 jalur") &&
    appSource.includes("BRAIN_OPTIONS.length") &&
    appSource.includes("PERMISSION_OPTIONS") &&
    bundle.includes("Belum ada harness yang terhubung."));

  // v0.3.12: teks penting membungkus utuh, pratinjau saja yang satu
  // baris, dan status harness yang sama tampil di semua permukaan.
  check("teks v0.3.12: bungkus utuh dan pratinjau aman ada di source serta bundle CSS",
    themeSource.includes(".ui-wrap-text {\n  min-width: 0;\n  overflow-wrap: anywhere;\n  line-height: 1.35;\n}") &&
    themeSource.includes(".ui-one-line {") &&
    stylesBundle.includes(".ui-wrap-text{overflow-wrap:anywhere;min-width:0;line-height:1.35}") &&
    stylesBundle.includes(".ui-one-line{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;max-width:100%;line-height:1.4}") &&
    stylesBundle.includes(".ui-chat-preview{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;max-width:100%;line-height:1.4}") &&
    stylesBundle.includes("line-height:1.35") &&
    !/\btruncate\b|leading-none/.test(appSource) &&
    appSource.includes("line-clamp-4 whitespace-pre-wrap break-words") &&
    appSource.includes("leading-[1.45]") &&
    appSource.includes("title={npc.jobdesk}"));
  check("sidebar penuh, rel, bilah atas, dan HP tidak menjepit teks penting",
    JSON.stringify(menuWidths) === JSON.stringify([252, 272]) &&
    JSON.stringify(chatWidths) === JSON.stringify([320, 340]) && railWidth === 76 &&
    appSource.includes('className="ui-wrap-text mt-2 px-1 text-[11.5px] font-semibold text-[var(--dim)]"') &&
    appSource.includes("{profile.officeName} · v0.3.15") &&
    appSource.includes('className="ui-wrap-text relative flex-1 text-[14.5px] font-bold lg:text-[15px]"') &&
    appSource.includes('className="ui-one-line text-[12.5px] font-bold text-[var(--text)]" title={item.label}') &&
    appSource.includes('className="ui-wrap-text mt-0.5 block text-[11px] font-semibold text-[var(--dim)]"') &&
    appSource.includes('className="ui-wrap-text block text-[13.5px] font-extrabold">{profile.displayName}</span>') &&
    appSource.includes("Pemilik kantor") &&
    appSource.includes("title={item.label}") &&
    appSource.includes('title={profile.officeName}>{profile.officeName}</p>') &&
    appSource.includes("min-[520px]:flex-[0_1_auto]") &&
    appSource.includes('className="shrink-0 leading-[1.35] min-[520px]:hidden">{provider.connection.label}</span>') &&
    appSource.includes('className="ui-wrap-text relative text-center text-[10.5px] font-extrabold">{item.label}</span>') &&
    appSource.includes('className="ui-wrap-text relative text-center text-[10.5px] font-extrabold">Lainnya</span>') &&
    appSource.includes('className="ui-wrap-text flex-1 text-[14px] font-extrabold">{item.label}</span>'));
  check("sidebar chat dan HP: nama dan pratinjau satu baris, judul utas tetap utuh",
    rowSource.includes("ui-one-line min-w-0 flex-1 text-[14.5px] font-extrabold") &&
    rowSource.includes("title={conversation.title}") &&
    !rowSource.includes("conversationStatus") &&
    rowSource.includes("ui-chat-preview flex-1") &&
    rowSource.includes("title={preview}") &&
    appSource.includes('className="ui-wrap-text block text-[15.5px] font-extrabold tracking-[-0.02em]">{active.title}</span>') &&
    appSource.includes("{profileEmployee.name}</h3>") &&
    appSource.includes('className="ui-one-line max-w-[220px]"') &&
    appSource.includes('compact ? "ui-one-line" : "ui-wrap-text"') &&
    bundle.includes("ui-wrap-text") && bundle.includes("ui-one-line"));
  check("indikator harness satu bahasa: warna lembut selalu bersama label teks server",
    appSource.includes('terhubung: "ui-pill-teal"') &&
    appSource.includes('"belum-dites": "ui-pill-blue"') &&
    appSource.includes('"belum-diatur": "ui-pill-soft"') &&
    appSource.includes('gagal: "ui-pill-wood"') &&
    appSource.includes("function HarnessConnectionPill") &&
    appSource.includes("{connection.label}") &&
    appSource.includes("Object.values(provider.brains).filter") &&
    appSource.includes('brain.connection.state === "terhubung"') &&
    appSource.includes("const id = employee.harnessId ?? provider.mainHarness;") &&
    appSource.includes("followsMain: employee.harnessId === null") &&
    appSource.includes('harness.followsMain ? " · utama" : ""') &&
    ["ui-pill-teal", "ui-pill-blue", "ui-pill-soft", "ui-pill-wood"]
      .every((name) => stylesBundle.includes(`.${name}`)) &&
    ["Terhubung", "Belum dites", "Belum diatur", "Status tersimpan", "harness terhubung"]
      .every((text) => bundle.includes(text)));
  check("status utama bisa dibuka dari sidebar, rel, bilah atas, dan menu HP",
    appSource.split("harness terhubung. Buka Harness").length - 1 === 4 &&
    appSource.includes("connectionDotClass(provider.connection)") &&
    appSource.includes("{provider.label} · utama") &&
    appSource.includes("{connectedBrainCount(provider)} dari {BRAIN_OPTIONS.length} harness terhubung") &&
    appSource.includes("{provider.label} · {provider.connection.label} · {connectedBrainCount(provider)}/{BRAIN_OPTIONS.length}") &&
    appSource.includes('aria-label="Menu lainnya"') &&
    bundle.includes("Buka Harness"));
  check("harness karyawan di dialog, Tim, Tugas, dan profil, bukan baris atau kepala chat",
    appSource.split("<EmployeeHarnessLine").length - 1 === 3 &&
    appSource.includes("employee={shownDialogueEmployee}") &&
    appSource.includes("<EmployeeHarnessLine provider={provider} employee={employee} />") &&
    appSource.includes("employee={npcRecord}") &&
    !rowSource.includes("EmployeeHarnessLine") &&
    !threadHeader.includes("EmployeeHarnessLine") &&
    appSource.includes("employeeHarness(provider, profileEmployee).status.connection") &&
    appSource.includes("mengikuti harness utama kantor") &&
    appSource.includes("provider.brains[brain.id].connection.label") &&
    appSource.includes("Ikuti harness utama ({provider.label} · {provider.connection.label})"));
  check("menu Harness menandai utama, 12 status, rincian, waktu, dan draf belum disimpan",
    appSource.includes("const connectedBrains = Object.values(settings.data.brains).filter") &&
    appSource.includes("<HarnessConnectionPill connection={mainSaved.connection} />") &&
    appSource.includes("connectedBrains.map((brain) => brain.label)") &&
    appSource.includes('isMain ? ", harness utama" : ""') &&
    appSource.includes("<HarnessConnectionPill connection={item.connection} />") &&
    appSource.includes('className="ui-pill ui-pill-black">Utama</span>') &&
    appSource.includes("Status tersimpan") &&
    appSource.includes("<HarnessConnectionPill connection={saved.connection} />") &&
    appSource.includes("saved.connection.checkedAt") &&
    appSource.includes('saved.connection.source === "tes" ? "Tes" : "Panggilan"') &&
    appSource.includes("{saved.connection.detail}") &&
    appSource.includes("Formulir ini punya perubahan yang belum disimpan.") &&
    appSource.includes("void settings.refetch();") &&
    bundle.includes("Status tersimpan"));
  check("Tugas dan Rapat tetap melayang, izin berbahaya tetap paling atas",
    panelSurface("tugas") === "melayang" && panelSurface("rapat") === "melayang" &&
    !officePausedForUi("tugas") && !officePausedForUi("rapat") &&
    appSource.includes("z-[80]") &&
    appSource.indexOf("<ApprovalCards approvals=") > appSource.indexOf('panel === "pengaturan"'));

  await saveChatEmployee(d.id, { harnessId: "generic" });
  const restartBrains = brainDrafts();
  restartBrains.generic.model = "";
  settings = await saveBrains(restartBrains);
  const connectionsBeforeRestart = Object.fromEntries(
    Object.entries(settings.brains).map(([id, brain]) => [id, brain.connection]),
  );
  check("status sebelum restart punya bukti terhubung dan kolom kosong yang jelas",
    connectionsBeforeRestart.openai.state === "terhubung" &&
    connectionsBeforeRestart.codex.state === "terhubung" &&
    connectionsBeforeRestart.custom.state === "terhubung" &&
    connectionsBeforeRestart.generic.state === "belum-diatur",
    JSON.stringify(connectionStates(settings.brains)));
  const restartChat = await sendChat(`direct:${d.id}`, "CHAT-RESTART-ANTRE");
  check("antrean chat disiapkan sebelum restart", restartChat.queued[0].status === "antrean");

  // Restart: data dan memori terbaca lagi.
  await stopOffice();
  await startOffice();
  state = await api("GET", "/api/office");
  check("setelah restart karyawan dan memori terbaca lagi",
    state.employees.length === 4 && state.officeMemory.includes("melati-7"));
  check("setelah restart MCP manual dan katalog, skill, dan pohon tugas terbaca lagi",
    state.mcpServers.length === 5 && state.skills.length === 5 &&
    state.mcpServers.find((server) => server.presetId === "context7")?.tools[0]?.name === "query-docs" &&
    state.mcpServers.find((server) => server.presetId === "figma")?.tools[0]?.name === "get_design_context" &&
    state.mcpServers.find((server) => server.presetId === "brave-search")?.lastError.includes("mock Brave") &&
    state.employees.find((employee) => employee.id === b.id).mcpTools.includes("mcp:figma:get_design_context") &&
    state.tasks.some((t) => t.parentTaskId && t.depth === 2) &&
    !JSON.stringify(state).includes(MCP_SECRET) &&
    !JSON.stringify(state).includes(CATALOG_SECRET));
  check("harness utama tetap", state.harness.mainHarness === "openai");
  settings = await api("GET", "/api/settings/harness");
  check("status 12 harness, waktu, sumber, dan alasannya bertahan setelah restart",
    JSON.stringify(Object.fromEntries(
      Object.entries(settings.brains).map(([id, brain]) => [id, brain.connection]),
    )) === JSON.stringify(connectionsBeforeRestart) &&
    JSON.stringify(Object.fromEntries(
      Object.entries(state.harness.brains).map(([id, brain]) => [id, brain.connection]),
    )) === JSON.stringify(connectionsBeforeRestart) &&
    !JSON.stringify(settings).includes(SECRET) &&
    !JSON.stringify(settings).includes("brainChecks"));
  check("setelah restart grup, riwayat, berkas, notifikasi, dan pengaturan chat terbaca lagi",
    state.chat.groups.some((group) => group.id === chatGroup.id) &&
    state.chat.groups.some((group) => group.id === roomGroup.id && group.roomId === "robotik") &&
    state.chat.messages.some((message) => message.text.includes("CHAT-LANGSUNG")) &&
    state.chat.files.some((file) => file.name === "chat-hasil.md") &&
    state.chat.notifications.length > 0 &&
    state.chat.settings.browser.tasks === false &&
    state.chat.settings.transcriptionCommand === transcriptionCommand &&
    state.chat.queue.some((job) => job.employeeId === d.id && job.status === "antrean") &&
    state.chat.messages.find((message) => message.id === quotedChat.message.id)?.replyToId === directReply.id &&
    state.chat.messages.find((message) => message.id === quotedChat.message.id)?.readByIds.includes(a.id));
  await api("PUT", "/api/settings/harness", {
    mainHarness: "openai", permissionMode: "tanya-semua", brains: brainDrafts(),
  });
  await waitReply(`direct:${d.id}`, "CHAT-RESTART-ANTRE", d.id);
  check("antrean chat yang terputus restart lanjut setelah otak tersambung", true);
  settings = await api("GET", "/api/settings/harness");
  check("panggilan antrean sesudah restart memperbarui status generic",
    settings.brains.generic.connection.state === "terhubung" &&
    settings.brains.generic.connection.source === "panggilan");

  console.log(`\n${passed} pemeriksaan lolos. MCP stdio lokal sungguhan; akun, CLI, MCP HTTP, dan transkripsi lokal mock; status 12 harness dibuktikan dari konfigurasi persis, tes dan panggilan mock, kegagalan, chat, dan restart; chat dan berkas lokal sungguhan; batas visual, bahasa gerak, mode chat sidebar, struktur Figma, token warna lembut, teks sidebar utuh, indikator harness, enam menu gabungan, katalog 22 preset MCP, utas chat bersih (bilah atas kantor hilang di Chat, kepala ramping, komposer satu baris, centang server, kutipan, draf), dan gelembung kiri kanan serta baris percakapan ringkas bercap waktu diuji dari modul, source, bundle, mock stdio dan HTTP, serta restart. Jalur mexoffice-nya yang dibuktikan.`);
} finally {
  await stopOffice();
  mock.close();
  figmaMock.close();
}
