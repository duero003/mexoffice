// Verifikasi mexoffice v0.2 dari salinan bersih (Linux/macOS).
//
//   node scripts/verify.mjs
//
// Skrip ini menjalankan server mexoffice dengan folder data sementara,
// server mock untuk semua format HTTP (OpenAI, Anthropic, Gemini,
// OpenRouter, custom dua format, Hermes, OpenClaw, adapter generik,
// OpenBot Local scripts), dan CLI palsu untuk Claude Code, Codex, dan
// OpenCode. Yang dibuktikan adalah jalur mexoffice-nya: kantor kosong,
// harness utama, ganti otak per karyawan, tiga mode izin, tugas
// berbahaya selalu tanya, memori tersimpan dan terbaca lagi, rapat
// dengan otak berbeda, dan rekam tur yang sudah tidak ada. Akun dan
// CLI sungguhan tetap harus dites dari tombol Tes koneksi di kantor.

import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { chmod, mkdtemp, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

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
  const marker = prompt.match(/Tugas dari [^\n]*:\n\n([A-Z0-9-]+)/)?.[1];
  const toolDone = /Hasil (write_file|read_file|list_files|delete_file|run_command):|menolak aksi|Alat gagal/.test(prompt);
  if (marker && toolDone) return `Selesai ${marker} oleh ${who}.`;
  const tools = {
    "TES-TULIS": { tool: "write_file", args: { path: "hasil.md", content: "isi dari karyawan\n" }, reason: "tes" },
    "TES-BACA": { tool: "read_file", args: { path: "hasil.md" }, reason: "tes" },
    "TES-PERINTAH": { tool: "run_command", args: { command: "node", args: ["--version"] }, reason: "tes" },
    "TES-HAPUS": { tool: "delete_file", args: { path: "hasil.md" }, reason: "tes" },
    "TES-PUSH": { tool: "run_command", args: { command: "git", args: ["push", "origin", "main"] }, reason: "tes" },
    "TES-KELUAR": { tool: "read_file", args: { path: "../di-luar.txt" }, reason: "tes" },
    "TES-INSTALL": { tool: "run_command", args: { command: "npm", args: ["install", "sesuatu"] }, reason: "tes" },
  };
  if (marker && tools[marker]) {
    return "```mexoffice-tool\n" + JSON.stringify(tools[marker]) + "\n```";
  }
  if (prompt.includes("APA-KATA-SANDI")) {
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
    env: { ...process.env, PORT: String(port), HOST: "127.0.0.1", MEXOFFICE_DATA_DIR: dataDir },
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
    openai: http("openai"),
    anthropic: http("anthropic"),
    gemini: { ...http("gemini"), baseUrl: `${mockBase}/gemini/v1beta` },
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

try {
  console.log("mexoffice v0.2 — verifikasi dari data kosong");
  const health = await startOffice();
  check("server jalan, versi 0.2.0", health.version === "0.2.0");
  let state = await api("GET", "/api/office");
  check("kantor awal kosong", state.employees.length === 0 && state.tasks.length === 0 &&
    state.meetings.length === 0 && state.notes.length === 0 && !state.officeMemory);
  check("belum ada kartu izin", state.approvals.length === 0);

  let settings = await api("GET", "/api/settings/harness");
  check("12 jalur otak tersedia", Object.keys(settings.brains).length === 12,
    Object.keys(settings.brains).join(","));
  check("izin bawaan tanya semua", settings.permissionMode === "tanya-semua");

  settings = await api("PUT", "/api/settings/harness", {
    mainHarness: "openai", permissionMode: "tanya-semua", workspaceRoot: "", brains: brainDrafts(),
  });
  check("harness utama dipilih", settings.mainHarness === "openai" && settings.brains.openai.configured);
  check("kunci tidak dikirim balik ke browser", !JSON.stringify(settings).includes(SECRET));

  for (const id of Object.keys(brainDrafts())) {
    const result = await api("POST", "/api/settings/harness/test", { brain: id, ...brainDrafts()[id], apiKey: "" });
    check(`tes koneksi ${id}`, result.ok, result.message);
  }
  const customAnthropic = await api("POST", "/api/settings/harness/test", {
    brain: "custom", model: "model-mock", baseUrl: `${mockBase}/custom-a/v1`,
    format: "anthropic", command: "", agentId: "", automationDir: "", apiKey: SECRET,
  });
  check("custom provider format Anthropic-compatible", customAnthropic.ok);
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

  // Rekam tur sudah tidak ada.
  const bundle = await readFile(path.join(ROOT, "public", "app.js"), "utf8");
  check("rekam tur tidak ada di bundle", !bundle.includes("Rekam tur") && !bundle.includes("Mulai rekam"));
  check("src/tour.ts sudah dihapus", !(await stat(path.join(ROOT, "src", "tour.ts")).catch(() => null)));

  // Restart: data dan memori terbaca lagi.
  await stopOffice();
  await startOffice();
  state = await api("GET", "/api/office");
  check("setelah restart karyawan dan memori terbaca lagi",
    state.employees.length === 2 && state.officeMemory.includes("melati-7"));
  check("harness utama tetap", state.harness.mainHarness === "openai");

  console.log(`\n${passed} pemeriksaan lolos. Mock untuk akun/CLI sungguhan; jalur mexoffice-nya yang dibuktikan.`);
} finally {
  await stopOffice();
  mock.close();
}
