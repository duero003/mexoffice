import { createServer } from "node:http";
import { mkdir, readFile, readdir, rename, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { spawn } from "node:child_process";

// mexoffice v0.3.1 — kantor harness lokal.
//
// Satu server lokal tanpa dependency runtime. Ia menyimpan kantor, memori,
// dan pengaturan harness di folder data/ milik pengguna, lalu menjalankan
// otak yang dipilih untuk tiap karyawan:
//
//   - API provider: OpenAI, Anthropic, Gemini, OpenRouter
//   - Custom provider: base URL sendiri, format OpenAI- atau
//     Anthropic-compatible
//   - Agent CLI lokal: Claude Code, Codex, OpenCode (CLI yang sudah
//     terpasang dan sudah login di komputer pengguna; mexoffice tidak
//     menyimpan login-nya)
//   - Harness eksternal: Hermes Agent dan OpenClaw lewat endpoint
//     OpenAI-compatible resmi mereka, OpenBot lewat Local scripts API
//     resminya, plus adapter HTTP generik untuk harness lain
//
// Aksi file dan terminal yang dijalankan mexoffice melewati satu lapisan
// alat di file ini, supaya kartu izin pemilik kantor berlaku sama untuk
// semua otak. Aksi kritis (hapus file, perintah merusak, keluar folder
// kerja, kirim data ke luar, install, push, mengeluarkan biaya) selalu
// minta izin dan tidak bisa dimatikan. Harness eksternal dan CLI juga
// punya alat bawaan mereka sendiri: mexoffice meminta mereka memakai
// alat mexoffice dan membatasi CLI dengan flag paling ketat yang stabil,
// tetapi izin di dalam harness itu sendiri tetap harus diatur di sana.
//
// v0.3 menambah kemampuan: skill (instruksi + alat yang diizinkan) dan
// server MCP (stdio lokal atau HTTP) yang alatnya dipasangkan per
// karyawan lewat lapisan alat yang sama, plus delegasi antar karyawan
// dengan antrean, pohon tugas, dan batas kedalaman / jumlah / lingkaran.
// Delegasi tidak pernah mengelak kartu izin: aksi berbahaya di sub-tugas
// tetap berhenti dan menunggu pemilik kantor.

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(ROOT, "public");
const MAX_BODY_BYTES = 6_000_000;
const MAX_IMAGE_DATA_URL = 4_000_000;
const MAX_EMPLOYEES = 8;
const MAX_TOOL_STEPS = 12;
const MAX_MEMORY = 12_000;
const APPROVAL_TIMEOUT_MS = 30 * 60_000;
const MAX_MCP_SERVERS = 12;
const MAX_SKILLS = 40;
/** Tugas pemilik tingkat 0; sub-tugas boleh turun dua tingkat lagi. */
const MAX_DELEGATION_DEPTH = 2;
const MAX_SUBTASKS_PER_TASK = 4;
const MAX_TREE_TASKS = 12;
const MCP_PROTOCOL_VERSION = "2025-03-26";

async function loadDotEnv() {
  try {
    const text = await readFile(path.join(ROOT, ".env"), "utf8");
    for (const line of text.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const at = trimmed.indexOf("=");
      if (at < 1) continue;
      const key = trimmed.slice(0, at).trim();
      let value = trimmed.slice(at + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (key && process.env[key] === undefined) process.env[key] = value;
    }
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }
}

await loadDotEnv();

const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT || 4173);
const DATA_DIR = process.env.MEXOFFICE_DATA_DIR
  ? path.resolve(ROOT, process.env.MEXOFFICE_DATA_DIR)
  : path.join(ROOT, "data");
const DATA_FILE = path.join(DATA_DIR, "office.json");
const CONFIG_FILE = path.join(DATA_DIR, "config.json");

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error(`PORT tidak valid: ${process.env.PORT}`);
}

/**
 * Every brain an employee can run on. `kind` decides how the server talks
 * to it; the settings page shows only the fields that kind needs.
 */
const BRAINS = {
  openai: {
    label: "OpenAI", kind: "api", format: "openai",
    defaultBaseUrl: "https://api.openai.com/v1",
    envKey: "OPENAI_API_KEY", envModel: "OPENAI_MODEL", envBaseUrl: "OPENAI_BASE_URL",
  },
  anthropic: {
    label: "Anthropic", kind: "api", format: "anthropic",
    defaultBaseUrl: "https://api.anthropic.com/v1",
    envKey: "ANTHROPIC_API_KEY", envModel: "ANTHROPIC_MODEL", envBaseUrl: "ANTHROPIC_BASE_URL",
  },
  gemini: {
    label: "Gemini", kind: "api", format: "gemini",
    defaultBaseUrl: "https://generativelanguage.googleapis.com/v1beta",
    envKey: "GEMINI_API_KEY", envModel: "GEMINI_MODEL", envBaseUrl: "GEMINI_BASE_URL",
  },
  openrouter: {
    label: "OpenRouter", kind: "api", format: "openai",
    defaultBaseUrl: "https://openrouter.ai/api/v1",
    envKey: "OPENROUTER_API_KEY", envModel: "OPENROUTER_MODEL", envBaseUrl: "OPENROUTER_BASE_URL",
  },
  custom: {
    label: "Custom provider", kind: "custom", format: "openai", defaultBaseUrl: "",
  },
  "claude-code": { label: "Claude Code", kind: "cli", defaultCommand: "claude" },
  codex: { label: "Codex", kind: "cli", defaultCommand: "codex" },
  opencode: { label: "OpenCode", kind: "cli", defaultCommand: "opencode" },
  hermes: {
    // Hermes Agent's own API server: an OpenAI-compatible endpoint the
    // gateway serves once API_SERVER_ENABLED=true (default 127.0.0.1:8642,
    // bearer = API_SERVER_KEY, model "hermes-agent").
    label: "Hermes Agent", kind: "external", format: "openai",
    defaultBaseUrl: "http://127.0.0.1:8642/v1", defaultModel: "hermes-agent",
  },
  openclaw: {
    // OpenClaw Gateway's OpenAI-compatible HTTP API, off by default:
    // gateway.http.endpoints.chatCompletions.enabled, same port as the
    // gateway (18789), bearer = gateway token, model picks the agent.
    label: "OpenClaw", kind: "external", format: "openai",
    defaultBaseUrl: "http://127.0.0.1:18789/v1", defaultModel: "openclaw/default",
  },
  openbot: {
    // OpenBot's Local scripts API: per-agent opt-in, loopback server whose
    // url + token OpenBot writes into <userData>/automation/ at each start.
    // mexoffice reads those files at call time and stores no token.
    label: "OpenBot", kind: "openbot",
  },
  generic: {
    label: "Adapter generik", kind: "custom", format: "openai", defaultBaseUrl: "",
  },
};

const PERMISSION_MODES = new Set(["tanya-semua", "tanya-berbahaya", "bebas"]);
const LIBRARY_IDS = new Set([
  "robot-muse", "character-1", "character-2", "character-3",
  "character-4", "character-5", "character-6", "character-7",
]);
const NOTE_COLORS = new Set(["kuning", "pink", "hijau", "biru", "oranye"]);
const HAIR_STYLES = new Set(["short", "spiky", "long", "bun", "curly", "bob", "hijab"]);
const ACCESSORIES = new Set(["none", "glasses", "cap", "headphones"]);
const WORSHIP = new Set(["masjid", "gereja", "klenteng", "pura", "vihara", "tenang"]);
const PRAYER_CITIES = new Set([
  "jakarta", "bandung", "semarang", "yogyakarta", "surabaya",
  "medan", "denpasar", "makassar", "balikpapan", "jayapura",
]);

/**
 * Skill contoh generik yang aman: hanya instruksi dan alat kantor biasa,
 * tanpa nama orang, tanpa jobdesk bawaan, dan tanpa alat MCP. Pemilik
 * kantor memasangnya ke karyawan yang ia pilih, atau membuat skill
 * sendiri. Skill contoh tidak tersimpan di data dan tidak bisa diedit;
 * salin idenya ke skill sendiri kalau mau diubah.
 */
const EXAMPLE_SKILLS = [
  {
    id: "contoh-riset",
    name: "Riset rapi",
    description: "Memisahkan fakta, dugaan, dan yang belum diketahui.",
    instructions:
      "Pisahkan fakta yang terverifikasi dari dugaan dan hal yang belum diketahui. Sebutkan dari mana tiap klaim penting berasal — file yang kamu baca, alat yang mengembalikannya, atau bahan dari pemilik kantor. Jangan pernah mengarang sumber, angka, tanggal, atau URL; kalau buktinya belum ada, katakan belum ada dan sebutkan apa yang perlu diperiksa. Tutup dengan ringkasan pendek yang bisa langsung dipakai.",
    tools: ["list_files", "read_file"],
    example: true,
  },
  {
    id: "contoh-tulisan",
    name: "Tulisan & naskah",
    description: "Tulisan yang jelas, satu ide per bagian, siap dibaca.",
    instructions:
      "Tulis untuk pembaca yang sibuk: kalimat pertama langsung ke inti, satu ide per bagian, bahasa konkret tanpa hiasan kosong. Ikuti bahasa dan panjang yang diminta; kalau tidak disebut, tanyakan lewat hasilmu apa yang kamu asumsikan. Periksa ulang nama, angka, dan janji di tulisanmu — jangan menambah fakta yang tidak diberikan. Serahkan tulisan jadinya, bukan rencana tulisan.",
    tools: ["read_file", "write_file"],
    example: true,
  },
  {
    id: "contoh-coding",
    name: "Coding hati-hati",
    description: "Baca dulu, ubah sekecil mungkin, lalu buktikan jalan.",
    instructions:
      "Baca file yang relevan sebelum mengubah apa pun, dan buat perubahan sekecil mungkin yang menyelesaikan tugasnya. Jangan mengganti gaya atau struktur yang tidak diminta. Setelah mengubah, jalankan pemeriksaan yang tersedia lewat alat terminal bila diizinkan, dan laporkan hasil aslinya — termasuk kalau gagal. Jangan menghapus file atau memasang paket tanpa alasan yang jelas di tugasnya.",
    tools: ["list_files", "read_file", "write_file", "run_command"],
    example: true,
  },
  {
    id: "contoh-admin",
    name: "Administrasi & checklist",
    description: "Checklist, tindak lanjut, dan catatan yang tidak ada yang hilang.",
    instructions:
      "Ubah pekerjaan jadi checklist yang urut: apa, siapa, dan apa tandanya selesai. Tandai yang menunggu orang lain dan yang berisiko telat. Jangan mengarang tanggal, nama, atau status yang tidak ada di bahanmu; kosongkan dan tandai \"belum diisi\" supaya pemilik kantor yang melengkapi. Akhiri dengan tiga langkah berikutnya yang paling penting.",
    tools: ["list_files", "read_file", "write_file"],
    example: true,
  },
];

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const emptyData = () => ({
  version: 3,
  profile: null,
  employees: [],
  notes: [],
  tasks: [],
  meetings: [],
  /** Skill buatan pemilik kantor; skill contoh ada di EXAMPLE_SKILLS. */
  skills: [],
  officeMemory: "",
  counters: { note: 1, task: 1, meeting: 1 },
});

const emptyBrain = () => ({
  apiKey: "", model: "", baseUrl: "", format: "openai",
  command: "", agentId: "", automationDir: "",
});

const emptyConfig = () => ({
  version: 3,
  mainHarness: "openai",
  permissionMode: "tanya-semua",
  workspaceRoot: "",
  brains: Object.fromEntries(Object.keys(BRAINS).map((id) => [id, emptyBrain()])),
  /**
   * Server MCP milik kantor, termasuk token / env / header-nya. Tinggal
   * di config.json (0600, .gitignore) bersama kunci harness, dan nilai
   * rahasianya tidak pernah dikirim balik ke browser.
   */
  mcpServers: [],
});

async function readJson(file, fallback) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    if (error?.code === "ENOENT") return fallback();
    if (error instanceof SyntaxError) {
      throw new Error(`File lokal rusak dan tidak bisa dibaca: ${file}`);
    }
    throw error;
  }
}

