import { createServer } from "node:http";
import { mkdir, readFile, readdir, rename, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { spawn } from "node:child_process";

// mexoffice v0.2 — kantor harness lokal.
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

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(ROOT, "public");
const MAX_BODY_BYTES = 6_000_000;
const MAX_IMAGE_DATA_URL = 4_000_000;
const MAX_EMPLOYEES = 8;
const MAX_TOOL_STEPS = 12;
const MAX_MEMORY = 12_000;
const APPROVAL_TIMEOUT_MS = 30 * 60_000;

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

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const emptyData = () => ({
  version: 2,
  profile: null,
  employees: [],
  notes: [],
  tasks: [],
  meetings: [],
  officeMemory: "",
  counters: { note: 1, task: 1, meeting: 1 },
});

const emptyBrain = () => ({
  apiKey: "", model: "", baseUrl: "", format: "openai",
  command: "", agentId: "", automationDir: "",
});

const emptyConfig = () => ({
  version: 2,
  mainHarness: "openai",
  permissionMode: "tanya-semua",
  workspaceRoot: "",
  brains: Object.fromEntries(Object.keys(BRAINS).map((id) => [id, emptyBrain()])),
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
  data.version = 2;
  data.employees = (Array.isArray(data.employees) ? data.employees : [])
    .slice(0, MAX_EMPLOYEES)
    .map((employee) => ({
      harnessId: null, permissionMode: null, memory: "", workspace: "",
      ...employee,
    }));
  data.notes = Array.isArray(data.notes) ? data.notes : [];
  data.tasks = Array.isArray(data.tasks) ? data.tasks : [];
  data.meetings = Array.isArray(data.meetings) ? data.meetings : [];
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
  config.version = 2;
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
  return config;
}

await mkdir(DATA_DIR, { recursive: true });
let data = normalizeData(await readJson(DATA_FILE, emptyData));
let config = normalizeConfig(await readJson(CONFIG_FILE, emptyConfig));

// A brain call cannot survive the local server stopping, and neither can
// a permission card somebody was waiting on. Say so plainly.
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
  };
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
  if (!isObject(parsed) || !TOOL_NAMES.has(parsed.tool)) {
    return { error: `Alat tidak dikenal. Alat yang ada: ${[...TOOL_NAMES].join(", ")}.` };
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

const TOOL_INSTRUCTIONS = [
  "Alat mexoffice yang bisa kamu pakai untuk tugas ini:",
  '- list_files {"path":"."} — lihat isi folder kerja',
  '- read_file {"path":"catatan.md"} — baca satu file teks',
  '- write_file {"path":"hasil.md","content":"..."} — tulis satu file',
  '- delete_file {"path":"lama.md"} — hapus satu file',
  '- run_command {"command":"node","args":["--version"]} — satu perintah terminal tanpa shell, di folder kerjamu',
  "",
  "Kalau butuh alat, balas HANYA dengan satu blok seperti ini, tanpa teks lain:",
  "```mexoffice-tool",
  '{"tool":"read_file","args":{"path":"catatan.md"},"reason":"perlu isinya untuk tugas ini"}',
  "```",
  "Satu alat per balasan. Hasil alat (atau penolakan pemilik kantor) akan dikirim balik, lalu kamu lanjut. Pemilik kantor bisa diminta izin dulu sebelum aksi jalan; kalau ditolak, jangan coba mengakali — kerjakan yang bisa tanpa aksi itu dan katakan batasnya.",
  "JANGAN memakai alat bawaan harness/CLI-mu sendiri untuk file, terminal, atau jaringan: semua aksi lewat alat mexoffice di atas supaya izin pemilik kantor berlaku. Kalau tugasnya cukup dijawab dengan teks, jangan pakai alat sama sekali — langsung tulis hasil lengkapnya.",
].join("\n");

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
  return [
    `Kamu adalah ${employee.name}, ${employee.role}, di kantor harness lokal milik ${playerName}. Otakmu: ${BRAINS[brainIdFor(employee)].label}. Folder kerjamu: ${workspaceFor(employee)}`,
    "",
    "Jobdesk yang ditulis pemilik kantor untukmu:",
    employee.jobdesk,
    "",
    "Tim kantor saat ini:",
    teamSummary(),
    memoryBlock(employee) ? `\n${memoryBlock(employee)}` : "",
    "",
    "Batas yang harus jujur:",
    "- Aksi file dan terminal hanya lewat alat mexoffice saat mengerjakan tugas, dan pemilik kantor bisa diminta izin dulu. Aksi kritis selalu minta izin.",
    "- Jangan mengaku sudah membaca file, membuka internet, mengirim pesan, atau mengubah aplikasi lain kalau alat mexoffice tidak benar-benar mengembalikan hasil itu.",
    "- Kalau pekerjaan butuh data terkini atau akses yang tidak ada, katakan batasnya dan minta bahan yang diperlukan. Jangan mengarang fakta, angka, sumber, atau URL.",
    "- Tetap pada jobdesk-mu. Kalau sebagian pekerjaan lebih cocok untuk rekan lain, kerjakan bagianmu dan sebutkan siapa yang cocok untuk sisanya.",
  ].filter((line) => line !== "").join("\n");
}

function appendMemory(current, line) {
  const next = [String(current || "").trim(), line].filter(Boolean).join("\n");
  return next.length > MAX_MEMORY ? next.slice(next.length - MAX_MEMORY) : next;
}

async function runTask(taskId, employee, brief, playerName) {
  const brainId = brainIdFor(employee);
  const system = [
    employeeSystem(employee, playerName),
    "",
    TOOL_INSTRUCTIONS,
    "",
    "Kamu sedang mengerjakan tugas dari papan tugas. Simpan hasil lengkap yang siap dipakai, bukan janji. Tulis teks polos yang rapi dibaca di HP. Ikuti bahasa yang diminta di tugas; kalau tidak disebut, pakai Bahasa Indonesia. Kalau kamu menulis file, sebutkan path-nya di hasil akhir.",
  ].join("\n");
  const messages = [{ role: "user", content: `Tugas dari ${playerName}:\n\n${brief}` }];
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
          { role: "user", content: "Batas langkah alat sudah habis. Tulis hasil akhir sekarang dengan apa yang sudah kamu punya, tanpa alat lagi." },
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
      } else {
        const action = describeAction(employee, request);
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
              const output = await executeTool(employee, request, action);
              actions.push(`✓ ${action.title} — ${action.detail.split("\n")[0]}`);
              toolResult = `Hasil ${request.tool}:\n${output}`;
            } catch (error) {
              actions.push(`✕ Gagal: ${action.title} — ${action.detail.split("\n")[0]}`);
              toolResult = `Alat gagal: ${error instanceof Error ? error.message : "tidak diketahui"}`;
            }
          }
        }
      }
      messages.push(
        { role: "assistant", content: answer },
        { role: "user", content: `${toolResult}\n\nLanjut. Pakai satu alat lagi kalau memang perlu, atau tulis hasil akhir lengkapnya.` },
      );
    }
    const full = actions.length
      ? `${result}\n\n— Aksi alat di tugas ini:\n${actions.join("\n")}`
      : result;
    await mutateData((current) => {
      const task = current.tasks.find((candidate) => candidate.id === taskId);
      if (!task || task.status !== "dikerjakan") return;
      task.status = "selesai";
      task.result = full.slice(0, 60_000);
      task.completedAt = new Date().toISOString();
      const owner = current.employees.find((candidate) => candidate.id === employee.id);
      if (owner) {
        const firstLine = result.split("\n").find((line) => line.trim()) || "";
        owner.memory = appendMemory(
          owner.memory,
          `[${new Date().toISOString().slice(0, 10)}] Tugas: ${brief.replace(/\s+/g, " ").slice(0, 160)} → ${firstLine.slice(0, 200)}`,
        );
      }
    });
  } catch (error) {
    await mutateData((current) => {
      const task = current.tasks.find((candidate) => candidate.id === taskId);
      if (!task || task.status !== "dikerjakan") return;
      task.status = "gagal";
      task.result = error instanceof Error ? error.message : "Harness-nya gagal menjawab.";
      task.completedAt = new Date().toISOString();
    }).catch(() => undefined);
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
    return sendJson(response, 200, { ok: true, name: "mexoffice", version: "0.2.0" });
  }

  if (method === "GET" && pathname === "/api/office") {
    return sendJson(response, 200, {
      profile: data.profile,
      employees: data.employees,
      notes: [...data.notes].sort((a, b) => a.id - b.id),
      tasks: [...data.tasks].sort((a, b) => b.id - a.id).slice(0, 100),
      meetings: [...data.meetings].sort((a, b) => b.id - a.id).slice(0, 50),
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
        "Ini obrolan singkat di kantor, tanpa alat. Jawab isi pesannya secara konkret dalam 1-3 kalimat, maksimal sekitar 55 kata, tanpa markdown. Ikuti bahasa pengguna. Kalau dia meminta pekerjaan yang perlu file, terminal, atau hasil lengkap, arahkan untuk mengirimnya lewat tombol Tugas dan memilih namamu — di sana kamu punya alat mexoffice dengan kartu izin.",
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
      if (current.tasks.some((candidate) => candidate.npcId === employee.id && candidate.status === "dikerjakan")) {
        throw new HttpError(409, `${employee.name} lagi mengerjakan tugas lain. Tunggu selesai dulu ya.`);
      }
      const created = {
        id: current.counters.task++,
        npcId: employee.id,
        brief,
        status: "dikerjakan",
        result: null,
        harnessId: brainIdFor(employee),
        createdAt: new Date().toISOString(),
        completedAt: null,
      };
      current.tasks.push(created);
      return created;
    });
    void runTask(task.id, structuredClone(employee), brief, playerName);
    return sendJson(response, 201, { task });
  }

  const taskMatch = pathname.match(/^\/api\/tasks\/(\d+)$/);
  if (taskMatch && method === "DELETE") {
    const id = Number(taskMatch[1]);
    await mutateData((current) => {
      current.tasks = current.tasks.filter((task) => task.id !== id);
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

server.listen(PORT, HOST, () => {
  console.log(`mexoffice v0.2.0 — kantor harness jalan di http://${HOST}:${PORT}`);
  console.log(`Data lokal: ${DATA_DIR}`);
  console.log("Tekan Ctrl+C untuk berhenti.");
});
