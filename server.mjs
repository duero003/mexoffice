import { createServer } from "node:http";
import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(ROOT, "public");
const MAX_BODY_BYTES = 6_000_000;
const MAX_IMAGE_DATA_URL = 4_000_000;
const MAX_EMPLOYEES = 8;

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

const PROVIDERS = {
  openai: {
    label: "OpenAI",
    defaultBaseUrl: "https://api.openai.com/v1",
    envKey: "OPENAI_API_KEY",
    envModel: "OPENAI_MODEL",
    envBaseUrl: "OPENAI_BASE_URL",
  },
  anthropic: {
    label: "Anthropic",
    defaultBaseUrl: "https://api.anthropic.com/v1",
    envKey: "ANTHROPIC_API_KEY",
    envModel: "ANTHROPIC_MODEL",
    envBaseUrl: "ANTHROPIC_BASE_URL",
  },
  gemini: {
    label: "Gemini",
    defaultBaseUrl: "https://generativelanguage.googleapis.com/v1beta",
    envKey: "GEMINI_API_KEY",
    envModel: "GEMINI_MODEL",
    envBaseUrl: "GEMINI_BASE_URL",
  },
  openrouter: {
    label: "OpenRouter",
    defaultBaseUrl: "https://openrouter.ai/api/v1",
    envKey: "OPENROUTER_API_KEY",
    envModel: "OPENROUTER_MODEL",
    envBaseUrl: "OPENROUTER_BASE_URL",
  },
};

const LIBRARY_IDS = new Set([
  "robot-muse",
  "character-1",
  "character-2",
  "character-3",
  "character-4",
  "character-5",
  "character-6",
  "character-7",
]);
const NOTE_COLORS = new Set(["kuning", "pink", "hijau", "biru", "oranye"]);
const HAIR_STYLES = new Set(["short", "spiky", "long", "bun", "curly", "bob", "hijab"]);
const ACCESSORIES = new Set(["none", "glasses", "cap", "headphones"]);
const WORSHIP = new Set(["masjid", "gereja", "klenteng", "pura", "vihara", "tenang"]);
const PRAYER_CITIES = new Set([
  "jakarta",
  "bandung",
  "semarang",
  "yogyakarta",
  "surabaya",
  "medan",
  "denpasar",
  "makassar",
  "balikpapan",
  "jayapura",
]);

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const emptyData = () => ({
  version: 1,
  profile: null,
  employees: [],
  notes: [],
  tasks: [],
  meetings: [],
  counters: { note: 1, task: 1, meeting: 1 },
});