async function writeJson(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.tmp-${process.pid}-${Date.now()}`;
  await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, {
    encoding: "utf8",
    mode: 0o600,
  });
  await rename(temporary, file);
}

function normalizeData(raw) {
  const data = { ...emptyData(), ...(raw && typeof raw === "object" ? raw : {}) };
  data.version = 3;
  data.employees = (Array.isArray(data.employees) ? data.employees : [])
    .slice(0, MAX_EMPLOYEES)
    .map((employee) => ({
      harnessId: null, permissionMode: null, memory: "", workspace: "",
      ...employee,
      skillIds: Array.isArray(employee.skillIds) ? employee.skillIds.filter((id) => typeof id === "string") : [],
      mcpTools: Array.isArray(employee.mcpTools) ? employee.mcpTools.filter((id) => typeof id === "string") : [],
    }));
  data.notes = Array.isArray(data.notes) ? data.notes : [];
  // Tugas v0.2 adalah akar pohonnya sendiri: tanpa induk, tingkat 0.
  data.tasks = (Array.isArray(data.tasks) ? data.tasks : []).map((task) => ({
    parentTaskId: null, rootTaskId: task?.id ?? null, depth: 0,
    chain: task?.npcId ? [task.npcId] : [], delegatedBy: null,
    source: "pemilik", meetingId: null, playerName: "Pemilik",
    ...task,
  }));
  data.meetings = Array.isArray(data.meetings) ? data.meetings : [];
  data.skills = (Array.isArray(data.skills) ? data.skills : [])
    .filter((skill) => skill && typeof skill.id === "string")
    .slice(0, MAX_SKILLS)
    .map((skill) => ({
      name: "", description: "", instructions: "", ...skill,
      tools: Array.isArray(skill.tools) ? skill.tools.filter((id) => typeof id === "string") : [],
      example: false,
    }));
  data.officeMemory = typeof data.officeMemory === "string" ? data.officeMemory : "";
  data.counters = { note: 1, task: 1, meeting: 1, ...(data.counters || {}) };
  for (const [kind, rows] of [
    ["note", data.notes], ["task", data.tasks], ["meeting", data.meetings],
  ]) {
    const highest = rows.reduce((max, row) => Math.max(max, Number(row?.id) || 0), 0);
    data.counters[kind] = Math.max(Number(data.counters[kind]) || 1, highest + 1);
  }
  return data;
}

function normalizeConfig(raw) {
  const base = emptyConfig();
  const source = raw && typeof raw === "object" ? raw : {};
  // v0.1 kept four providers and one active provider; that provider
  // becomes the office's main harness and its keys carry over.
  const legacy = source.providers && typeof source.providers === "object" ? source.providers : {};
  const config = { ...base, ...source };
  delete config.providers;
  delete config.activeProvider;
  config.version = 3;
  if (!BRAINS[config.mainHarness]) {
    config.mainHarness = BRAINS[source.activeProvider] ? source.activeProvider : "openai";
  }
  if (!PERMISSION_MODES.has(config.permissionMode)) config.permissionMode = "tanya-semua";
  config.workspaceRoot = typeof config.workspaceRoot === "string" ? config.workspaceRoot : "";
  config.brains = { ...base.brains };
  for (const id of Object.keys(BRAINS)) {
    config.brains[id] = {
      ...emptyBrain(),
      ...(legacy[id] && typeof legacy[id] === "object" ? legacy[id] : {}),
      ...(source.brains?.[id] && typeof source.brains[id] === "object" ? source.brains[id] : {}),
    };
    if (!["openai", "anthropic"].includes(config.brains[id].format)) {
      config.brains[id].format = "openai";
    }
  }
  config.mcpServers = (Array.isArray(source.mcpServers) ? source.mcpServers : [])
    .filter((server) => server && typeof server.id === "string")
    .slice(0, MAX_MCP_SERVERS)
    .map((server) => ({
      name: server.id, transport: "stdio", command: "", url: "", token: "",
      lastError: "", tools: [], createdAt: "", updatedAt: "",
      ...server,
      args: Array.isArray(server.args) ? server.args.map((item) => String(item)) : [],
      env: server.env && typeof server.env === "object" && !Array.isArray(server.env) ? server.env : {},
      headers: server.headers && typeof server.headers === "object" && !Array.isArray(server.headers) ? server.headers : {},
      tools: Array.isArray(server.tools) ? server.tools.filter((tool) => tool && typeof tool.name === "string") : [],
    }));
  return config;
}

await mkdir(DATA_DIR, { recursive: true });
let data = normalizeData(await readJson(DATA_FILE, emptyData));
let config = normalizeConfig(await readJson(CONFIG_FILE, emptyConfig));

// A brain call cannot survive the local server stopping, and neither can
// a permission card somebody was waiting on. Say so plainly. Tasks still
// in the queue never started, so they simply run when the office is back.
let interrupted = false;
for (const task of data.tasks) {
  if (task.status === "dikerjakan") {
    task.status = "gagal";
    task.result = "Server lokal berhenti sebelum tugasnya selesai. Kasih tugasnya lagi ya.";
    task.completedAt = new Date().toISOString();
    interrupted = true;
  }
}
if (interrupted) await writeJson(DATA_FILE, data);

let queue = Promise.resolve();
function queued(work) {
  const run = queue.then(work, work);
  queue = run.catch(() => undefined);
  return run;
}
function mutateData(work) {
  return queued(async () => {
    const result = work(data);
    await writeJson(DATA_FILE, data);
    return result;
  });
}
function mutateConfig(work) {
  return queued(async () => {
    const result = work(config);
    await writeJson(CONFIG_FILE, config);
    return result;
  });
}

function isObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function cleanString(value, field, { min = 0, max = 1000 } = {}) {
  if (typeof value !== "string") throw new HttpError(400, `${field} harus berupa teks.`);
  const cleaned = value.trim();
  if (cleaned.length < min) throw new HttpError(400, `${field} belum diisi.`);
  if (cleaned.length > max) {
    throw new HttpError(400, `${field} terlalu panjang. Maksimal ${max} karakter.`);
  }
  return cleaned;
}

function choice(value, allowed, field) {
  if (!allowed.has(value)) throw new HttpError(400, `${field} tidak dikenal.`);
  return value;
}

function hexColor(value, field) {
  const cleaned = cleanString(value, field, { min: 7, max: 7 });
  if (!/^#[0-9a-fA-F]{6}$/.test(cleaned)) throw new HttpError(400, `${field} harus warna hex.`);
  return cleaned;
}

function imageDataUrl(value, field = "Gambar karakter") {
  if (typeof value !== "string" || !value) throw new HttpError(400, `${field} belum dipilih.`);
  if (value.length > MAX_IMAGE_DATA_URL) {
    throw new HttpError(400, `${field} terlalu besar. Pakai gambar yang lebih kecil ya.`);
  }
  if (!/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(value)) {
    throw new HttpError(400, `${field} harus PNG, JPG, WebP, atau GIF.`);
  }
  return value;
}

function validateProfile(raw) {
  if (!isObject(raw)) throw new HttpError(400, "Profil tidak valid.");
  const profile = {
    displayName: cleanString(raw.displayName, "Nama karakter", { min: 1, max: 40 }),
    officeName: cleanString(raw.officeName, "Nama kantor", { min: 1, max: 60 }),
    status: cleanString(raw.status ?? "", "Status", { max: 80 }),
    skin: hexColor(raw.skin, "Warna kulit"),
    hairStyle: choice(raw.hairStyle, HAIR_STYLES, "Gaya rambut"),
    hairColor: hexColor(raw.hairColor, "Warna rambut"),
    shirt: hexColor(raw.shirt, "Warna baju"),
    pants: hexColor(raw.pants, "Warna celana"),
    accessory: choice(raw.accessory, ACCESSORIES, "Aksesori"),
    worship: choice(raw.worship, WORSHIP, "Tempat ibadah"),
    prayerCity: choice(raw.prayerCity, PRAYER_CITIES, "Kota jadwal sholat"),
  };
  if (raw.imageUrl) profile.imageUrl = imageDataUrl(raw.imageUrl, "Gambar karaktermu");
  return profile;
}

function validateEmployee(raw) {
  if (!isObject(raw)) throw new HttpError(400, "Data karyawan tidak valid.");
  const character = raw.character;
  if (!isObject(character)) throw new HttpError(400, "Karakternya belum dipilih.");
  let cleanCharacter;
  if (character.type === "library") {
    if (!LIBRARY_IDS.has(character.id)) throw new HttpError(400, "Karakter pustaka tidak dikenal.");
    cleanCharacter = { type: "library", id: character.id };
  } else if (character.type === "upload") {
    cleanCharacter = { type: "upload", imageDataUrl: imageDataUrl(character.imageDataUrl) };
  } else {
    throw new HttpError(400, "Pilih karakter dari pustaka atau upload gambar sendiri.");
  }
  const harnessId = raw.harnessId ?? null;
  if (harnessId !== null && !BRAINS[harnessId]) {
    throw new HttpError(400, "Harness karyawan tidak dikenal.");
  }
  const permissionMode = raw.permissionMode ?? null;
  if (permissionMode !== null && !PERMISSION_MODES.has(permissionMode)) {
    throw new HttpError(400, "Mode izin karyawan tidak dikenal.");
  }
  return {
    name: cleanString(raw.name, "Nama karyawan", { min: 1, max: 40 }),
    role: cleanString(raw.role ?? "", "Jabatan", { max: 60 }) || "Karyawan",
    jobdesk: cleanString(raw.jobdesk, "Jobdesk", { min: 3, max: 2000 }),
    character: cleanCharacter,
    // null = ikuti harness utama / izin kantor, jadi karyawan baru
    // langsung jalan dan ikut berubah kalau harness utama diganti.
    harnessId,
    permissionMode,
    memory: cleanString(raw.memory ?? "", "Memori karyawan", { max: MAX_MEMORY }),
    workspace: cleanString(raw.workspace ?? "", "Folder kerja", { max: 500 }),
    // Skill dan alat MCP yang dipasangkan pemilik kantor ke karyawan ini.
    // Id yang sudah tidak ada (skill dihapus, alat hilang setelah refresh)
    // dibuang, bukan membuat editornya macet.
    skillIds: cleanIdList(raw.skillIds, new Set(allSkills().map((skill) => skill.id))),
    mcpTools: cleanIdList(raw.mcpTools, new Set(mcpCatalog().map((tool) => tool.key))),
  };
}

/** A list of ids from the browser, kept to the ones that really exist. */
function cleanIdList(value, allowed) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id) => typeof id === "string" && allowed.has(id)))];
}

/* ------------------------------------------------------------------ */
/* Harness: satu otak utama kantor, bisa diganti per karyawan          */
/* ------------------------------------------------------------------ */

function envApiKey(id) {
  if (id === "gemini") return process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "";
  const key = BRAINS[id]?.envKey;
  return key ? process.env[key] || "" : "";
}

function validateBaseUrl(value, fallback = "") {
  const raw = String(value || "").trim() || fallback;
  if (!raw) return "";
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new HttpError(400, "Base URL tidak valid.");
  }
  const local = ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && local)) {
    throw new HttpError(400, "Base URL harus HTTPS, kecuali server lokal di localhost.");
  }
  if (url.username || url.password) {
    throw new HttpError(400, "Jangan taruh username atau password di base URL.");
  }
  url.hash = "";
  return url.toString().replace(/\/$/, "");
}

function effectiveBrain(id, draft = {}) {
  const definition = BRAINS[id];
  if (!definition) throw new HttpError(400, "Harness tidak dikenal.");
  const saved = config.brains[id] || emptyBrain();
  const pick = (field, fallback = "") =>
    Object.hasOwn(draft, field) ? String(draft[field] ?? "").trim() : saved[field] || fallback;
  const draftKey = typeof draft.apiKey === "string" ? draft.apiKey.trim() : "";
  const apiKey = draftKey || saved.apiKey || envApiKey(id);
  return {
    id,
    label: definition.label,
    kind: definition.kind,
    format: definition.kind === "custom"
      ? (["openai", "anthropic"].includes(pick("format", "openai")) ? pick("format", "openai") : "openai")
      : definition.format || "openai",
    apiKey,
    apiKeySource: draftKey || saved.apiKey ? "file" : envApiKey(id) ? "env" : null,
    model: pick("model", (definition.envModel && process.env[definition.envModel]) || definition.defaultModel || ""),
    baseUrl: validateBaseUrl(
      pick("baseUrl", (definition.envBaseUrl && process.env[definition.envBaseUrl]) || ""),
      definition.defaultBaseUrl || "",
    ),
    command: pick("command", definition.defaultCommand || ""),
    agentId: pick("agentId"),
    automationDir: pick("automationDir"),
  };
}

/** What is still missing before this brain can be called, or "". */
function brainMissing(brain) {
  if (brain.kind === "cli") return brain.command ? "" : "perintah CLI-nya";
  if (brain.kind === "openbot") return brain.agentId ? "" : "nama atau id agent OpenBot-nya";
  if (!brain.baseUrl) return "base URL-nya";
  if (!brain.model) return "nama modelnya";
  if (brain.kind === "api" && !brain.apiKey) return "API key-nya";
  return "";
}

function requireBrain(id, draft = {}) {
  const brain = effectiveBrain(id, draft);
  const missing = brainMissing(brain);
  if (missing) {
    throw new HttpError(
      400,
      `${brain.label} belum lengkap: ${missing} belum diisi. Buka tombol Harness, lengkapi, lalu tes koneksi.`,
    );
  }
  return brain;
}

function harnessStatus() {
  const main = effectiveBrain(config.mainHarness);
  return {
    mainHarness: main.id,
    label: main.label,
    model: main.kind === "cli" ? main.command : main.kind === "openbot" ? main.agentId : main.model,
    configured: !brainMissing(main),
    permissionMode: config.permissionMode,
  };
}

function harnessSettings() {
  return {
    mainHarness: config.mainHarness,
    permissionMode: config.permissionMode,
    workspaceRoot: config.workspaceRoot,
    officeMemory: data.officeMemory,
    brains: Object.fromEntries(
      Object.keys(BRAINS).map((id) => {
        const brain = effectiveBrain(id);
        // API keys and tokens never go back to the browser.
        return [id, {
          id, label: brain.label, kind: brain.kind, format: brain.format,
          model: brain.model, baseUrl: brain.baseUrl, command: brain.command,
          agentId: brain.agentId, automationDir: brain.automationDir,
          hasApiKey: Boolean(brain.apiKey), apiKeySource: brain.apiKeySource,
          configured: !brainMissing(brain),
        }];
      }),
    ),
  };
}

function brainIdFor(employee) {
  return employee?.harnessId && BRAINS[employee.harnessId]
    ? employee.harnessId
    : config.mainHarness;
}

function workspaceRootDir() {
  return config.workspaceRoot
    ? path.resolve(ROOT, config.workspaceRoot)
    : path.join(DATA_DIR, "workspace");
}

function workspaceFor(employee) {
  if (employee?.workspace) return path.resolve(ROOT, employee.workspace);
  return path.join(workspaceRootDir(), employee?.id || "kantor");
}

function redact(text, secret) {
  let safe = String(text || "").slice(0, 800);
  if (secret) safe = safe.split(secret).join("[kunci disembunyikan]");
  return safe.replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer [disembunyikan]");
}

async function fetchJson(url, options, brain) {
  const response = await fetch(url, options);
  const text = await response.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }
  if (!response.ok) {
    const raw =
      body?.error?.message ||
      (typeof body?.error === "string" ? body.error : "") ||
      body?.message || text || response.statusText;
    throw new HttpError(
      response.status >= 400 && response.status < 500 ? 400 : 502,
      `${brain.label} menolak permintaan (${response.status}): ${redact(raw, brain.apiKey)}`,
    );
  }
  return body;
}

function textFromContent(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content
    .map((part) => {
      if (typeof part === "string") return part;
      if (typeof part?.text === "string") return part.text;
      if (typeof part?.content === "string") return part.content;
      return "";
    })
    .join("");
}

async function callHttpBrain(brain, { system, messages, maxTokens, signal }) {
  if (brain.format === "anthropic") {
    const endpoint = brain.baseUrl.endsWith("/messages")
      ? brain.baseUrl
      : `${brain.baseUrl}/messages`;
    const body = await fetchJson(endpoint, {
      method: "POST",
      signal,
      headers: {
        ...(brain.apiKey ? { "x-api-key": brain.apiKey } : {}),
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model: brain.model, max_tokens: maxTokens, system, messages }),
    }, brain);
    return textFromContent(body?.content);
  }
  if (brain.format === "gemini") {
    const modelPath = brain.model.startsWith("models/") ? brain.model : `models/${brain.model}`;
    const encoded = modelPath.split("/").map(encodeURIComponent).join("/");
    const endpoint = brain.baseUrl.includes(":generateContent")
      ? brain.baseUrl
      : `${brain.baseUrl}/${encoded}:generateContent`;
    const body = await fetchJson(endpoint, {
      method: "POST",
      signal,
      headers: { "x-goog-api-key": brain.apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map((message) => ({
          role: message.role === "assistant" ? "model" : "user",
          parts: [{ text: message.content }],
        })),
        generationConfig: { maxOutputTokens: maxTokens },
      }),
    }, brain);
    return textFromContent(body?.candidates?.[0]?.content?.parts);
  }
  // OpenAI-compatible: OpenAI, OpenRouter, custom, Hermes, OpenClaw, generik.
  const endpoint = brain.baseUrl.endsWith("/chat/completions")
    ? brain.baseUrl
    : `${brain.baseUrl}/chat/completions`;
  const body = await fetchJson(endpoint, {
    method: "POST",
    signal,
    headers: {
      ...(brain.apiKey ? { Authorization: `Bearer ${brain.apiKey}` } : {}),
      "Content-Type": "application/json",
      ...(brain.id === "openrouter" ? { "X-Title": "mexoffice" } : {}),
    },
    body: JSON.stringify({
      model: brain.model,
      messages: [{ role: "system", content: system }, ...messages],
    }),
  }, brain);
  return textFromContent(body?.choices?.[0]?.message?.content);
}

/** One flat prompt for brains that take text, not a message array. */
function flattenPrompt(system, messages) {
  return [
    system,
    "",
    ...messages.map((message) =>
      message.role === "assistant" ? `Jawabanmu sebelumnya:\n${message.content}` : message.content,
    ),
  ].join("\n\n");
}

function runProcess(command, args, { cwd, input = "", timeoutMs = 120_000 } = {}) {
  return new Promise((resolve) => {
    let child;
    try {
      child = spawn(command, args, {
        cwd,
        env: process.env,
        // Prompt selalu lewat stdin, jadi argumennya cuma flag dan nama
        // model dari pengaturan pengguna sendiri.
        shell: process.platform === "win32",
        windowsHide: true,
      });
    } catch (error) {
      resolve({ code: null, stdout: "", stderr: "", error });
      return;
    }
    let stdout = "";
    let stderr = "";
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };
    const timer = setTimeout(() => {
      child.kill("SIGTERM");
      setTimeout(() => child.kill("SIGKILL"), 3000).unref?.();
      finish({ code: null, stdout, stderr, timedOut: true });
    }, timeoutMs);
    child.stdout?.on("data", (chunk) => { stdout = (stdout + chunk).slice(-1_000_000); });
    child.stderr?.on("data", (chunk) => { stderr = (stderr + chunk).slice(-200_000); });
    child.on("error", (error) => finish({ code: null, stdout, stderr, error }));
    child.on("close", (code) => finish({ code, stdout, stderr }));
    child.stdin?.on("error", () => undefined);
    child.stdin?.end(input);
  });
}

function cliArgs(brain) {
  // Flag paling ketat yang stabil di tiap CLI, supaya aksi file/terminal
  // lewat alat mexoffice yang ada kartu izinnya:
  // - Claude Code dontAsk: alat yang butuh izin ditolak, bukan dijalankan.
  // - Codex read-only sandbox.
  // - OpenCode agent plan: edit ditolak.
  if (brain.id === "claude-code") {
    return ["-p", "--permission-mode", "dontAsk", ...(brain.model ? ["--model", brain.model] : [])];
  }
  if (brain.id === "codex") {
    return [
      "exec", "--sandbox", "read-only", "--skip-git-repo-check",
      ...(brain.model ? ["-m", brain.model] : []), "-",
    ];
  }
  return ["run", "--agent", "plan", ...(brain.model ? ["-m", brain.model] : [])];
}

async function callCliBrain(brain, { system, messages, timeoutMs, cwd }) {
  await mkdir(cwd, { recursive: true });
  const result = await runProcess(brain.command, cliArgs(brain), {
    cwd,
    input: flattenPrompt(system, messages),
    timeoutMs,
  });
  if (result.error?.code === "ENOENT") {
    throw new HttpError(400, `${brain.label} tidak ketemu di komputer ini (perintah "${brain.command}"). Pasang dan login dulu di CLI-nya, atau ganti perintahnya di tombol Harness.`);
  }
  if (result.timedOut) {
    throw new HttpError(504, `${brain.label} terlalu lama menjawab. Coba lagi, atau pecah tugasnya jadi lebih kecil.`);
  }
  if (result.code !== 0) {
    throw new HttpError(502, `${brain.label} berhenti dengan kode ${result.code}: ${redact(result.stderr || result.stdout, brain.apiKey) || "tanpa pesan"}. Cek login CLI-nya di terminal.`);
  }
  return result.stdout;
}

function openBotAutomationDir(brain) {
  if (brain.automationDir) return path.resolve(ROOT, brain.automationDir);
  if (process.env.OPENBOT_AUTOMATION_DIR) return process.env.OPENBOT_AUTOMATION_DIR;
  const userData =
    process.platform === "darwin"
      ? path.join(os.homedir(), "Library", "Application Support", "OpenBot")
      : process.platform === "win32"
        ? path.join(process.env.APPDATA || os.homedir(), "OpenBot")
        : path.join(os.homedir(), ".config", "OpenBot");
  return path.join(userData, "automation");
}

async function openBotSession(brain) {
  const dir = openBotAutomationDir(brain);
  let url;
  let token;
  try {
    url = (await readFile(path.join(dir, "url"), "utf8")).trim().replace(/\/$/, "");
    token = (await readFile(path.join(dir, "token"), "utf8")).trim();
  } catch {
    throw new HttpError(400, "OpenBot belum bisa dihubungi: pastikan OpenBot jalan dan Local scripts dinyalakan untuk agent-nya (pengaturan agent → Permissions).");
  }
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  const safeBrain = { ...brain, apiKey: token };
  const agents = await fetchJson(`${url}/v1/agents`, { headers }, safeBrain);
  const wanted = brain.agentId.toLowerCase();
  const agent = (Array.isArray(agents) ? agents : []).find(
    (candidate) => candidate.id === brain.agentId || String(candidate.name || "").toLowerCase() === wanted,
  );
  if (!agent) {
    throw new HttpError(400, `Agent OpenBot "${brain.agentId}" tidak ketemu di antara agent yang Local scripts-nya menyala. Cek nama/id-nya di tombol Harness.`);
  }
  return { url, headers, agent, safeBrain };
}

async function callOpenBot(brain, { system, messages, timeoutMs }) {
  const { url, headers, agent, safeBrain } = await openBotSession(brain);
  const receipt = await fetchJson(`${url}/v1/agents/${encodeURIComponent(agent.id)}/messages`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      text: flattenPrompt(system, messages),
      clientMessageId: `mexoffice-${randomUUID()}`,
    }),
  }, safeBrain);
  const deliveryId = receipt?.deliveries?.[0]?.id;
  if (!deliveryId) throw new HttpError(502, "OpenBot menerima pesan tanpa id pengiriman. Coba lagi ya.");
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const delivery = await fetchJson(
      `${url}/v1/agents/${encodeURIComponent(agent.id)}/deliveries/${encodeURIComponent(deliveryId)}`,
      { headers },
      safeBrain,
    );
    if (delivery?.status === "completed") return delivery.answer || "";
    if (["failed", "interrupted", "cancelled"].includes(delivery?.status)) {
      throw new HttpError(502, `OpenBot ${delivery.status}: ${redact(delivery.error || "tanpa pesan", safeBrain.apiKey)}`);
    }
  }
  throw new HttpError(504, "OpenBot terlalu lama menjawab. Agent-nya mungkin masih kerja di OpenBot; cek di sana, lalu coba lagi.");
}

/** Ask one brain, whichever kind it is. Returns plain text. */
async function callBrain({
  brainId, draft = {}, system, messages,
  maxTokens = 1600, timeoutMs = 120_000, cwd = ROOT,
}) {
  const brain = requireBrain(brainId, draft);
  let answer = "";
  try {
    if (brain.kind === "cli") {
      answer = await callCliBrain(brain, { system, messages, timeoutMs, cwd });
    } else if (brain.kind === "openbot") {
      answer = await callOpenBot(brain, { system, messages, timeoutMs });
    } else {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        answer = await callHttpBrain(brain, { system, messages, maxTokens, signal: controller.signal });
      } finally {
        clearTimeout(timer);
      }
    }
  } catch (error) {
    if (error instanceof HttpError) throw error;
    if (error?.name === "AbortError") {
      throw new HttpError(504, `${brain.label} terlalu lama menjawab. Coba lagi sebentar ya.`);
    }
    throw new HttpError(502, `Tidak bisa menghubungi ${brain.label}. Cek apakah ia jalan, internet, dan pengaturannya. ${redact(error?.message || "", brain.apiKey)}`.trim());
  }
  const cleaned = String(answer || "").trim();
  if (!cleaned) throw new HttpError(502, `${brain.label} menjawab kosong. Cek pengaturannya lalu coba lagi.`);
  return cleaned;
}

async function testBrain(id, draft) {
  const brain = requireBrain(id, draft);
  if (brain.kind === "cli") {
    const result = await runProcess(brain.command, ["--version"], { cwd: ROOT, timeoutMs: 30_000 });
    if (result.error?.code === "ENOENT") {
      throw new HttpError(400, `${brain.label} tidak ketemu (perintah "${brain.command}"). Pasang CLI-nya dulu, atau isi path perintahnya.`);
    }
    if (result.code !== 0) {
      throw new HttpError(502, `${brain.label} ada, tapi --version berhenti dengan kode ${result.code}: ${redact(result.stderr || result.stdout, "") || "tanpa pesan"}`);
    }
    const version = (result.stdout || result.stderr).trim().split("\n")[0] || "terpasang";
    return `${brain.label} ketemu: ${version}. Pastikan CLI-nya sudah login di terminal sebelum karyawan mulai kerja.`;
  }
  if (brain.kind === "openbot") {
    const { agent } = await openBotSession(brain);
    return `OpenBot tersambung, agent "${agent.name || agent.id}" siap menerima tugas.`;
  }
  await callBrain({
    brainId: id, draft,
    system: "Kamu sedang dites oleh mexoffice. Balas sangat singkat.",
    messages: [{ role: "user", content: "Balas hanya: OK" }],
    maxTokens: 128, timeoutMs: 60_000,
  });
  return `${brain.label} tersambung dengan model ${brain.model}.`;
}

/* ------------------------------------------------------------------ */
/* Alat mexoffice + kartu izin                                         */
/*                                                                     */
/* Tiga tingkat aksi:                                                  */
/* - biasa:    baca file / lihat folder di folder kerja                */
/* - berisiko: tulis file, jalankan perintah terminal                  */
/* - kritis:   hapus file, perintah merusak, keluar folder kerja,      */
/*             kirim data ke luar, install, push, mengeluarkan biaya   */
/*                                                                     */
/* Mode izin (kantor, bisa diganti per karyawan):                      */
/* - tanya-semua:     semua aksi minta izin (bawaan)                   */
/* - tanya-berbahaya: berisiko + kritis minta izin, baca bebas         */
/* - bebas:           jalan sendiri                                    */
/* Kritis SELALU minta izin, apa pun modenya. Tidak ada saklar untuk   */
/* mematikannya.                                                       */
/* ------------------------------------------------------------------ */

const TOOL_NAMES = new Set(["list_files", "read_file", "write_file", "delete_file", "run_command"]);
const pendingApprovals = new Map();

function approvalList() {
  return [...pendingApprovals.values()].map(({ resolve, timer, ...card }) => card);
}

function parseToolRequest(text) {
  const match = String(text).match(/```mexoffice-tool\s*([\s\S]*?)```/);
  if (!match) return null;
  let parsed;
  try {
    parsed = JSON.parse(match[1].trim());
  } catch {
    return { error: "Blok mexoffice-tool bukan JSON valid. Kirim satu blok JSON persis seperti contoh." };
  }
  if (!isObject(parsed) || typeof parsed.tool !== "string" || !parsed.tool.trim()) {
    return { error: "Blok mexoffice-tool harus menyebut satu alat di field tool." };
  }
  return {
    tool: parsed.tool,
    args: isObject(parsed.args) ? parsed.args : {},
    reason: typeof parsed.reason === "string" ? parsed.reason.slice(0, 400) : "",
  };
}

function resolveWorkPath(employee, rawPath) {
  const workspace = workspaceFor(employee);
  const abs = path.resolve(workspace, String(rawPath || "."));
  const inside = abs === workspace || abs.startsWith(`${workspace}${path.sep}`);
  return { abs, inside, workspace };
}

function commandParts(args) {
  let command = String(args.command || "").trim();
  let list = Array.isArray(args.args) ? args.args.map((item) => String(item)) : [];
  if (!list.length && /\s/.test(command)) {
    const parts = command.split(/\s+/).filter(Boolean);
    command = parts[0] || "";
    list = parts.slice(1);
  }
  return { command, list };
}

/** Why a terminal command is critical, or "" when it is only berisiko. */
function criticalCommandReason(employee, command, list) {
  const base = path.basename(command).toLowerCase().replace(/\.(exe|cmd|bat|ps1)$/, "");
  const joined = [base, ...list].join(" ").toLowerCase();
  const first = String(list[0] || "").toLowerCase();
  if (["rm", "rmdir", "del", "erase", "shred", "dd", "mkfs", "format", "diskpart",
       "shutdown", "reboot", "poweroff", "halt", "kill", "killall", "sudo", "doas",
       "chmod", "chown", "takeown", "icacls", "reg", "sfc", "dism"].includes(base)) {
    return "perintah terminal merusak atau mengubah sistem";
  }
  if (["bash", "sh", "zsh", "fish", "powershell", "pwsh", "cmd"].includes(base)) {
    return "shell bebas bisa melakukan apa saja";
  }
  if (["node", "python", "python3", "ruby", "perl", "php"].includes(base) &&
      list.some((item) => ["-e", "-c", "--eval"].includes(item))) {
    return "kode bebas dari terminal";
  }
  if (["curl", "wget", "ssh", "scp", "sftp", "rsync", "ftp", "nc", "ncat", "telnet", "gh"].includes(base)) {
    return "menghubungi atau mengirim data ke luar";
  }
  if (/https?:\/\//.test(joined)) return "menghubungi alamat di luar komputer ini";
  if (["apt", "apt-get", "dnf", "yum", "pacman", "choco", "winget", "scoop"].includes(base)) {
    return "install atau mengubah paket sistem";
  }
  if (["npm", "pnpm", "yarn", "bun"].includes(base) &&
      ["install", "i", "add", "dlx", "create", "publish", "update", "upgrade", "remove", "uninstall"].includes(first)) {
    return first === "publish" ? "menerbitkan paket ke luar" : "install atau mengubah paket";
  }
  if (["pip", "pip3", "uv", "cargo", "gem", "go", "brew", "composer"].includes(base) &&
      ["install", "add", "update", "upgrade", "publish", "get", "require"].includes(first)) {
    return "install atau mengubah paket";
  }
  if (base === "npx" || base === "bunx") return "mengunduh dan menjalankan paket dari luar";
  if (base === "git" && ["push", "pull", "fetch", "clone", "remote"].includes(first)) {
    return first === "push" ? "push ke GitHub/remote" : "menghubungi remote git";
  }
  if (base === "git" && ["reset", "clean", "checkout", "restore", "rebase"].includes(first) &&
      /--hard|-fd|-f\b|--force/.test(joined)) {
    return "perintah git yang bisa menghapus pekerjaan";
  }
  if (["aws", "gcloud", "az", "terraform", "pulumi", "kubectl", "vercel", "netlify",
       "fly", "flyctl", "railway", "heroku", "stripe"].includes(base)) {
    return "layanan cloud/berbayar yang bisa mengeluarkan biaya";
  }
  if (base === "docker" && ["push", "run", "rm", "rmi", "prune", "system"].includes(first)) {
    return "aksi docker yang mengubah atau mengirim sesuatu";
  }
  for (const item of list) {
    if (item.startsWith("-")) continue;
    if (path.isAbsolute(item) || item.split(/[\\/]/).includes("..")) {
      const { inside } = resolveWorkPath(employee, item);
      if (!inside) return "menyentuh path di luar folder kerja";
    }
  }
  return "";
}

/** Classify one tool request and write the exact action for the card. */
function describeAction(employee, request) {
  const { tool, args } = request;
  if (tool === "run_command") {
    const { command, list } = commandParts(args);
    if (!command) return { error: "Perintahnya kosong." };
    const critical = criticalCommandReason(employee, command, list);
    return {
      level: critical ? "kritis" : "berisiko",
      criticalReason: critical,
      title: "Jalankan perintah terminal",
      detail: `$ ${[command, ...list].join(" ")}\n\nDi folder: ${workspaceFor(employee)}`,
      run: { command, list },
    };
  }
  const rawPath = String(args.path || (tool === "list_files" ? "." : "")).trim();
  if (!rawPath) return { error: "Path-nya kosong." };
  const { abs, inside } = resolveWorkPath(employee, rawPath);
  const sensitive = /(^|[\\/])(\.env(\..*)?|config\.json|.*\.(pem|key)|id_rsa.*)$/i.test(abs);
  if (tool === "delete_file") {
    return {
      level: "kritis", criticalReason: "menghapus file",
      title: "Hapus file", detail: abs, abs,
    };
  }
  if (tool === "write_file") {
    const content = typeof args.content === "string" ? args.content : "";
    if (content.length > 60_000) return { error: "Isi file terlalu besar untuk satu aksi (maksimal 60.000 karakter)." };
    const critical = !inside ? "menulis di luar folder kerja" : sensitive ? "menulis file kunci/rahasia" : "";
    return {
      level: critical ? "kritis" : "berisiko", criticalReason: critical,
      title: "Tulis file",
      detail: `${abs}\n\nIsi lengkap (${content.length} karakter):\n${content}`,
      abs, content,
    };
  }
  const critical = !inside
    ? "keluar dari folder kerja"
    : sensitive && tool === "read_file" ? "membaca file kunci/rahasia" : "";
  return {
    level: critical ? "kritis" : "biasa", criticalReason: critical,
    title: tool === "read_file" ? "Baca file" : "Lihat isi folder",
    detail: abs, abs,
  };
}

function needsApproval(employee, level) {
  if (level === "kritis") return true;
  const mode = PERMISSION_MODES.has(employee.permissionMode)
    ? employee.permissionMode
    : config.permissionMode;
  if (mode === "tanya-semua") return true;
  if (mode === "tanya-berbahaya") return level === "berisiko";
  return false;
}

/** Park the employee on a permission card until the owner answers. */
function requestApproval(taskId, employee, request, action) {
  return new Promise((resolve) => {
    const id = randomUUID();
    const timer = setTimeout(() => {
      pendingApprovals.delete(id);
      resolve({ approved: false, note: "Tidak ada jawaban dalam 30 menit, jadi aksi ini tidak dijalankan." });
    }, APPROVAL_TIMEOUT_MS);
    timer.unref?.();
    pendingApprovals.set(id, {
      id,
      taskId,
      npcId: employee.id,
      employeeName: employee.name,
      tool: request.tool,
      title: action.title,
      detail: action.detail,
      reason: request.reason || "",
      level: action.level,
      criticalReason: action.criticalReason || "",
      createdAt: new Date().toISOString(),
      resolve,
      timer,
    });
  });
}

async function executeTool(employee, request, action) {
  const { tool } = request;
  if (tool === "list_files") {
    const entries = await readdir(action.abs, { withFileTypes: true });
    const lines = entries.slice(0, 200).map((entry) =>
      entry.isDirectory() ? `${entry.name}/` : entry.name,
    );
    return lines.length ? lines.join("\n") : "(folder kosong)";
  }
  if (tool === "read_file") {
    const text = await readFile(action.abs, "utf8");
    return text.length > 60_000 ? `${text.slice(0, 60_000)}\n…(dipotong, file ${text.length} karakter)` : text;
  }
  if (tool === "write_file") {
    await mkdir(path.dirname(action.abs), { recursive: true });
    await writeFile(action.abs, action.content, "utf8");
    return `Tersimpan: ${action.abs} (${action.content.length} karakter)`;
  }
  if (tool === "delete_file") {
    const info = await stat(action.abs);
    if (!info.isFile()) throw new Error("Yang bisa dihapus lewat alat ini hanya satu file, bukan folder.");
    await unlink(action.abs);
    return `Terhapus: ${action.abs}`;
  }
  const cwd = workspaceFor(employee);
  await mkdir(cwd, { recursive: true });
  const result = await runProcess(action.run.command, action.run.list, {
    cwd, timeoutMs: 120_000,
  });
  if (result.error) throw new Error(`Perintah tidak bisa dijalankan: ${result.error.message}`);
  if (result.timedOut) throw new Error("Perintah berhenti karena lebih dari 2 menit.");
  return [
    `Kode keluar: ${result.code}`,
    result.stdout.trim() ? `stdout:\n${result.stdout.trim().slice(0, 20_000)}` : "",
    result.stderr.trim() ? `stderr:\n${result.stderr.trim().slice(0, 10_000)}` : "",
  ].filter(Boolean).join("\n\n");
}

/* ------------------------------------------------------------------ */
/* Skill & MCP                                                         */
/*                                                                     */
/* Skill adalah paket instruksi + alat yang diizinkan, dipasang per    */
/* karyawan. Alat kantor bawaan (file + terminal di folder kerja)     */
/* adalah peralatan standar semua karyawan; alat MCP hanya terlihat   */
/* karyawan yang memang dipasangi — langsung, atau lewat skill yang   */
/* ia pakai — dan server menolak alat yang tidak dipasangkan, apa pun */
/* yang diminta otak karyawan. Alat MCP melewati kartu izin yang sama:*/
/* yang dinyatakan server hanya membaca adalah aksi biasa, yang       */
/* dinyatakan tidak merusak berisiko, dan sisanya — termasuk yang     */
/* tidak dinyatakan apa-apa — kritis dan selalu minta izin.           */
/* ------------------------------------------------------------------ */

function allSkills() {
  return [...EXAMPLE_SKILLS, ...data.skills];
}

function skillsFor(employee) {
  const wanted = new Set(employee?.skillIds || []);
  return allSkills().filter((skill) => wanted.has(skill.id));
}

function mcpToolKey(serverId, toolName) {
  return `mcp:${serverId}:${toolName}`;
}

/** Why an MCP tool is biasa, berisiko, or kritis. Unknown means kritis. */
function classifyMcpTool(tool) {
  const annotations = isObject(tool.annotations) ? tool.annotations : {};
  const tokens = String(tool.name || "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const first = tokens[0] || "";
  const categories = [
    ["menghapus atau merusak", ["delete", "remove", "destroy", "drop", "purge", "erase", "hapus", "uninstall", "terminate", "kill", "wipe"]],
    ["mengirim atau menerbitkan ke luar", ["send", "email", "publish", "post", "push", "deploy", "upload", "share", "invite", "kirim", "terbit", "unggah", "bagikan"]],
    ["mengeluarkan biaya atau memindah uang", ["pay", "payment", "purchase", "buy", "checkout", "transfer", "bayar", "beli"]],
    ["menjalankan kode, perintah, atau install", ["install", "exec", "execute", "shell", "terminal", "command", "run"]],
  ];
  const hard = new Set(["delete", "destroy", "purge", "hapus", "uninstall", "deploy", "publish", "payment", "checkout", "wipe"]);
  for (const [reason, words] of categories) {
    if (words.includes(first) || tokens.some((token) => hard.has(token) && words.includes(token))) {
      return { level: "kritis", criticalReason: `alat MCP ini ${reason}` };
    }
  }
  if (annotations.destructiveHint === true) {
    return { level: "kritis", criticalReason: "server MCP menandai alat ini merusak" };
  }
  if (annotations.readOnlyHint === true) return { level: "biasa", criticalReason: "" };
  if (annotations.destructiveHint === false) return { level: "berisiko", criticalReason: "" };
  return {
    level: "kritis",
    criticalReason: "server MCP tidak menyatakan alat ini hanya membaca atau tidak merusak",
  };
}

function mcpCatalog() {
  return config.mcpServers.flatMap((server) =>
    (server.tools || []).map((tool) => ({
      key: mcpToolKey(server.id, tool.name),
      serverId: server.id,
      serverName: server.name,
      name: tool.name,
      description: tool.description || "",
      inputSchema: isObject(tool.inputSchema) ? tool.inputSchema : { type: "object" },
      annotations: isObject(tool.annotations) ? tool.annotations : {},
      ...classifyMcpTool(tool),
    })),
  );
}

/** The MCP tools this employee may see: direct ones plus their skills'. */
function mcpToolsFor(employee) {
  const wanted = new Set([
    ...(employee?.mcpTools || []),
    ...skillsFor(employee).flatMap((skill) => skill.tools || []),
  ]);
  return mcpCatalog().filter((tool) => wanted.has(tool.key));
}

function validateSkill(raw) {
  if (!isObject(raw)) throw new HttpError(400, "Skill tidak valid.");
  const allowed = new Set([...TOOL_NAMES, ...mcpCatalog().map((tool) => tool.key)]);
  return {
    name: cleanString(raw.name, "Nama skill", { min: 1, max: 60 }),
    description: cleanString(raw.description ?? "", "Keterangan skill", { max: 300 }),
    instructions: cleanString(raw.instructions, "Instruksi skill", { min: 3, max: 6000 }),
    tools: cleanIdList(raw.tools, allowed),
  };
}

function cleanStringMap(value, field) {
  if (!isObject(value)) return {};
  const entries = Object.entries(value);
  if (entries.length > 40) throw new HttpError(400, `${field} terlalu banyak. Maksimal 40 baris.`);
  const cleaned = {};
  for (const [rawKey, rawValue] of entries) {
    const key = String(rawKey).trim();
    if (!/^[A-Za-z0-9_.-]{1,120}$/.test(key)) throw new HttpError(400, `${field} "${key}" tidak valid.`);
    if (typeof rawValue !== "string" || rawValue.length > 2000) {
      throw new HttpError(400, `${field} ${key} harus teks maksimal 2.000 karakter.`);
    }
    cleaned[key] = rawValue;
  }
  return cleaned;
}

function validateMcpServer(raw) {
  if (!isObject(raw)) throw new HttpError(400, "Server MCP tidak valid.");
  const transport = choice(raw.transport, new Set(["stdio", "http"]), "Jenis server MCP");
  const base = {
    name: cleanString(raw.name, "Nama server MCP", { min: 1, max: 60 }),
    transport,
    command: "", args: [], env: {}, url: "", token: "", headers: {},
  };
  if (transport === "stdio") {
    base.command = cleanString(raw.command, "Perintah server MCP", { min: 1, max: 500 });
    const args = Array.isArray(raw.args) ? raw.args : [];
    if (args.length > 40 || args.some((item) => typeof item !== "string" || item.length > 1000)) {
      throw new HttpError(400, "Argumen server MCP maksimal 40 baris, tiap baris maksimal 1.000 karakter.");
    }
    base.args = args;
    base.env = cleanStringMap(raw.env, "Environment variable MCP");
    return base;
  }
  base.url = validateBaseUrl(raw.url);
  if (!base.url) throw new HttpError(400, "URL server MCP belum diisi.");
  base.token = typeof raw.token === "string" ? raw.token.trim() : "";
  if (base.token.length > 2000) throw new HttpError(400, "Token MCP terlalu panjang.");
  base.headers = cleanStringMap(raw.headers, "Header MCP");
  return base;
}

/** What the browser may see of an MCP server: never a secret value. */
function mcpServerView(server) {
  let url = "";
  try {
    const parsed = new URL(server.url || "");
    url = `${parsed.origin}${parsed.pathname}`;
  } catch { /* stdio, atau URL lama yang rusak */ }
  return {
    id: server.id,
    name: server.name,
    transport: server.transport,
    command: server.transport === "stdio" ? server.command : "",
    // Argumen bisa membawa kunci; yang ditampilkan cuma jumlahnya.
    argsCount: (server.args || []).length,
    envKeys: Object.keys(server.env || {}),
    url,
    hasToken: Boolean(server.token),
    headerKeys: Object.keys(server.headers || {}),
    tools: mcpCatalog().filter((tool) => tool.serverId === server.id),
    lastError: server.lastError || "",
    createdAt: server.createdAt || "",
    updatedAt: server.updatedAt || "",
  };
}

function mcpSecrets(server) {
  return [server.token, ...Object.values(server.env || {}), ...Object.values(server.headers || {})]
    .filter((value) => typeof value === "string" && value.length >= 4);
}

function redactSecrets(text, secrets) {
  let safe = String(text || "");
  for (const secret of secrets) safe = safe.split(secret).join("[kunci disembunyikan]");
  return safe.replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer [disembunyikan]");
}

function mcpErrorText(error) {
  if (typeof error?.message === "string" && error.message) return error.message;
  return "server MCP mengembalikan error tanpa pesan";
}

const MCP_INITIALIZE = {
  protocolVersion: MCP_PROTOCOL_VERSION,
  capabilities: {},
  clientInfo: { name: "mexoffice", version: "0.3.1" },
};

/**
 * One MCP session: initialize, do the work, hang up. The server is
 * started (stdio) or called (HTTP) only when the office needs it, so a
 * broken MCP server never keeps the office from opening.
 */
async function withMcpStdio(server, work) {
  const child = spawn(server.command, server.args || [], {
    cwd: DATA_DIR,
    env: { ...process.env, ...(server.env || {}) },
    shell: process.platform === "win32",
    windowsHide: true,
  });
  const pending = new Map();
  let buffer = "";
  let stderr = "";
  let failure = null;
  let nextId = 1;
  const failAll = (error) => {
    failure = failure || error;
    for (const [, waiting] of pending) {
      clearTimeout(waiting.timer);
      waiting.reject(failure);
    }
    pending.clear();
  };
  const send = (payload) => child.stdin?.write(`${JSON.stringify(payload)}\n`);
  child.stdout?.on("data", (chunk) => {
    buffer += chunk;
    let at;
    while ((at = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, at).trim();
      buffer = buffer.slice(at + 1);
      if (!line) continue;
      let message;
      try {
        message = JSON.parse(line);
      } catch {
        continue; // log server yang nyasar ke stdout bukan jawaban MCP
      }
      if (message.id !== undefined && pending.has(message.id)) {
        const waiting = pending.get(message.id);
        pending.delete(message.id);
        clearTimeout(waiting.timer);
        if (message.error) waiting.reject(new Error(mcpErrorText(message.error)));
        else waiting.resolve(message.result ?? {});
      } else if (message.method && message.id !== undefined) {
        // Permintaan dari server: ping dijawab, sisanya tidak kami dukung.
        send(message.method === "ping"
          ? { jsonrpc: "2.0", id: message.id, result: {} }
          : { jsonrpc: "2.0", id: message.id, error: { code: -32601, message: "mexoffice tidak mendukung permintaan ini." } });
      }
    }
  });
  child.stderr?.on("data", (chunk) => { stderr = (stderr + chunk).slice(-4000); });
  child.on("error", (error) => failAll(new Error(
    error?.code === "ENOENT"
      ? `perintah "${server.command}" tidak ketemu di komputer ini`
      : error.message,
  )));
  child.on("close", (code) => failAll(new Error(
    `server MCP berhenti${code === null ? "" : ` dengan kode ${code}`}${stderr.trim() ? `: ${stderr.trim().split("\n").slice(-3).join(" ")}` : ""}`,
  )));
  child.stdin?.on("error", () => undefined);
  const request = (method, params = {}, timeoutMs = 30_000) => new Promise((resolve, reject) => {
    if (failure) return reject(failure);
    const id = nextId++;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`server MCP tidak menjawab ${method} dalam ${Math.round(timeoutMs / 1000)} detik`));
    }, timeoutMs);
    pending.set(id, { resolve, reject, timer });
    send({ jsonrpc: "2.0", id, method, params });
  });
  try {
    await request("initialize", MCP_INITIALIZE);
    send({ jsonrpc: "2.0", method: "notifications/initialized" });
    return await work(request);
  } finally {
    child.stdin?.end();
    child.kill("SIGTERM");
    setTimeout(() => child.kill("SIGKILL"), 3000).unref?.();
  }
}

async function withMcpHttp(server, work) {
  let sessionId = "";
  let nextId = 1;
  const post = async (payload, timeoutMs) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(server.url, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
          "MCP-Protocol-Version": MCP_PROTOCOL_VERSION,
          ...(server.headers || {}),
          ...(server.token ? { Authorization: `Bearer ${server.token}` } : {}),
          ...(sessionId ? { "Mcp-Session-Id": sessionId } : {}),
        },
        body: JSON.stringify(payload),
      });
      sessionId = response.headers.get("mcp-session-id") || sessionId;
      const text = await response.text();
      if (!response.ok) {
        throw new Error(`server MCP HTTP menolak (${response.status})${text.trim() ? `: ${text.trim().slice(0, 400)}` : ""}`);
      }
      return text;
    } catch (error) {
      if (error?.name === "AbortError") throw new Error("server MCP HTTP terlalu lama menjawab");
      throw error;
    } finally {
      clearTimeout(timer);
    }
  };
  const messageFor = (text, id) => {
    const trimmed = String(text || "").trim();
    if (!trimmed) return null;
    try {
      const parsed = JSON.parse(trimmed);
      return (Array.isArray(parsed) ? parsed : [parsed]).find((item) => item?.id === id) || null;
    } catch { /* mungkin text/event-stream */ }
    for (const line of trimmed.split(/\r?\n/)) {
      if (!line.startsWith("data:")) continue;
      try {
        const parsed = JSON.parse(line.slice(5).trim());
        if (parsed?.id === id) return parsed;
      } catch { /* baris SSE lain */ }
    }
    return null;
  };
  const request = async (method, params = {}, timeoutMs = 30_000) => {
    const id = nextId++;
    const message = messageFor(await post({ jsonrpc: "2.0", id, method, params }, timeoutMs), id);
    if (!message) throw new Error(`server MCP HTTP tidak mengembalikan jawaban untuk ${method}`);
    if (message.error) throw new Error(mcpErrorText(message.error));
    return message.result ?? {};
  };
  await request("initialize", MCP_INITIALIZE);
  await post({ jsonrpc: "2.0", method: "notifications/initialized" }, 30_000).catch(() => "");
  return work(request);
}

function withMcp(server, work) {
  return server.transport === "http" ? withMcpHttp(server, work) : withMcpStdio(server, work);
}

function cleanMcpTool(raw) {
  if (!isObject(raw) || typeof raw.name !== "string" || !raw.name.trim()) return null;
  const annotations = {};
  for (const hint of ["readOnlyHint", "destructiveHint", "idempotentHint", "openWorldHint"]) {
    if (typeof raw.annotations?.[hint] === "boolean") annotations[hint] = raw.annotations[hint];
  }
  const schema = isObject(raw.inputSchema) && JSON.stringify(raw.inputSchema).length <= 12_000
    ? raw.inputSchema
    : { type: "object" };
  return {
    name: raw.name.trim().slice(0, 128),
    description: typeof raw.description === "string" ? raw.description.slice(0, 2000) : "",
    inputSchema: schema,
    annotations,
  };
}

async function discoverMcpTools(server) {
  return withMcp(server, async (request) => {
    const tools = [];
    let cursor = "";
    for (let page = 0; page < 10; page++) {
      const result = await request("tools/list", cursor ? { cursor } : {});
      for (const raw of Array.isArray(result.tools) ? result.tools : []) {
        const tool = cleanMcpTool(raw);
        if (tool && !tools.some((item) => item.name === tool.name)) tools.push(tool);
      }
      cursor = typeof result.nextCursor === "string" ? result.nextCursor : "";
      if (!cursor || tools.length >= 200) break;
    }
    return tools.slice(0, 200);
  });
}

/** Ask the server for its tools again; a failure keeps the old list. */
async function refreshMcpServer(id) {
  const server = config.mcpServers.find((candidate) => candidate.id === id);
  if (!server) throw new HttpError(404, "Server MCP-nya tidak ketemu.");
  try {
    const tools = await discoverMcpTools(server);
    await mutateConfig((current) => {
      const saved = current.mcpServers.find((candidate) => candidate.id === id);
      if (!saved) return;
      saved.tools = tools;
      saved.lastError = "";
      saved.updatedAt = new Date().toISOString();
    });
  } catch (error) {
    const message = redactSecrets(error instanceof Error ? error.message : "tidak diketahui", mcpSecrets(server)).slice(0, 600);
    await mutateConfig((current) => {
      const saved = current.mcpServers.find((candidate) => candidate.id === id);
      if (saved) saved.lastError = message;
    }).catch(() => undefined);
    throw new HttpError(502, `Server MCP "${server.name}" belum bisa dihubungi: ${message}`);
  }
  return config.mcpServers.find((candidate) => candidate.id === id);
}

function mcpResultText(result) {
  const parts = [];
  for (const item of Array.isArray(result?.content) ? result.content : []) {
    if (item?.type === "text" && typeof item.text === "string") parts.push(item.text);
    else if (item?.type === "image") parts.push(`[gambar dari alat MCP: ${item.mimeType || "image"}, tidak ditampilkan sebagai teks]`);
    else if (item?.type === "audio") parts.push(`[audio dari alat MCP: ${item.mimeType || "audio"}, tidak ditampilkan sebagai teks]`);
    else if (item?.type === "resource") parts.push(item.resource?.text || item.resource?.uri || "[resource MCP]");
    else if (item?.type === "resource_link") parts.push(`${item.name || "Resource"}: ${item.uri || ""}`.trim());
  }
  if (result?.structuredContent !== undefined) {
    parts.push(JSON.stringify(result.structuredContent, null, 2));
  }
  return parts.filter(Boolean).join("\n\n").slice(0, 60_000);
}

async function callMcpTool(tool, args) {
  const server = config.mcpServers.find((candidate) => candidate.id === tool.serverId);
  if (!server) throw new Error("Server MCP-nya sudah dihapus dari kantor.");
  try {
    const result = await withMcp(server, (request) =>
      request("tools/call", { name: tool.name, arguments: args }, 120_000));
    const text = mcpResultText(result);
    if (result?.isError) throw new Error(text || "alat MCP mengembalikan error tanpa pesan");
    return text || "(alat MCP selesai tanpa mengembalikan teks)";
  } catch (error) {
    throw new Error(redactSecrets(error instanceof Error ? error.message : "tidak diketahui", mcpSecrets(server)).slice(0, 1000));
  }
}

function describeMcpAction(tool, request) {
  const argsJson = JSON.stringify(request.args, null, 2);
  if (argsJson.length > 20_000) {
    return { error: "Argumen alat MCP terlalu besar untuk satu aksi (maksimal 20.000 karakter)." };
  }
  return {
    level: tool.level,
    criticalReason: tool.criticalReason,
    title: `Alat MCP ${tool.name}`,
    detail: [
      `Server: ${tool.serverName} (${tool.serverId})`,
      `Alat: ${tool.name}`,
      tool.description ? `\n${tool.description}` : "",
      `\nArgumen lengkap:\n${argsJson}`,
    ].filter(Boolean).join("\n"),
    mcpTool: tool,
  };
}

/**
 * The tools one employee can see on one task — office tools, the MCP
 * tools installed for them, and delegation while the limits allow it.
 */
function toolInstructions(employee, task) {
  const mcp = mcpToolsFor(employee);
  const chain = Array.isArray(task?.chain) && task.chain.length ? task.chain : [employee.id];
  const nameOf = (id) => data.employees.find((candidate) => candidate.id === id)?.name || "Karyawan lama";
  const colleagues = data.employees.filter((candidate) => !chain.includes(candidate.id));
  const depth = Number(task?.depth) || 0;
  const lines = [
    "Alat mexoffice yang bisa kamu pakai untuk tugas ini:",
    '- list_files {"path":"."} — lihat isi folder kerja',
    '- read_file {"path":"catatan.md"} — baca satu file teks',
    '- write_file {"path":"hasil.md","content":"..."} — tulis satu file',
    '- delete_file {"path":"lama.md"} — hapus satu file',
    '- run_command {"command":"node","args":["--version"]} — satu perintah terminal tanpa shell, di folder kerjamu',
  ];
  if (mcp.length) {
    lines.push("", "Alat MCP yang dipasangkan ke kamu (pakai nama lengkapnya persis):");
    for (const tool of mcp) {
      lines.push(`- ${tool.key} — [${tool.serverName}] ${tool.description || tool.name}`);
      lines.push(`  Argumen (JSON Schema): ${JSON.stringify(tool.inputSchema).slice(0, 2000)}`);
    }
  } else {
    lines.push("", "Tidak ada alat MCP yang dipasangkan ke kamu untuk tugas ini.");
  }
  lines.push(
    "",
    `Id karyawanmu: ${employee.id}`,
    `Rantai delegasi tugas ini: ${chain.map((id) => `${nameOf(id)} (id: ${id})`).join(" → ")}`,
  );
  if (depth < MAX_DELEGATION_DEPTH && colleagues.length) {
    lines.push(
      "",
      "Delegasi: kalau sebagian tugas ini jelas masuk jobdesk rekan lain, kamu boleh mendelegasikan sub-tugas yang berdiri sendiri ke dia. Sub-tugas masuk antreannya, hasilnya kembali ke kamu, lalu kamulah yang merangkum hasil akhir. Jangan delegasikan seluruh tugasmu begitu saja, dan jangan delegasi kalau kamu bisa menyelesaikannya sendiri dengan baik.",
      `Batasnya ditegakkan server: kedalaman maksimal ${MAX_DELEGATION_DEPTH} (tugas ini tingkat ${depth}), maksimal ${MAX_SUBTASKS_PER_TASK} sub-tugas per tugas, tidak boleh ke diri sendiri, dan tidak boleh melingkar ke orang yang sudah ada di rantai di atas. Izin alat berbahaya di sub-tugas tetap minta izin pemilik kantor.`,
      "Rekan yang bisa menerima delegasi darimu:",
      ...colleagues.map((candidate) =>
        `- ${candidate.name} (id: ${candidate.id}, ${candidate.role}): ${candidate.jobdesk.replace(/\s+/g, " ").slice(0, 300)}`),
      "Bentuknya sama seperti alat lain:",
      "```mexoffice-tool",
      '{"tool":"delegate_task","args":{"employeeId":"id rekan","brief":"sub-tugas lengkap yang berdiri sendiri"},"reason":"bagian ini jobdesk dia"}',
      "```",
    );
  } else {
    lines.push(
      "",
      depth >= MAX_DELEGATION_DEPTH
        ? `Delegasi tidak tersedia lagi: tugas ini sudah di batas kedalaman delegasi (${MAX_DELEGATION_DEPTH}). Selesaikan bagianmu sendiri.`
        : "Delegasi tidak tersedia: tidak ada rekan di luar rantai tugas ini.",
    );
  }
  lines.push(
    "",
    "Kalau butuh alat atau delegasi, balas HANYA dengan satu blok seperti ini, tanpa teks lain:",
    "```mexoffice-tool",
    '{"tool":"read_file","args":{"path":"catatan.md"},"reason":"perlu isinya untuk tugas ini"}',
    "```",
    "Satu alat per balasan. Hasilnya (atau penolakan pemilik kantor) akan dikirim balik, lalu kamu lanjut. Pemilik kantor bisa diminta izin dulu sebelum aksi jalan; kalau ditolak, jangan coba mengakali — kerjakan yang bisa tanpa aksi itu dan katakan batasnya.",
    "JANGAN memakai alat bawaan harness/CLI-mu sendiri untuk file, terminal, jaringan, atau MCP: semua aksi lewat alat mexoffice di atas supaya izin pemilik kantor berlaku. Alat yang tidak ada di daftar di atas tidak dipasangkan ke kamu dan akan ditolak server. Kalau tugasnya cukup dijawab dengan teks, jangan pakai alat sama sekali — langsung tulis hasil lengkapnya.",
  );
  return lines.join("\n");
}

