import type { OfficeProfile } from "./office";

export type ProviderId = "openai" | "anthropic" | "gemini" | "openrouter";
export type NoteColor = "kuning" | "pink" | "hijau" | "biru" | "oranye";

export type EmployeeCharacter =
  | { type: "library"; id: string }
  | { type: "upload"; imageDataUrl: string };

export interface Employee {
  id: string;
  name: string;
  role: string;
  jobdesk: string;
  character: EmployeeCharacter;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeInput {
  name: string;
  role: string;
  jobdesk: string;
  character: EmployeeCharacter;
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

export interface ProviderStatus {
  activeProvider: ProviderId;
  label: string;
  model: string;
  configured: boolean;
}

export interface OfficeData {
  profile: OfficeProfile | null;
  employees: Employee[];
  notes: Note[];
  tasks: OfficeTask[];
  meetings: Meeting[];
  provider: ProviderStatus;
}

export interface ProviderConfigView {
  id: ProviderId;
  label: string;
  model: string;
  baseUrl: string;
  hasApiKey: boolean;
  apiKeySource: "file" | "env" | null;
}

export interface ProviderSettings {
  activeProvider: ProviderId;
  providers: Record<ProviderId, ProviderConfigView>;
}

export interface ProviderDraft {
  model: string;
  baseUrl: string;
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

  getProviders: () => request<ProviderSettings>("/api/settings/providers"),

  saveProviders: (args: {
    activeProvider: ProviderId;
    providers: Record<ProviderId, ProviderDraft>;
  }) => request<ProviderSettings>("/api/settings/providers", json("PUT", args)),

  testProvider: (args: { provider: ProviderId } & ProviderDraft) =>
    request<{ ok: boolean; provider: ProviderId; model: string; message: string }>(
      "/api/settings/providers/test",
      json("POST", args),
    ),
};