const emptyConfig = () => ({
  version: 1,
  activeProvider: "openai",
  providers: Object.fromEntries(
    Object.entries(PROVIDERS).map(([id, provider]) => [
      id,
      { apiKey: "", model: "", baseUrl: "" },
    ]),
  ),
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
  data.employees = Array.isArray(data.employees) ? data.employees.slice(0, MAX_EMPLOYEES) : [];
  data.notes = Array.isArray(data.notes) ? data.notes : [];
  data.tasks = Array.isArray(data.tasks) ? data.tasks : [];
  data.meetings = Array.isArray(data.meetings) ? data.meetings : [];
  data.counters = { note: 1, task: 1, meeting: 1, ...(data.counters || {}) };
  for (const [kind, rows] of [
    ["note", data.notes],
    ["task", data.tasks],
    ["meeting", data.meetings],
  ]) {
    const highest = rows.reduce((max, row) => Math.max(max, Number(row?.id) || 0), 0);
    data.counters[kind] = Math.max(Number(data.counters[kind]) || 1, highest + 1);
  }
  return data;
}

function normalizeConfig(raw) {
  const base = emptyConfig();
  const config = { ...base, ...(raw && typeof raw === "object" ? raw : {}) };
  if (!PROVIDERS[config.activeProvider]) config.activeProvider = "openai";
  config.providers = { ...base.providers, ...(config.providers || {}) };
  for (const [id, provider] of Object.entries(PROVIDERS)) {
    config.providers[id] = {
      apiKey: "",
      model: "",
      baseUrl: "",
      ...(config.providers[id] || {}),
    };
  }
  return config;
}

await mkdir(DATA_DIR, { recursive: true });
let data = normalizeData(await readJson(DATA_FILE, emptyData));
let config = normalizeConfig(await readJson(CONFIG_FILE, emptyConfig));

// A provider call cannot survive the local server stopping. Say so plainly
// instead of leaving an employee working forever.
let interrupted = false;
for (const task of data.tasks) {
  if (task.status === "dikerjakan") {
    task.status = "gagal";
    task.result = "Server lokal berhenti sebelum provider selesai menjawab. Kasih tugasnya lagi ya.";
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
  return {
    name: cleanString(raw.name, "Nama karyawan", { min: 1, max: 40 }),
    role: cleanString(raw.role ?? "", "Jabatan", { max: 60 }) || "Karyawan",
    jobdesk: cleanString(raw.jobdesk, "Jobdesk", { min: 3, max: 2000 }),
    character: cleanCharacter,
  };
}

function envApiKey(id) {
  if (id === "gemini") return process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "";
  return process.env[PROVIDERS[id].envKey] || "";
}

function validateBaseUrl(value, fallback) {
  let url;
  try {
    url = new URL(String(value || fallback).trim() || fallback);
  } catch {
    throw new HttpError(400, "Base URL provider tidak valid.");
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

function effectiveProvider(id, draft = {}) {
  const definition = PROVIDERS[id];
  if (!definition) throw new HttpError(400, "Provider tidak dikenal.");
  const saved = config.providers[id];
  const draftKey = typeof draft.apiKey === "string" ? draft.apiKey.trim() : "";
  const apiKey = draftKey || saved.apiKey || envApiKey(id);
  const apiKeySource = draftKey || saved.apiKey ? "file" : envApiKey(id) ? "env" : null;
  const model = Object.hasOwn(draft, "model")
    ? String(draft.model || "").trim()
    : saved.model || process.env[definition.envModel] || "";
  const baseUrl = validateBaseUrl(
    Object.hasOwn(draft, "baseUrl")
      ? draft.baseUrl
      : saved.baseUrl || process.env[definition.envBaseUrl] || definition.defaultBaseUrl,
    definition.defaultBaseUrl,
  );
  return { id, label: definition.label, apiKey, apiKeySource, model, baseUrl };
}

function providerStatus() {
  const active = effectiveProvider(config.activeProvider);
  return {
    activeProvider: active.id,
    label: active.label,
    model: active.model,
    configured: Boolean(active.apiKey && active.model),
  };
}

function providerSettings() {
  return {
    activeProvider: config.activeProvider,
    providers: Object.fromEntries(
      Object.keys(PROVIDERS).map((id) => {
        const provider = effectiveProvider(id);
        return [
          id,
          {
            id,
            label: provider.label,
            model: provider.model,
            baseUrl: provider.baseUrl,
            hasApiKey: Boolean(provider.apiKey),
            apiKeySource: provider.apiKeySource,
          },
        ];
      }),
    ),
  };
}

function requireConfiguredProvider(id = config.activeProvider, draft = {}) {
  const provider = effectiveProvider(id, draft);
  if (!provider.apiKey) {
    throw new HttpError(
      400,
      `API key ${provider.label} belum diisi. Buka tombol Provider, isi API key dan modelnya, lalu tes koneksi.`,
    );
  }
  if (!provider.model) {
    throw new HttpError(
      400,
      `Model ${provider.label} belum diisi. Buka tombol Provider dan isi nama model dari akunmu.`,
    );
  }
  return provider;
}

function redact(text, secret) {
  let safe = String(text || "").slice(0, 600);
  if (secret) safe = safe.split(secret).join("[API key disembunyikan]");
  return safe.replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer [disembunyikan]");
}

async function fetchProviderJson(url, options, provider) {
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
      body?.message ||
      text ||
      response.statusText;
    throw new HttpError(
      response.status >= 400 && response.status < 500 ? 400 : 502,
      `${provider.label} menolak permintaan (${response.status}): ${redact(raw, provider.apiKey)}`,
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

async function callProvider({
  providerId = config.activeProvider,
  draft = {},
  system,
  messages,
  maxTokens = 1600,
  timeoutMs = 90_000,
}) {
  const provider = requireConfiguredProvider(providerId, draft);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let answer = "";
    if (provider.id === "openai" || provider.id === "openrouter") {
      const endpoint = provider.baseUrl.endsWith("/chat/completions")
        ? provider.baseUrl
        : `${provider.baseUrl}/chat/completions`;
      const body = await fetchProviderJson(
        endpoint,
        {
          method: "POST",
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${provider.apiKey}`,
            "Content-Type": "application/json",
            ...(provider.id === "openrouter" ? { "X-Title": "mexoffice" } : {}),
          },
          body: JSON.stringify({
            model: provider.model,
            messages: [{ role: "system", content: system }, ...messages],
          }),
        },
        provider,
      );
      answer = textFromContent(body?.choices?.[0]?.message?.content);
    } else if (provider.id === "anthropic") {
      const endpoint = provider.baseUrl.endsWith("/messages")
        ? provider.baseUrl
        : `${provider.baseUrl}/messages`;
      const body = await fetchProviderJson(
        endpoint,
        {
          method: "POST",
          signal: controller.signal,
          headers: {
            "x-api-key": provider.apiKey,
            "anthropic-version": "2023-06-01",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: provider.model,
            max_tokens: maxTokens,
            system,
            messages,
          }),
        },
        provider,
      );
      answer = textFromContent(body?.content);
    } else if (provider.id === "gemini") {
      const modelPath = provider.model.startsWith("models/")
        ? provider.model
        : `models/${provider.model}`;
      const encodedModel = modelPath.split("/").map(encodeURIComponent).join("/");
      const endpoint = provider.baseUrl.includes(":generateContent")
        ? provider.baseUrl
        : `${provider.baseUrl}/${encodedModel}:generateContent`;
      const body = await fetchProviderJson(
        endpoint,
        {
          method: "POST",
          signal: controller.signal,
          headers: {
            "x-goog-api-key": provider.apiKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents: messages.map((message) => ({
              role: message.role === "assistant" ? "model" : "user",
              parts: [{ text: message.content }],
            })),
            generationConfig: { maxOutputTokens: maxTokens },
          }),
        },
        provider,
      );
      answer = textFromContent(body?.candidates?.[0]?.content?.parts);
    }

    const cleaned = answer.trim();
    if (!cleaned) {
      throw new HttpError(502, `${provider.label} menjawab kosong. Cek modelnya lalu coba lagi.`);
    }
    return cleaned;
  } catch (error) {
    if (error instanceof HttpError) throw error;
    if (error?.name === "AbortError") {
      throw new HttpError(504, `${provider.label} terlalu lama menjawab. Coba lagi sebentar ya.`);
    }
    throw new HttpError(
      502,
      `Tidak bisa menghubungi ${provider.label}. Cek internet dan base URL-nya. ${redact(error?.message || "", provider.apiKey)}`.trim(),
    );
  } finally {
    clearTimeout(timer);
  }
}

function employeeById(id) {
  const employee = data.employees.find((candidate) => candidate.id === id);
  if (!employee) throw new HttpError(404, "Karyawannya tidak ketemu. Mungkin sudah dihapus.");
  return employee;
}

function teamSummary() {
  if (!data.employees.length) return "Belum ada karyawan lain.";
  return data.employees
    .map((employee) => `- ${employee.name} (${employee.role}): ${employee.jobdesk}`)
    .join("\n");
}

function employeeSystem(employee, playerName) {
  return [
    `Kamu adalah ${employee.name}, ${employee.role}, di kantor virtual lokal milik ${playerName}.`,
    "",
    "Jobdesk yang ditulis pemilik kantor untukmu:",
    employee.jobdesk,
    "",
    "Tim kantor saat ini:",
    teamSummary(),
    "",
    "Batas yang harus jujur:",
    "- Kamu berjalan lewat provider AI pilihan pemilik kantor dan hanya bisa menghasilkan teks di mexoffice v0.1.",
    "- Kamu tidak otomatis bisa membaca file komputer, membuka internet, mengirim pesan, mengunggah, membayar, atau mengubah aplikasi lain. Jangan mengaku sudah melakukannya.",
    "- Kalau pekerjaan butuh data terkini, file, gambar, atau akses yang tidak diberikan di percakapan, katakan batasnya dan minta bahan yang diperlukan. Jangan mengarang fakta, angka, sumber, atau URL.",
    "- Tetap pada jobdesk-mu. Kalau sebagian pekerjaan lebih cocok untuk rekan lain, kerjakan bagianmu dan sebutkan siapa yang cocok untuk sisanya.",
  ].join("\n");
}

async function runTask(taskId, employee, brief, playerName) {
  try {
    const result = await callProvider({
      system: [
        employeeSystem(employee, playerName),
        "",
        "Kamu sedang mengerjakan tugas dari papan tugas. Simpan hasil lengkap yang siap dipakai, bukan janji atau ringkasan bahwa kamu akan mengerjakannya. Tulis teks polos yang rapi dibaca di HP. Ikuti bahasa yang diminta di tugas; kalau tidak disebut, pakai Bahasa Indonesia.",
      ].join("\n"),
      messages: [{ role: "user", content: `Tugas dari ${playerName}:\n\n${brief}` }],
      maxTokens: 4000,
      timeoutMs: 180_000,
    });
    await mutateData((current) => {
      const task = current.tasks.find((candidate) => candidate.id === taskId);
      if (!task || task.status !== "dikerjakan") return;
      task.status = "selesai";
      task.result = result.slice(0, 60_000);
      task.completedAt = new Date().toISOString();
    });
  } catch (error) {
    await mutateData((current) => {
      const task = current.tasks.find((candidate) => candidate.id === taskId);
      if (!task || task.status !== "dikerjakan") return;
      task.status = "gagal";
      task.result = error instanceof Error ? error.message : "Provider gagal menjawab.";
      task.completedAt = new Date().toISOString();
    }).catch(() => undefined);
  }
}

function parseJsonObject(text) {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start < 0 || end <= start) throw new Error("JSON tidak ditemukan");
    return JSON.parse(cleaned.slice(start, end + 1));
  }
}

function validateMeeting(raw, employees) {
  if (!isObject(raw)) throw new Error("Hasil rapat bukan objek");
  const ids = new Set(employees.map((employee) => employee.id));
  const discussion = (Array.isArray(raw.discussion) ? raw.discussion : [])
    .filter((turn) => isObject(turn) && ids.has(turn.npcId) && typeof turn.text === "string")
    .map((turn) => ({ npcId: turn.npcId, text: turn.text.trim().slice(0, 700) }))
    .filter((turn) => turn.text)
    .slice(0, 18);
  const speakers = new Set(discussion.map((turn) => turn.npcId));
  if (!discussion.length || employees.some((employee) => !speakers.has(employee.id))) {
    throw new Error("Tidak semua karyawan bicara");
  }
  const decisions = (Array.isArray(raw.decisions) ? raw.decisions : [])
    .filter((item) => typeof item === "string")
    .map((item) => item.trim().slice(0, 400))
    .filter(Boolean)
    .slice(0, 6);
  const seen = new Set();
  const followups = (Array.isArray(raw.followups) ? raw.followups : [])
    .filter((item) => isObject(item) && ids.has(item.npcId) && typeof item.task === "string")
    .map((item) => ({ npcId: item.npcId, task: item.task.trim().slice(0, 1000) }))
    .filter((item) => item.task && !seen.has(item.npcId) && seen.add(item.npcId))
    .slice(0, employees.length);
  if (!decisions.length) throw new Error("Keputusan rapat kosong");
  return { discussion, decisions, followups };
}

async function holdMeeting(topic, playerName) {
  const employees = [...data.employees];
  if (!employees.length) {
    throw new HttpError(400, "Kantornya masih kosong. Tambah minimal satu karyawan dulu ya.");
  }
  requireConfiguredProvider();
  const turns = Math.min(14, Math.max(4, employees.length * 2));
  const context = [
    data.notes.length
      ? `Catatan papan kantor: ${data.notes.map((note) => `"${note.text}"`).join("; ")}`
      : "",
    data.tasks.length
      ? `Tugas terakhir: ${data.tasks
          .slice(0, 8)
          .map((task) => {
            const owner = employees.find((employee) => employee.id === task.npcId);
            return `${owner?.name || "Karyawan lama"} — ${task.brief} (${task.status})`;
          })
          .join("; ")}`
      : "",
  ].filter(Boolean);

  const system = [
    `Kamu menulis rapat tim kantor virtual lokal milik ${playerName}.`,
    "",
    "Karyawan dan jobdesk yang ditulis pemilik kantor:",
    ...employees.map(
      (employee) =>
        `- id: ${employee.id}\n  nama: ${employee.name}\n  jabatan: ${employee.role}\n  jobdesk: ${employee.jobdesk}`,
    ),
    "",
    "Aturan:",
    "- Bahasa Indonesia santai seperti rekan kerja, kecuali topiknya jelas meminta bahasa lain.",
    `- Buat sekitar ${turns} giliran diskusi. Setiap karyawan wajib bicara minimal sekali dari jobdesk-nya, dan mereka harus menanggapi satu sama lain.`,
    "- Tiap giliran 1-3 kalimat, maksimal sekitar 45 kata. Jangan tulis nama di depan teks karena nama ditampilkan terpisah.",
    "- Bahas topiknya secara konkret. Jangan mengarang data terkini, angka, harga, tanggal, sumber, atau URL. Kalau butuh data yang belum ada, jadikan tindak lanjut untuk meminta atau memeriksa bahan itu.",
    "- Karyawan hanya menghasilkan teks di mexoffice v0.1; jangan membuat mereka mengaku sudah membaca file, browsing, mengirim pesan, atau mengubah aplikasi lain.",
    "- decisions berisi 2-5 keputusan jelas.",
    "- followups berisi tugas teks yang berdiri sendiri, maksimal satu per karyawan, sesuai jobdesk.",
    "- Gunakan npcId persis seperti daftar di atas.",
    "- Balas hanya JSON valid tanpa markdown, dengan bentuk persis:",
    '{"discussion":[{"npcId":"id","text":"..."}],"decisions":["..."],"followups":[{"npcId":"id","task":"..."}]}',
  ].join("\n");
  const prompt = [
    `${playerName} membuka rapat dengan topik:`,
    `"${topic}"`,
    "",
    ...context,
    "",
    "Tulis diskusi, keputusan, dan tindak lanjutnya.",
  ].join("\n");

  let lastError = null;
  let previous = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    const answer = await callProvider({
      system,
      messages: [
        {
          role: "user",
          content:
            attempt === 0
              ? prompt
              : `${prompt}\n\nJawaban sebelumnya belum valid (${lastError?.message || "format salah"}). Perbaiki menjadi JSON valid saja, pastikan semua npcId bicara. Jawaban sebelumnya:\n${previous.slice(0, 6000)}`,
        },
      ],
      maxTokens: 4000,
      timeoutMs: 180_000,
    });
    previous = answer;
    try {
      return validateMeeting(parseJsonObject(answer), employees);
    } catch (error) {
      lastError = error;
    }
  }
  throw new HttpError(
    502,
    "Provider belum mengembalikan notulen yang lengkap. Coba rapat lagi, atau pakai model yang lebih kuat.",
  );
}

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

async function handleApi(request, response, url) {
  const method = request.method || "GET";
  const pathname = url.pathname;
  const body = method === "POST" || method === "PUT" ? await readBody(request) : {};

  if (method === "GET" && pathname === "/api/health") {
    return sendJson(response, 200, { ok: true, name: "mexoffice", version: "0.1.0" });
  }

  if (method === "GET" && pathname === "/api/office") {
    return sendJson(response, 200, {
      profile: data.profile,
      employees: data.employees,
      notes: [...data.notes].sort((a, b) => a.id - b.id),
      tasks: [...data.tasks].sort((a, b) => b.id - a.id).slice(0, 100),
      meetings: [...data.meetings].sort((a, b) => b.id - a.id).slice(0, 50),
      provider: providerStatus(),
    });
  }

  if (method === "PUT" && pathname === "/api/profile") {
    const profile = validateProfile(body);
    await mutateData((current) => {
      current.profile = profile;
    });
    return sendJson(response, 200, { profile });
  }

  if (method === "POST" && pathname === "/api/employees") {
    const input = validateEmployee(body);
    const employee = await mutateData((current) => {
      if (current.employees.length >= MAX_EMPLOYEES) {
        throw new HttpError(400, "Versi 0.1 menampung maksimal 8 karyawan, sesuai kursi ruang rapat.");
      }
      const now = new Date().toISOString();
      const created = { id: randomUUID(), ...input, createdAt: now, updatedAt: now };
      current.employees.push(created);
      return created;
    });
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
      const created = {
        id: current.counters.note++,
        text,
        color,
        createdAt: new Date().toISOString(),
      };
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
    const reply = await callProvider({
      system: [
        employeeSystem(employee, playerName),
        activity ? `Saat ini kamu lagi: ${activity}.` : "",
        room ? `${playerName} sedang berada di ${room}.` : "",
        "",
        "Ini obrolan singkat di kantor. Jawab isi pesannya secara konkret dalam 1-3 kalimat, maksimal sekitar 55 kata, tanpa markdown. Ikuti bahasa pengguna. Kalau dia meminta pekerjaan yang perlu hasil lengkap, arahkan untuk mengirimnya lewat tombol Tugas dan memilih namamu.",
      ]
        .filter(Boolean)
        .join("\n"),
      messages: [...history, { role: "user", content: message }],
      maxTokens: 600,
      timeoutMs: 90_000,
    });
    return sendJson(response, 200, { reply });
  }

  if (method === "POST" && pathname === "/api/tasks") {
    const employee = employeeById(cleanString(body.npcId, "Karyawan", { min: 1, max: 100 }));
    const brief = cleanString(body.brief, "Tugas", { min: 1, max: 4000 });
    const playerName = cleanString(body.playerName || "Pemilik", "Nama pemilik", { min: 1, max: 40 });
    requireConfiguredProvider();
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

  if (method === "GET" && pathname === "/api/settings/providers") {
    return sendJson(response, 200, providerSettings());
  }

  if (method === "PUT" && pathname === "/api/settings/providers") {
    if (!PROVIDERS[body.activeProvider]) throw new HttpError(400, "Provider aktif tidak dikenal.");
    if (!isObject(body.providers)) throw new HttpError(400, "Pengaturan provider tidak valid.");
    const drafts = {};
    for (const [id, definition] of Object.entries(PROVIDERS)) {
      const draft = isObject(body.providers[id]) ? body.providers[id] : {};
      drafts[id] = {
        model: cleanString(draft.model ?? "", `Model ${definition.label}`, { max: 200 }),
        baseUrl: validateBaseUrl(draft.baseUrl, definition.defaultBaseUrl),
        apiKey: typeof draft.apiKey === "string" ? draft.apiKey.trim() : "",
        clearApiKey: Boolean(draft.clearApiKey),
      };
      if (drafts[id].apiKey.length > 1000) throw new HttpError(400, `API key ${definition.label} terlalu panjang.`);
    }
    await mutateConfig((current) => {
      current.activeProvider = body.activeProvider;
      for (const id of Object.keys(PROVIDERS)) {
        const saved = current.providers[id];
        saved.model = drafts[id].model;
        saved.baseUrl = drafts[id].baseUrl;
        if (drafts[id].clearApiKey) saved.apiKey = "";
        else if (drafts[id].apiKey) saved.apiKey = drafts[id].apiKey;
      }
    });
    return sendJson(response, 200, providerSettings());
  }

  if (method === "POST" && pathname === "/api/settings/providers/test") {
    const providerId = body.provider;
    if (!PROVIDERS[providerId]) throw new HttpError(400, "Provider tidak dikenal.");
    const draft = {
      model: cleanString(body.model ?? "", "Model", { max: 200 }),
      baseUrl: validateBaseUrl(body.baseUrl, PROVIDERS[providerId].defaultBaseUrl),
      apiKey: typeof body.apiKey === "string" ? body.apiKey.trim() : "",
    };
    const provider = requireConfiguredProvider(providerId, draft);
    await callProvider({
      providerId,
      draft,
      system: "Kamu sedang dites oleh mexoffice. Balas sangat singkat.",
      messages: [{ role: "user", content: "Balas hanya: OK" }],
      maxTokens: 128,
      timeoutMs: 45_000,
    });
    return sendJson(response, 200, {
      ok: true,
      provider: providerId,
      model: provider.model,
      message: `${provider.label} tersambung dengan model ${provider.model}.`,
    });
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
  console.log(`mexoffice v0.1.0 jalan di http://${HOST}:${PORT}`);
  console.log(`Data lokal: ${DATA_DIR}`);
  console.log("Tekan Ctrl+C untuk berhenti.");
});