/* ------------------------------------------------------------------ */
/* Karyawan, memori, tugas, rapat                                      */
/* ------------------------------------------------------------------ */

function employeeById(id) {
  const employee = data.employees.find((candidate) => candidate.id === id);
  if (!employee) throw new HttpError(404, "Karyawannya tidak ketemu. Mungkin sudah dihapus.");
  return employee;
}

function teamSummary() {
  if (!data.employees.length) return "Belum ada karyawan lain.";
  return data.employees
    .map((employee) => `- ${employee.name} (${employee.role}, otak: ${BRAINS[brainIdFor(employee)].label}): ${employee.jobdesk}`)
    .join("\n");
}

function memoryBlock(employee) {
  const parts = [];
  if (data.officeMemory.trim()) {
    parts.push("Memori kantor bersama (ditulis dan bisa diedit pemilik kantor):", data.officeMemory.trim());
  }
  if (employee?.memory?.trim()) {
    parts.push(`Memorimu sendiri, ${employee.name} (bisa dilihat dan diedit pemilik kantor):`, employee.memory.trim());
  }
  return parts.join("\n");
}

function employeeSystem(employee, playerName) {
  const skills = skillsFor(employee);
  return [
    `Kamu adalah ${employee.name}, ${employee.role}, di kantor harness lokal milik ${playerName}. Otakmu: ${BRAINS[brainIdFor(employee)].label}. Folder kerjamu: ${workspaceFor(employee)}`,
    "",
    "Jobdesk yang ditulis pemilik kantor untukmu:",
    employee.jobdesk,
    skills.length
      ? [
          "",
          "Skill yang dipasangkan pemilik kantor ke kamu. Ikuti instruksinya saat relevan dengan pekerjaanmu:",
          ...skills.map((skill) => `\nSkill "${skill.name}":\n${skill.instructions}`),
        ].join("\n")
      : "",
    "",
    "Tim kantor saat ini:",
    teamSummary(),
    memoryBlock(employee) ? `\n${memoryBlock(employee)}` : "",
    "",
    "Batas yang harus jujur:",
    "- Aksi file, terminal, dan alat MCP hanya lewat alat mexoffice saat mengerjakan tugas, dan pemilik kantor bisa diminta izin dulu. Aksi kritis selalu minta izin, termasuk di sub-tugas delegasi.",
    "- Kamu hanya bisa memakai alat MCP yang dipasangkan ke kamu. Jangan mengaku sudah membaca file, membuka internet, mengirim pesan, atau mengubah aplikasi lain kalau alat mexoffice tidak benar-benar mengembalikan hasil itu.",
    "- Kalau pekerjaan butuh data terkini atau akses yang tidak ada, katakan batasnya dan minta bahan yang diperlukan. Jangan mengarang fakta, angka, sumber, atau URL.",
    "- Tetap pada jobdesk-mu. Saat mengerjakan tugas, bagian yang jelas jobdesk rekan lain boleh kamu delegasikan sesuai batas di instruksi alat; di luar tugas, sebutkan siapa yang cocok untuk sisanya.",
  ].filter((line) => line !== "").join("\n");
}

