import type { OfficeProfile } from "./office";

/** Every brain an employee can run on, in settings-page order. */
export const BRAIN_OPTIONS = [
  { id: "openai", label: "OpenAI", group: "API provider", note: "Chat Completions" },
  { id: "anthropic", label: "Anthropic", group: "API provider", note: "Messages API" },
  { id: "gemini", label: "Gemini", group: "API provider", note: "GenerateContent" },
  { id: "openrouter", label: "OpenRouter", group: "API provider", note: "Banyak model, satu kunci" },
  { id: "custom", label: "Custom provider", group: "API provider", note: "Base URL sendiri" },
  { id: "claude-code", label: "Claude Code", group: "Agent CLI lokal", note: "CLI terpasang & sudah login" },
  { id: "codex", label: "Codex", group: "Agent CLI lokal", note: "CLI terpasang & sudah login" },
  { id: "opencode", label: "OpenCode", group: "Agent CLI lokal", note: "CLI terpasang & sudah login" },
  { id: "hermes", label: "Hermes Agent", group: "Harness eksternal", note: "API server resmi Hermes" },
  { id: "openclaw", label: "OpenClaw", group: "Harness eksternal", note: "HTTP API resmi Gateway" },
  { id: "openbot", label: "OpenBot", group: "Harness eksternal", note: "Local scripts API resmi" },
  { id: "generic", label: "Adapter generik", group: "Harness eksternal", note: "Endpoint harness lain" },
] as const;

export type BrainId = (typeof BRAIN_OPTIONS)[number]["id"];
export type PermissionMode = "tanya-semua" | "tanya-berbahaya" | "bebas";
export type NoteColor = "kuning" | "pink" | "hijau" | "biru" | "oranye";

export const PERMISSION_OPTIONS: Array<{ id: PermissionMode; label: string; note: string }> = [
  { id: "tanya-semua", label: "Tanya semua", note: "Setiap aksi alat minta izin dulu. Bawaan awal." },
  { id: "tanya-berbahaya", label: "Tanya yang berbahaya", note: "Baca file bebas; tulis file dan terminal ditanya." },
  { id: "bebas", label: "Bebas", note: "Jalan sendiri di folder kerjanya." },
];

export function brainLabel(id: string): string {
  return BRAIN_OPTIONS.find((brain) => brain.id === id)?.label ?? id;
}

export type EmployeeCharacter =
  | { type: "library"; id: string }
  | { type: "upload"; imageDataUrl: string };

export interface Employee {
  id: string;
  name: string;
  role: string;
  jobdesk: string;
  character: EmployeeCharacter;
  /** null = ikuti harness utama kantor. */
  harnessId: BrainId | null;
  /** null = ikuti mode izin kantor. */
  permissionMode: PermissionMode | null;
  memory: string;
  workspace: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeInput {
  name: string;
  role: string;
  jobdesk: string;
  character: EmployeeCharacter;
  harnessId: BrainId | null;
  permissionMode: PermissionMode | null;
  memory: string;
  workspace: string;
}

export interface Note {
  id: number;
  text: string;
  color: NoteColor;
  createdAt: string;
}

export interface OfficeTask {
  id: number;
  npcId: string;
  brief: string;
  status: "dikerjakan" | "selesai" | "gagal";
  result: string | null;
  harnessId?: string;
  createdAt: string;
  completedAt: string | null;
}

export interface Meeting {
  id: number;
  topic: string;
  discussion: Array<{ npcId: string; text: string }>;
  decisions: string[];
  followups: Array<{ npcId: string; task: string }>;
  createdAt: string;
}

/** One permission card an employee is parked on. */
export interface Approval {
  id: string;
  taskId: number;
  npcId: string;
  employeeName: string;
  tool: string;
  title: string;
  detail: string;
  reason: string;
  level: "biasa" | "berisiko" | "kritis";
  criticalReason: string;
  createdAt: string;
}

export interface HarnessStatus {
  mainHarness: BrainId;
  label: string;
  model: string;
  configured: boolean;
  permissionMode: PermissionMode;
}

export interface OfficeData {
  profile: OfficeProfile | null;
  employees: Employee[];
  notes: Note[];
  tasks: OfficeTask[];
  meetings: Meeting[];
  officeMemory: string;
  approvals: Approval[];
  harness: HarnessStatus;
}

export interface BrainConfigView {
  id: BrainId;
  label: string;
  kind: "api" | "custom" | "cli" | "external" | "openbot";
  format: "openai" | "anthropic" | "gemini";
  model: string;
  baseUrl: string;
  command: string;
  agentId: string;
  automationDir: string;
  hasApiKey: boolean;
  apiKeySource: "file" | "env" | null;
  configured: boolean;
}

export interface HarnessSettings {
  mainHarness: BrainId;
  permissionMode: PermissionMode;
  workspaceRoot: string;
  officeMemory: string;
  brains: Record<BrainId, BrainConfigView>;
}

export interface BrainDraft {
  model: string;
  baseUrl: string;
  format: string;
  command: string;
  agentId: string;
  automationDir: string;
  apiKey?: string;
  clearApiKey?: boolean;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(init.headers ?? {}),
    },
  });
  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text) as unknown;
    } catch {
      data = null;
    }
  }
  if (!response.ok) {
    const message =
      data && typeof data === "object" && "error" in data && typeof data.error === "string"
        ? data.error
        : `Server lokal menjawab ${response.status}. Coba lagi ya.`;
    throw new Error(message);
  }
  return data as T;
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  body: JSON.stringify(body),
});