function appendMemory(current, line) {
  const next = [String(current || "").trim(), line].filter(Boolean).join("\n");
  return next.length > MAX_MEMORY ? next.slice(next.length - MAX_MEMORY) : next;
}

/* ------------------------------------------------------------------ */
/* Antrean tugas & delegasi                                            */
/*                                                                     */
/* Satu karyawan mengerjakan satu tugas dalam satu waktu; sisanya      */
/* antre. Karyawan boleh mendelegasikan sub-tugas ke rekan sesuai      */
/* jobdesk-nya: sub-tugas masuk antrean rekan itu, hasilnya kembali    */
/* ke yang mendelegasikan, dan dialah yang merangkum hasil akhir.      */
/* Batasnya ditegakkan di sini, bukan cuma di prompt: kedalaman,       */
/* jumlah sub-tugas, ukuran pohon, tidak ke diri sendiri, dan tidak    */
/* melingkar. Kartu izin berlaku penuh di setiap tingkat.              */
/* ------------------------------------------------------------------ */

const runningEmployees = new Set();
const taskWaiters = new Map();

function addTask(current, fields) {
  const id = current.counters.task++;
  const task = {
    id,
    status: "antrean",
    result: null,
    createdAt: new Date().toISOString(),
    completedAt: null,
    parentTaskId: null,
    rootTaskId: id,
    depth: 0,
    chain: [fields.npcId],
    delegatedBy: null,
    source: "pemilik",
    meetingId: null,
    ...fields,
  };
  current.tasks.push(task);
  return task;
}

function waitForTask(id) {
  const task = data.tasks.find((candidate) => candidate.id === id);
  if (task && !["antrean", "dikerjakan"].includes(task.status)) {
    return Promise.resolve(structuredClone(task));
  }
  return new Promise((resolve) => {
    taskWaiters.set(id, [...(taskWaiters.get(id) || []), resolve]);
  });
}

function notifyTaskDone(id) {
  const task = data.tasks.find((candidate) => candidate.id === id);
  const waiting = taskWaiters.get(id) || [];
  taskWaiters.delete(id);
  for (const resolve of waiting) resolve(task ? structuredClone(task) : null);
}

let pumping = false;
let pumpAgain = false;

/** Start every queued task whose employee is free, oldest first. */
async function pumpTasks() {
  if (pumping) {
    pumpAgain = true;
    return;
  }
  pumping = true;
  try {
    do {
      pumpAgain = false;
      const queued = data.tasks
        .filter((task) => task.status === "antrean")
        .sort((a, b) => a.id - b.id);
      for (const task of queued) {
        if (runningEmployees.has(task.npcId)) continue;
        if (data.tasks.some((candidate) => candidate.npcId === task.npcId && candidate.status === "dikerjakan")) continue;
        if (!data.employees.some((employee) => employee.id === task.npcId)) {
          await mutateData((current) => {
            const row = current.tasks.find((candidate) => candidate.id === task.id);
            if (!row || row.status !== "antrean") return;
            row.status = "gagal";
            row.result = "Karyawannya sudah dihapus sebelum tugas ini mulai.";
            row.completedAt = new Date().toISOString();
          });
          notifyTaskDone(task.id);
          continue;
        }
        runningEmployees.add(task.npcId);
        const started = await mutateData((current) => {
          const row = current.tasks.find((candidate) => candidate.id === task.id);
          if (!row || row.status !== "antrean") return false;
          row.status = "dikerjakan";
          return true;
        });
        if (!started) {
          runningEmployees.delete(task.npcId);
          continue;
        }
        void executeTask(task.id);
      }
    } while (pumpAgain);
  } finally {
    pumping = false;
  }
}