export const api = {
  getOffice: (_args: Record<string, never> = {}) => request<OfficeData>("/api/office"),

  saveProfile: (profile: OfficeProfile) =>
    request<{ profile: OfficeProfile }>("/api/profile", json("PUT", profile)),

  saveOfficeMemory: (officeMemory: string) =>
    request<{ officeMemory: string }>("/api/memory", json("PUT", { officeMemory })),

  answerApproval: (id: string, approved: boolean) =>
    request<{ ok: boolean; approved: boolean }>(
      `/api/approvals/${encodeURIComponent(id)}`,
      json("POST", { approved }),
    ),

  addEmployee: (input: EmployeeInput) =>
    request<{ employee: Employee }>("/api/employees", json("POST", input)),

  updateEmployee: (id: string, input: EmployeeInput) =>
    request<{ employee: Employee }>(`/api/employees/${encodeURIComponent(id)}`, json("PUT", input)),

  deleteEmployee: (id: string) =>
    request<{ ok: boolean }>(`/api/employees/${encodeURIComponent(id)}`, { method: "DELETE" }),

  addNote: (args: { text: string; color: NoteColor }) =>
    request<{ note: Note }>("/api/notes", json("POST", args)),

  updateNote: (args: { id: number; text: string; color: NoteColor }) =>
    request<{ ok: boolean }>(`/api/notes/${args.id}`, json("PUT", args)),

  deleteNote: (args: { id: number }) =>
    request<{ ok: boolean }>(`/api/notes/${args.id}`, { method: "DELETE" }),

  chatWithEmployee: (args: {
    npcId: string;
    message: string;
    history: Array<{ role: "user" | "employee"; text: string }>;
    playerName: string;
    activity: string;
    room: string;
  }) => request<{ reply: string }>("/api/chat", json("POST", args)),

  assignTask: (args: { npcId: string; brief: string; playerName: string }) =>
    request<{ task: OfficeTask }>("/api/tasks", json("POST", args)),

  deleteTask: (args: { id: number }) =>
    request<{ ok: boolean }>(`/api/tasks/${args.id}`, { method: "DELETE" }),

  holdMeeting: (args: { topic: string; playerName: string }) =>
    request<{ meeting: Meeting }>("/api/meetings", json("POST", args)),

  deleteMeeting: (args: { id: number }) =>
    request<{ ok: boolean }>(`/api/meetings/${args.id}`, { method: "DELETE" }),

  getHarness: () => request<HarnessSettings>("/api/settings/harness"),

  saveHarness: (args: {
    mainHarness: BrainId;
    permissionMode: PermissionMode;
    workspaceRoot: string;
    brains: Record<BrainId, BrainDraft>;
  }) => request<HarnessSettings>("/api/settings/harness", json("PUT", args)),

  testBrain: (args: { brain: BrainId } & BrainDraft) =>
    request<{ ok: boolean; brain: BrainId; message: string }>(
      "/api/settings/harness/test",
      json("POST", args),
    ),
};