async function executeTask(taskId) {
  const task = data.tasks.find((candidate) => candidate.id === taskId);
  const employee = data.employees.find((candidate) => candidate.id === task?.npcId);
  try {
    if (task && employee) await runTask(structuredClone(task), structuredClone(employee));
  } finally {
    if (task) runningEmployees.delete(task.npcId);
    notifyTaskDone(taskId);
    void pumpTasks();
  }
}

/**
 * One delegation attempt. Every limit is checked here, so a brain that
 * ignores its instructions still cannot delegate in a circle, too deep,
 * or without end — and the refusal goes back to it in plain words.
 */
async function delegateFrom(parent, employee, request) {
  const refuse = (reason) => ({
    text: `Delegasi ditolak: ${reason} Selesaikan yang bisa kamu kerjakan sendiri, atau jelaskan batasnya di hasil akhir.`,
    action: `✕ Delegasi ditolak — ${reason}`,
  });
  const depth = Number(parent.depth) || 0;
  if (depth >= MAX_DELEGATION_DEPTH) {
    return refuse(`tugas ini sudah di batas kedalaman delegasi (${MAX_DELEGATION_DEPTH}).`);
  }
  const wanted = String(request.args.employeeId || request.args.npcId || "").trim();
  const wantedName = String(request.args.employeeName || "").trim().toLowerCase();
  const target = data.employees.find((candidate) =>
    wanted ? candidate.id === wanted : wantedName && candidate.name.toLowerCase() === wantedName);
  if (!target) return refuse("rekan tujuannya tidak ketemu di kantor ini.");
  if (target.id === employee.id) return refuse("karyawan tidak bisa mendelegasikan ke dirinya sendiri.");
  const chain = Array.isArray(parent.chain) && parent.chain.length ? parent.chain : [employee.id];
  if (chain.includes(target.id)) {
    return refuse(`${target.name} sudah ada di rantai tugas ini, jadi delegasi itu melingkar.`);
  }
  // Dua pohon tugas juga tidak boleh saling menunggu: kalau rekan itu
  // (langsung atau berantai) sedang menunggu kamu, delegasi ini macet.
  const waitingOn = (employeeId) => {
    const running = data.tasks.find((task) => task.npcId === employeeId && task.status === "dikerjakan");
    const child = running && data.tasks.find((task) =>
      task.parentTaskId === running.id && ["antrean", "dikerjakan"].includes(task.status));
    return child?.npcId || "";
  };
  for (let at = target.id, hops = 0; at && hops <= MAX_EMPLOYEES; hops++) {
    at = waitingOn(at);
    if (at === employee.id) {
      return refuse(`${target.name} sedang menunggu hasil darimu, jadi delegasi ini akan saling menunggu.`);
    }
  }
  const brief = typeof request.args.brief === "string" ? request.args.brief.trim() : "";
  if (brief.length < 3) return refuse("sub-tugasnya kosong. Tulis sub-tugas yang berdiri sendiri.");
  if (brief.length > 4000) return refuse("sub-tugasnya terlalu panjang (maksimal 4.000 karakter).");
  try {
    requireBrain(brainIdFor(target));
  } catch (error) {
    return refuse(error instanceof Error ? error.message : `otak ${target.name} belum siap.`);
  }
  let subtask;
  try {
    subtask = await mutateData((current) => {
      const siblings = current.tasks.filter((candidate) => candidate.parentTaskId === parent.id);
      if (siblings.length >= MAX_SUBTASKS_PER_TASK) {
        throw new Error(`tugas ini sudah punya ${MAX_SUBTASKS_PER_TASK} sub-tugas, batasnya segitu.`);
      }
      const tree = current.tasks.filter((candidate) => candidate.rootTaskId === (parent.rootTaskId || parent.id));
      if (tree.length >= MAX_TREE_TASKS) {
        throw new Error(`pohon tugas ini sudah ${MAX_TREE_TASKS} tugas, batasnya segitu.`);
      }
      return addTask(current, {
        npcId: target.id,
        brief,
        harnessId: brainIdFor(target),
        playerName: parent.playerName || "Pemilik",
        parentTaskId: parent.id,
        rootTaskId: parent.rootTaskId || parent.id,
        depth: depth + 1,
        chain: [...chain, target.id],
        delegatedBy: employee.id,
        source: "delegasi",
        meetingId: parent.meetingId || null,
      });
    });
  } catch (error) {
    return refuse(error instanceof Error ? error.message : "sub-tugasnya gagal dicatat.");
  }
  const done = waitForTask(subtask.id);
  await pumpTasks();
  const finished = await done;
  const status = finished?.status || "gagal";
  return {
    text: [
      `Hasil delegasi dari ${target.name} (sub-tugas #${subtask.id}, ${status === "selesai" ? "selesai" : "belum berhasil"}):`,
      String(finished?.result || "Sub-tugasnya tidak mengembalikan hasil.").slice(0, 30_000),
      "",
      "Kamulah yang merangkum hasil akhir tugas induknya. Pakai hasil rekanmu apa adanya — jangan mengarang bagian yang tidak ia kerjakan, dan sebutkan kalau ada yang belum berhasil.",
    ].join("\n"),
    action: `${status === "selesai" ? "✓" : "✕"} Delegasi ke ${target.name} — ${brief.replace(/\s+/g, " ").slice(0, 120)} (${status === "selesai" ? "selesai" : "belum berhasil"})`,
  };
}

/** Save one task's ending and the memories it belongs in. */
async function finishTask(task, employee, status, result, memoryText) {
  await mutateData((current) => {
    const row = current.tasks.find((candidate) => candidate.id === task.id);
    if (!row || row.status !== "dikerjakan") return;
    row.status = status;
    row.result = String(result).slice(0, 60_000);
    row.completedAt = new Date().toISOString();
    const today = new Date().toISOString().slice(0, 10);
    const briefShort = String(task.brief || "").replace(/\s+/g, " ").slice(0, 160);
    const firstLine = String(memoryText ?? result).split("\n").find((line) => line.trim()) || "";
    const owner = current.employees.find((candidate) => candidate.id === employee.id);
    if (owner) {
      const label = task.parentTaskId ? "Sub-tugas delegasi" : task.source === "rapat" ? "Tugas rapat" : "Tugas";
      owner.memory = appendMemory(
        owner.memory,
        `[${today}] ${label}: ${briefShort} → ${firstLine.slice(0, 200)}`,
      );
    }
    if (task.delegatedBy) {
      const delegator = current.employees.find((candidate) => candidate.id === task.delegatedBy);
      if (delegator) {
        delegator.memory = appendMemory(
          delegator.memory,
          `[${today}] Delegasi ke ${employee.name}: ${briefShort} → ${firstLine.slice(0, 200)}`,
        );
      }
      current.officeMemory = appendMemory(
        current.officeMemory,
        `[${today}] Delegasi ${delegator?.name || "Karyawan lama"} → ${employee.name}: ${briefShort} → ${firstLine.slice(0, 200)}`,
      );
    } else if (task.source === "rapat") {
      current.officeMemory = appendMemory(
        current.officeMemory,
        `[${today}] Tindak lanjut rapat oleh ${employee.name}: ${briefShort} → ${firstLine.slice(0, 200)}`,
      );
    }
  });
}

async function runTask(task, employee) {
  const taskId = task.id;
  const brief = task.brief;
  const playerName = task.playerName || "Pemilik";
  const brainId = brainIdFor(employee);
  const delegator = task.delegatedBy
    ? data.employees.find((candidate) => candidate.id === task.delegatedBy)
    : null;
  const system = [
    employeeSystem(employee, playerName),
    "",
    toolInstructions(employee, task),
    "",
    task.parentTaskId
      ? `Ini sub-tugas delegasi tingkat ${task.depth} dari ${delegator?.name || "rekanmu"}. Kerjakan bagian ini saja sampai selesai; hasilmu kembali ke dia untuk dirangkum jadi hasil akhir, dan juga tersimpan di papan tugas.`
      : "Kamu sedang mengerjakan tugas dari papan tugas.",
    "Simpan hasil lengkap yang siap dipakai, bukan janji. Tulis teks polos yang rapi dibaca di HP. Ikuti bahasa yang diminta di tugas; kalau tidak disebut, pakai Bahasa Indonesia. Kalau kamu menulis file, sebutkan path-nya di hasil akhir.",
  ].join("\n");
  const origin = task.parentTaskId
    ? `Tugas dari ${delegator?.name || "rekanmu"} (delegasi tingkat ${task.depth}, tugas induk #${task.parentTaskId})`
    : task.source === "rapat"
      ? `Tugas dari rapat tim (dijalankan ${playerName})`
      : `Tugas dari ${playerName}`;
  const messages = [{ role: "user", content: `${origin}:\n\n${brief}` }];
  const actions = [];
  try {
    let result = "";
    for (let step = 0; step <= MAX_TOOL_STEPS; step++) {
      const answer = await callBrain({
        brainId, system, messages,
        maxTokens: 4000, timeoutMs: 300_000, cwd: workspaceFor(employee),
      });
      const request = parseToolRequest(answer);
      if (!request) {
        result = answer;
        break;
      }
      if (step === MAX_TOOL_STEPS) {
        messages.push(
          { role: "assistant", content: answer },
          { role: "user", content: "Batas langkah alat sudah habis. Tulis hasil akhir sekarang dengan apa yang sudah kamu punya, tanpa alat atau delegasi lagi." },
        );
        result = await callBrain({
          brainId, system, messages,
          maxTokens: 4000, timeoutMs: 300_000, cwd: workspaceFor(employee),
        });
        break;
      }
      let toolResult;
      if (request.error) {
        toolResult = `Alat tidak jalan: ${request.error}`;
      } else if (request.tool === "delegate_task") {
        const outcome = await delegateFrom(task, employee, request);
        actions.push(outcome.action);
        toolResult = outcome.text;
      } else {
        const mcpTool = mcpToolsFor(employee).find((tool) => tool.key === request.tool);
        if (!TOOL_NAMES.has(request.tool) && !mcpTool) {
          actions.push(`✕ Alat tidak dipasangkan: ${String(request.tool).slice(0, 120)}`);
          toolResult = `Alat "${request.tool}" tidak dipasangkan ke kamu, jadi server menolaknya. Pakai hanya alat di daftarmu, atau selesaikan tugasnya tanpa alat itu dan katakan batasnya.`;
        } else {
          const action = mcpTool ? describeMcpAction(mcpTool, request) : describeAction(employee, request);
          if (action.error) {
            toolResult = `Alat tidak jalan: ${action.error}`;
          } else {
            let approved = true;
            let note = "";
            if (needsApproval(employee, action.level)) {
              const decision = await requestApproval(taskId, employee, request, action);
              approved = decision.approved;
              note = decision.note || "";
            }
            if (!approved) {
              actions.push(`✕ Ditolak pemilik: ${action.title} — ${action.detail.split("\n")[0]}`);
              toolResult = `Pemilik kantor menolak aksi ini${note ? ` (${note})` : ""}. Aksi tidak dijalankan. Lanjut tanpa aksi itu, atau jelaskan di hasil akhir kenapa tugasnya berhenti di sini.`;
            } else {
              try {
                const output = mcpTool
                  ? await callMcpTool(mcpTool, request.args)
                  : await executeTool(employee, request, action);
                actions.push(`✓ ${action.title} — ${action.detail.split("\n")[0]}`);
                toolResult = `Hasil ${request.tool}:\n${output}`;
              } catch (error) {
                actions.push(`✕ Gagal: ${action.title} — ${action.detail.split("\n")[0]}`);
                toolResult = `Alat gagal: ${error instanceof Error ? error.message : "tidak diketahui"}`;
              }
            }
          }
        }
      }
      messages.push(
        { role: "assistant", content: answer },
        { role: "user", content: `${toolResult}\n\nLanjut. Pakai satu alat atau delegasi lagi kalau memang perlu, atau tulis hasil akhir lengkapnya.` },
      );
    }
    const full = actions.length
      ? `${result}\n\n— Aksi alat dan delegasi di tugas ini:\n${actions.join("\n")}`
      : result;
    await finishTask(task, employee, "selesai", full, result);
  } catch (error) {
    await finishTask(
      task, employee, "gagal",
      error instanceof Error ? error.message : "Harness-nya gagal menjawab.",
    ).catch(() => undefined);
  }
}

function parseJsonObject(text) {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start < 0 || end <= start) throw new Error("JSON tidak ditemukan");
    return JSON.parse(cleaned.slice(start, end + 1));
  }
}

/**
 * A real meeting: every employee speaks through their own brain, in turn,
 * hearing what was said before them. The office's main harness only writes
 * the minutes (decisions + follow-ups) from that discussion.
 */
async function holdMeeting(topic, playerName) {
  const employees = [...data.employees];
  if (!employees.length) {
    throw new HttpError(400, "Kantornya masih kosong. Tambah minimal satu karyawan dulu ya.");
  }
  for (const employee of employees) requireBrain(brainIdFor(employee));
  requireBrain(config.mainHarness);
  const context = [
    data.notes.length
      ? `Catatan papan kantor: ${data.notes.map((note) => `"${note.text}"`).join("; ")}`
      : "",
    data.tasks.length
      ? `Tugas terakhir: ${data.tasks.slice(-8).map((task) => {
          const owner = employees.find((employee) => employee.id === task.npcId);
          return `${owner?.name || "Karyawan lama"} — ${task.brief} (${task.status})`;
        }).join("; ")}`
      : "",
  ].filter(Boolean);

  const discussion = [];
  for (const employee of employees) {
    const heard = discussion.length
      ? discussion.map((turn) => {
          const speaker = employees.find((candidate) => candidate.id === turn.npcId);
          return `${speaker?.name || "?"}: ${turn.text}`;
        }).join("\n")
      : "(kamu yang bicara pertama)";
    let text;
    try {
      text = await callBrain({
        brainId: brainIdFor(employee),
        system: [
          employeeSystem(employee, playerName),
          "",
          "Kamu sedang rapat tim. Bicara hanya sebagai dirimu, dari jobdesk dan memorimu. Tanggapi yang sudah bicara kalau ada. 1-3 kalimat, maksimal sekitar 50 kata, tanpa markdown, tanpa nama di depan kalimat, tanpa alat. Jangan mengarang data terkini, angka, harga, atau URL; kalau butuh data, bilang itu perlu diperiksa dulu.",
        ].join("\n"),
        messages: [{
          role: "user",
          content: [
            `${playerName} membuka rapat dengan topik: "${topic}"`,
            ...context,
            "",
            `Yang sudah dikatakan di rapat:\n${heard}`,
            "",
            "Giliranmu bicara.",
          ].join("\n"),
        }],
        maxTokens: 500, timeoutMs: 300_000, cwd: workspaceFor(employee),
      });
    } catch (error) {
      throw new HttpError(
        error instanceof HttpError ? error.status : 502,
        `Rapat berhenti di ${employee.name} (${BRAINS[brainIdFor(employee)].label}): ${error instanceof Error ? error.message : "tidak menjawab"}`,
      );
    }
    discussion.push({ npcId: employee.id, text: text.replace(/\s+/g, " ").trim().slice(0, 700) });
  }

  const transcript = discussion.map((turn) => {
    const speaker = employees.find((candidate) => candidate.id === turn.npcId);
    return `${speaker?.name} (id: ${turn.npcId}, ${speaker?.role}): ${turn.text}`;
  }).join("\n");
  const system = [
    `Kamu menulis notulen rapat kantor harness lokal milik ${playerName}, dari diskusi yang benar-benar terjadi.`,
    data.officeMemory.trim() ? `\nMemori kantor:\n${data.officeMemory.trim()}` : "",
    "",
    "Aturan:",
    "- decisions: 2-5 keputusan jelas yang memang muncul dari diskusi, tiap satu kalimat.",
    "- followups: tugas yang berdiri sendiri, maksimal satu per karyawan, sesuai jobdesk, memakai npcId persis seperti di diskusi.",
    "- Jangan menambah data, angka, atau keputusan yang tidak dibahas.",
    "- Balas hanya JSON valid tanpa markdown:",
    '{"decisions":["..."],"followups":[{"npcId":"id","task":"..."}]}',
  ].join("\n");
  const prompt = `Topik rapat: "${topic}"\n\nDiskusi:\n${transcript}\n\nTulis keputusan dan tindak lanjutnya.`;
  let lastError = null;
  let previous = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    const answer = await callBrain({
      brainId: config.mainHarness,
      system,
      messages: [{
        role: "user",
        content: attempt === 0
          ? prompt
          : `${prompt}\n\nJawaban sebelumnya belum valid (${lastError?.message || "format salah"}). Perbaiki menjadi JSON valid saja:\n${previous.slice(0, 4000)}`,
      }],
      maxTokens: 2000, timeoutMs: 300_000, cwd: workspaceRootDir(),
    });
    previous = answer;
    try {
      const raw = parseJsonObject(answer);
      const ids = new Set(employees.map((employee) => employee.id));
      const decisions = (Array.isArray(raw.decisions) ? raw.decisions : [])
        .filter((item) => typeof item === "string")
        .map((item) => item.trim().slice(0, 400)).filter(Boolean).slice(0, 6);
      const seen = new Set();
      const followups = (Array.isArray(raw.followups) ? raw.followups : [])
        .filter((item) => isObject(item) && ids.has(item.npcId) && typeof item.task === "string")
        .map((item) => ({ npcId: item.npcId, task: item.task.trim().slice(0, 1000) }))
        .filter((item) => item.task && !seen.has(item.npcId) && seen.add(item.npcId));
      if (!decisions.length) throw new Error("Keputusan rapat kosong");
      return { discussion, decisions, followups };
    } catch (error) {
      lastError = error;
    }
  }
  throw new HttpError(502, "Diskusinya jalan, tapi harness utama belum mengembalikan notulen yang valid. Coba rapat lagi ya.");
}

/* ------------------------------------------------------------------ */
/* HTTP lokal                                                          */
/* ------------------------------------------------------------------ */

async function readBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new HttpError(413, "Kiriman terlalu besar.");
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "Body JSON tidak valid.");
  }
}

function sendJson(response, status, value) {
  const body = JSON.stringify(value);
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  });
  response.end(body);
}

function brainDraft(id, raw) {
  const draft = isObject(raw) ? raw : {};
  const definition = BRAINS[id];
  const cleaned = {
    model: cleanString(draft.model ?? "", `Model ${definition.label}`, { max: 200 }),
    baseUrl: validateBaseUrl(draft.baseUrl, definition.defaultBaseUrl || ""),
    format: ["openai", "anthropic"].includes(draft.format) ? draft.format : "openai",
    command: cleanString(draft.command ?? "", `Perintah ${definition.label}`, { max: 500 }),
    agentId: cleanString(draft.agentId ?? "", "Agent OpenBot", { max: 200 }),
    automationDir: cleanString(draft.automationDir ?? "", "Folder automation OpenBot", { max: 500 }),
    apiKey: typeof draft.apiKey === "string" ? draft.apiKey.trim() : "",
    clearApiKey: Boolean(draft.clearApiKey),
  };
  if (cleaned.apiKey.length > 1000) throw new HttpError(400, `Kunci ${definition.label} terlalu panjang.`);
  return cleaned;
}

async function handleApi(request, response, url) {
  const method = request.method || "GET";
  const pathname = url.pathname;
  const body = method === "POST" || method === "PUT" ? await readBody(request) : {};

  if (method === "GET" && pathname === "/api/health") {
    return sendJson(response, 200, { ok: true, name: "mexoffice", version: "0.3.1" });
  }

  if (method === "GET" && pathname === "/api/office") {
    return sendJson(response, 200, {
      profile: data.profile,
      employees: data.employees,
      notes: [...data.notes].sort((a, b) => a.id - b.id),
      tasks: [...data.tasks].sort((a, b) => b.id - a.id).slice(0, 200),
      meetings: [...data.meetings].sort((a, b) => b.id - a.id).slice(0, 50),
      skills: allSkills(),
      mcpServers: config.mcpServers.map(mcpServerView),
      officeMemory: data.officeMemory,
      approvals: approvalList(),
      harness: harnessStatus(),
    });
  }

  if (method === "PUT" && pathname === "/api/profile") {
    const profile = validateProfile(body);
    await mutateData((current) => { current.profile = profile; });
    return sendJson(response, 200, { profile });
  }

  if (method === "PUT" && pathname === "/api/memory") {
    const officeMemory = cleanString(body.officeMemory ?? "", "Memori kantor", { max: MAX_MEMORY });
    await mutateData((current) => { current.officeMemory = officeMemory; });
    return sendJson(response, 200, { officeMemory });
  }

  const approvalMatch = pathname.match(/^\/api\/approvals\/([^/]+)$/);
  if (approvalMatch && method === "POST") {
    const id = decodeURIComponent(approvalMatch[1]);
    const card = pendingApprovals.get(id);
    if (!card) throw new HttpError(404, "Kartu izinnya sudah tidak ada. Mungkin tugasnya sudah berhenti.");
    pendingApprovals.delete(id);
    clearTimeout(card.timer);
    card.resolve({ approved: Boolean(body.approved) });
    return sendJson(response, 200, { ok: true, approved: Boolean(body.approved) });
  }

  if (method === "POST" && pathname === "/api/employees") {
    const input = validateEmployee(body);
    const employee = await mutateData((current) => {
      if (current.employees.length >= MAX_EMPLOYEES) {
        throw new HttpError(400, "Kantor ini menampung maksimal 8 karyawan, sesuai kursi ruang rapat.");
      }
      const now = new Date().toISOString();
      const created = { id: randomUUID(), ...input, createdAt: now, updatedAt: now };
      current.employees.push(created);
      return created;
    });
    await mkdir(workspaceFor(employee), { recursive: true }).catch(() => undefined);
    return sendJson(response, 201, { employee });
  }

  const employeeMatch = pathname.match(/^\/api\/employees\/([^/]+)$/);
  if (employeeMatch && method === "PUT") {
    const id = decodeURIComponent(employeeMatch[1]);
    const input = validateEmployee(body);
    const employee = await mutateData((current) => {
      const existing = current.employees.find((candidate) => candidate.id === id);
      if (!existing) throw new HttpError(404, "Karyawannya tidak ketemu.");
      Object.assign(existing, input, { updatedAt: new Date().toISOString() });
      return existing;
    });
    return sendJson(response, 200, { employee });
  }
  if (employeeMatch && method === "DELETE") {
    const id = decodeURIComponent(employeeMatch[1]);
    await mutateData((current) => {
      const before = current.employees.length;
      current.employees = current.employees.filter((employee) => employee.id !== id);
      if (current.employees.length === before) throw new HttpError(404, "Karyawannya tidak ketemu.");
    });
    return sendJson(response, 200, { ok: true });
  }

  if (method === "POST" && pathname === "/api/notes") {
    const text = cleanString(body.text, "Catatan", { min: 1, max: 280 });
    const color = choice(body.color, NOTE_COLORS, "Warna catatan");
    const note = await mutateData((current) => {
      const created = { id: current.counters.note++, text, color, createdAt: new Date().toISOString() };
      current.notes.push(created);
      return created;
    });
    return sendJson(response, 201, { note });
  }

  const noteMatch = pathname.match(/^\/api\/notes\/(\d+)$/);
  if (noteMatch && method === "PUT") {
    const id = Number(noteMatch[1]);
    const text = cleanString(body.text, "Catatan", { min: 1, max: 280 });
    const color = choice(body.color, NOTE_COLORS, "Warna catatan");
    await mutateData((current) => {
      const note = current.notes.find((candidate) => candidate.id === id);
      if (!note) throw new HttpError(404, "Catatannya tidak ketemu.");
      note.text = text;
      note.color = color;
    });
    return sendJson(response, 200, { ok: true });
  }
  if (noteMatch && method === "DELETE") {
    const id = Number(noteMatch[1]);
    await mutateData((current) => {
      current.notes = current.notes.filter((note) => note.id !== id);
    });
    return sendJson(response, 200, { ok: true });
  }

  if (method === "POST" && pathname === "/api/skills") {
    const input = validateSkill(body);
    const skill = await mutateData((current) => {
      if (current.skills.length >= MAX_SKILLS) {
        throw new HttpError(400, `Kantor ini menyimpan maksimal ${MAX_SKILLS} skill sendiri.`);
      }
      const created = { id: randomUUID(), ...input, example: false };
      current.skills.push(created);
      return created;
    });
    return sendJson(response, 201, { skill });
  }

  const skillMatch = pathname.match(/^\/api\/skills\/([^/]+)$/);
  if (skillMatch && method === "PUT") {
    const id = decodeURIComponent(skillMatch[1]);
    const input = validateSkill(body);
    const skill = await mutateData((current) => {
      const existing = current.skills.find((candidate) => candidate.id === id);
      if (!existing) throw new HttpError(404, "Skill sendiri itu tidak ketemu. Skill contoh tidak bisa diedit.");
      Object.assign(existing, input);
      return existing;
    });
    return sendJson(response, 200, { skill });
  }
  if (skillMatch && method === "DELETE") {
    const id = decodeURIComponent(skillMatch[1]);
    await mutateData((current) => {
      const before = current.skills.length;
      current.skills = current.skills.filter((skill) => skill.id !== id);
      if (current.skills.length === before) {
        throw new HttpError(404, "Skill sendiri itu tidak ketemu. Skill contoh tidak bisa dihapus.");
      }
      for (const employee of current.employees) {
        employee.skillIds = (employee.skillIds || []).filter((skillId) => skillId !== id);
      }
    });
    return sendJson(response, 200, { ok: true });
  }

  if (method === "POST" && pathname === "/api/mcp/servers") {
    const input = validateMcpServer(body);
    const created = await mutateConfig((current) => {
      if (current.mcpServers.length >= MAX_MCP_SERVERS) {
        throw new HttpError(400, `Kantor ini menampung maksimal ${MAX_MCP_SERVERS} server MCP.`);
      }
      const slug = input.name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "").slice(0, 32) || "mcp";
      let id = slug;
      for (let n = 2; current.mcpServers.some((server) => server.id === id); n++) id = `${slug}-${n}`;
      const now = new Date().toISOString();
      const server = { id, ...input, tools: [], lastError: "", createdAt: now, updatedAt: now };
      current.mcpServers.push(server);
      return server;
    });
    // Pasang lalu langsung tanya alatnya. Kalau servernya belum bisa
    // dihubungi, pengaturannya tetap tersimpan dengan alasannya, supaya
    // pemilik bisa memperbaikinya dan menekan Lihat alat lagi.
    await refreshMcpServer(created.id).catch(() => undefined);
    const saved = config.mcpServers.find((server) => server.id === created.id);
    return sendJson(response, 201, { server: mcpServerView(saved) });
  }

  const mcpRefreshMatch = pathname.match(/^\/api\/mcp\/servers\/([^/]+)\/refresh$/);
  if (mcpRefreshMatch && method === "POST") {
    const server = await refreshMcpServer(decodeURIComponent(mcpRefreshMatch[1]));
    return sendJson(response, 200, { server: mcpServerView(server) });
  }

  const mcpMatch = pathname.match(/^\/api\/mcp\/servers\/([^/]+)$/);
  if (mcpMatch && method === "DELETE") {
    const id = decodeURIComponent(mcpMatch[1]);
    await mutateConfig((current) => {
      const before = current.mcpServers.length;
      current.mcpServers = current.mcpServers.filter((server) => server.id !== id);
      if (current.mcpServers.length === before) throw new HttpError(404, "Server MCP-nya tidak ketemu.");
    });
    await mutateData((current) => {
      for (const employee of current.employees) {
        employee.mcpTools = (employee.mcpTools || []).filter((key) => !key.startsWith(`mcp:${id}:`));
      }
      for (const skill of current.skills) {
        skill.tools = (skill.tools || []).filter((key) => !key.startsWith(`mcp:${id}:`));
      }
    });
    return sendJson(response, 200, { ok: true });
  }

  if (method === "POST" && pathname === "/api/chat") {
    const employee = employeeById(cleanString(body.npcId, "Karyawan", { min: 1, max: 100 }));
    const message = cleanString(body.message, "Pesan", { min: 1, max: 1000 });
    const playerName = cleanString(body.playerName || "Pemilik", "Nama pemilik", { min: 1, max: 40 });
    const activity = cleanString(body.activity ?? "", "Aktivitas", { max: 160 });
    const room = cleanString(body.room ?? "", "Ruangan", { max: 80 });
    const history = (Array.isArray(body.history) ? body.history : [])
      .slice(-12)
      .filter((turn) => isObject(turn) && ["user", "employee"].includes(turn.role))
      .map((turn) => ({
        role: turn.role === "employee" ? "assistant" : "user",
        content: cleanString(turn.text ?? "", "Riwayat obrolan", { max: 2000 }),
      }))
      .filter((turn) => turn.content);
    const reply = await callBrain({
      brainId: brainIdFor(employee),
      system: [
        employeeSystem(employee, playerName),
        activity ? `Saat ini kamu lagi: ${activity}.` : "",
        room ? `${playerName} sedang berada di ${room}.` : "",
        "",
        "Ini obrolan singkat di kantor, tanpa alat. Jawab isi pesannya secara konkret dalam 1-3 kalimat, maksimal sekitar 55 kata, tanpa markdown. Ikuti bahasa pengguna. Kalau dia meminta pekerjaan yang perlu file, terminal, atau hasil lengkap, arahkan untuk mengirimnya lewat tombol Tugas dan memilih namamu — di sana kamu punya alat mexoffice, alat MCP yang dipasangkan ke kamu, dan delegasi ke rekan, semuanya dengan kartu izin.",
      ].filter(Boolean).join("\n"),
      messages: [...history, { role: "user", content: message }],
      maxTokens: 600, timeoutMs: 180_000, cwd: workspaceFor(employee),
    });
    return sendJson(response, 200, { reply });
  }

  if (method === "POST" && pathname === "/api/tasks") {
    const employee = employeeById(cleanString(body.npcId, "Karyawan", { min: 1, max: 100 }));
    const brief = cleanString(body.brief, "Tugas", { min: 1, max: 4000 });
    const playerName = cleanString(body.playerName || "Pemilik", "Nama pemilik", { min: 1, max: 40 });
    requireBrain(brainIdFor(employee));
    const task = await mutateData((current) => {
      if (current.tasks.some((candidate) =>
        candidate.npcId === employee.id && ["antrean", "dikerjakan"].includes(candidate.status))) {
        throw new HttpError(409, `${employee.name} lagi mengerjakan atau mengantre tugas lain. Tunggu selesai dulu ya.`);
      }
      return addTask(current, {
        npcId: employee.id,
        brief,
        harnessId: brainIdFor(employee),
        playerName,
      });
    });
    await pumpTasks();
    return sendJson(response, 201, { task });
  }

  const taskMatch = pathname.match(/^\/api\/tasks\/(\d+)$/);
  if (taskMatch && method === "DELETE") {
    const id = Number(taskMatch[1]);
    await mutateData((current) => {
      // Satu pohon dihapus utuh, dan tidak ada yang dihapus selagi jalan.
      const doomed = new Set([id]);
      for (let grew = true; grew;) {
        grew = false;
        for (const task of current.tasks) {
          if (task.parentTaskId && doomed.has(task.parentTaskId) && !doomed.has(task.id)) {
            doomed.add(task.id);
            grew = true;
          }
        }
      }
      if (current.tasks.some((task) => doomed.has(task.id) && ["antrean", "dikerjakan"].includes(task.status))) {
        throw new HttpError(409, "Tugas ini atau sub-tugasnya masih jalan atau mengantre. Tunggu selesai dulu ya.");
      }
      current.tasks = current.tasks.filter((task) => !doomed.has(task.id));
    });
    return sendJson(response, 200, { ok: true });
  }

  if (method === "POST" && pathname === "/api/meetings") {
    const topic = cleanString(body.topic, "Topik rapat", { min: 1, max: 500 });
    const playerName = cleanString(body.playerName || "Pemilik", "Nama pemilik", { min: 1, max: 40 });
    const result = await holdMeeting(topic, playerName);
    const meeting = await mutateData((current) => {
      const created = {
        id: current.counters.meeting++,
        topic,
        ...result,
        createdAt: new Date().toISOString(),
      };
      current.meetings.push(created);
      current.officeMemory = appendMemory(
        current.officeMemory,
        `[${new Date().toISOString().slice(0, 10)}] Rapat "${topic.slice(0, 120)}": ${result.decisions.join(" ").slice(0, 500)}`,
      );
      return created;
    });
    return sendJson(response, 201, { meeting });
  }

  const meetingMatch = pathname.match(/^\/api\/meetings\/(\d+)$/);
  if (meetingMatch && method === "DELETE") {
    const id = Number(meetingMatch[1]);
    await mutateData((current) => {
      current.meetings = current.meetings.filter((meeting) => meeting.id !== id);
    });
    return sendJson(response, 200, { ok: true });
  }

  const meetingDelegateMatch = pathname.match(/^\/api\/meetings\/(\d+)\/delegate$/);
  if (meetingDelegateMatch && method === "POST") {
    const meeting = data.meetings.find((candidate) => candidate.id === Number(meetingDelegateMatch[1]));
    if (!meeting) throw new HttpError(404, "Rapatnya tidak ketemu.");
    const playerName = cleanString(body.playerName || "Pemilik", "Nama pemilik", { min: 1, max: 40 });
    const only = typeof body.npcId === "string" && body.npcId ? body.npcId : "";
    const followups = (meeting.followups || []).filter((item) => !only || item.npcId === only);
    if (!followups.length) throw new HttpError(400, "Rapat ini tidak punya tindak lanjut untuk dijalankan.");
    const created = [];
    const skipped = [];
    await mutateData((current) => {
      for (const followup of followups) {
        const employee = current.employees.find((candidate) => candidate.id === followup.npcId);
        if (!employee) {
          skipped.push("Karyawan tindak lanjutnya sudah dihapus.");
          continue;
        }
        const already = current.tasks.some((task) =>
          task.meetingId === meeting.id && task.npcId === employee.id && !task.parentTaskId &&
          ["antrean", "dikerjakan", "selesai"].includes(task.status));
        if (already) {
          skipped.push(`Tindak lanjut ${employee.name} sudah pernah dijalankan.`);
          continue;
        }
        try {
          requireBrain(brainIdFor(employee));
        } catch (error) {
          skipped.push(error instanceof Error ? error.message : `Otak ${employee.name} belum siap.`);
          continue;
        }
        // Karyawan yang lagi sibuk tetap dapat tugasnya: antre, bukan ditolak.
        created.push(addTask(current, {
          npcId: employee.id,
          brief: followup.task,
          harnessId: brainIdFor(employee),
          playerName,
          source: "rapat",
          meetingId: meeting.id,
        }));
      }
    });
    await pumpTasks();
    return sendJson(response, 201, { tasks: created, skipped });
  }

  if (method === "GET" && pathname === "/api/settings/harness") {
    return sendJson(response, 200, harnessSettings());
  }

  if (method === "PUT" && pathname === "/api/settings/harness") {
    if (!BRAINS[body.mainHarness]) throw new HttpError(400, "Harness utama tidak dikenal.");
    if (!PERMISSION_MODES.has(body.permissionMode)) throw new HttpError(400, "Mode izin tidak dikenal.");
    if (!isObject(body.brains)) throw new HttpError(400, "Pengaturan harness tidak valid.");
    const workspaceRoot = cleanString(body.workspaceRoot ?? "", "Folder kerja kantor", { max: 500 });
    const drafts = Object.fromEntries(
      Object.keys(BRAINS).map((id) => [id, brainDraft(id, body.brains[id])]),
    );
    await mutateConfig((current) => {
      current.mainHarness = body.mainHarness;
      current.permissionMode = body.permissionMode;
      current.workspaceRoot = workspaceRoot;
      for (const id of Object.keys(BRAINS)) {
        const saved = current.brains[id];
        const draft = drafts[id];
        for (const field of ["model", "baseUrl", "format", "command", "agentId", "automationDir"]) {
          saved[field] = draft[field];
        }
        if (draft.clearApiKey) saved.apiKey = "";
        else if (draft.apiKey) saved.apiKey = draft.apiKey;
      }
    });
    return sendJson(response, 200, harnessSettings());
  }

  if (method === "POST" && pathname === "/api/settings/harness/test") {
    const id = body.brain;
    if (!BRAINS[id]) throw new HttpError(400, "Harness tidak dikenal.");
    const draft = brainDraft(id, body);
    const message = await testBrain(id, draft);
    return sendJson(response, 200, { ok: true, brain: id, message });
  }

  throw new HttpError(404, "Endpoint lokal tidak ditemukan.");
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
};

async function handleStatic(request, response, url) {
  if (!["GET", "HEAD"].includes(request.method || "GET")) {
    throw new HttpError(405, "Method tidak didukung.");
  }
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    throw new HttpError(400, "URL tidak valid.");
  }
  if (pathname === "/") pathname = "/index.html";
  let file = path.resolve(PUBLIC_DIR, `.${pathname}`);
  if (file !== PUBLIC_DIR && !file.startsWith(`${PUBLIC_DIR}${path.sep}`)) {
    throw new HttpError(403, "Path tidak diizinkan.");
  }
  try {
    const info = await stat(file);
    if (!info.isFile()) throw Object.assign(new Error("Bukan file"), { code: "ENOENT" });
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
    if (path.extname(pathname)) throw new HttpError(404, "File tidak ditemukan.");
    file = path.join(PUBLIC_DIR, "index.html");
  }
  const body = await readFile(file);
  response.writeHead(200, {
    "Content-Type": MIME[path.extname(file)] || "application/octet-stream",
    "Content-Length": body.length,
    "Cache-Control": "no-cache",
    "Content-Security-Policy":
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  });
  response.end(request.method === "HEAD" ? undefined : body);
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);
    if (url.pathname.startsWith("/api/")) await handleApi(request, response, url);
    else await handleStatic(request, response, url);
  } catch (error) {
    const status = error instanceof HttpError ? error.status : 500;
    const message =
      error instanceof HttpError
        ? error.message
        : "Server lokal mengalami masalah. Lihat terminal untuk detailnya.";
    if (!(error instanceof HttpError)) console.error(error);
    if (!response.headersSent) sendJson(response, status, { error: message });
    else response.end();
  }
});

// Tugas yang masih antre sebelum server berhenti lanjut dari antreannya.
void pumpTasks();

server.listen(PORT, HOST, () => {
  console.log(`mexoffice v0.3.1 — kantor harness jalan di http://${HOST}:${PORT}`);
  console.log(`Data lokal: ${DATA_DIR}`);
  console.log("Tekan Ctrl+C untuk berhenti.");
});
