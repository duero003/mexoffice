import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { OneScreen } from "./layout";
import {
  api,
  type Employee,
  type EmployeeInput,
  type Meeting,
  type Note,
  type NoteColor,
  type OfficeTask,
  type ProviderId,
  type ProviderSettings,
  type ProviderStatus,
} from "./api";
import {
  CHARACTER_LIBRARY,
  MAX_EMPLOYEES,
  NOTE_HEX,
  OfficeGame,
  ROOMS,
  ROOM_ZONES,
  dayPhaseLabel,
  displayZone,
  drawAvatar,
  hasInterior,
  libraryCharacter,
  type Accessory,
  type Appearance,
  type HairStyle,
  type InteriorRoomId,
  type NpcDef,
  type OfficeProfile,
  type RoomZone,
} from "./office";
import { RoomInterior, type InteriorHudPerson } from "./room3d";
import {
  PRAYER_CITIES,
  WORSHIP,
  WORSHIP_CHOICES,
  formatMinutes,
  prayerState,
  type PrayerCityId,
  type WorshipKind,
} from "./worship";
import {
  TOUR_FORMATS,
  TOUR_SEND_LIMIT_BYTES,
  buildTourTimeline,
  centreCrop,
  drawTourBlack,
  drawTourCrop,
  formatTourBytes,
  formatTourClock,
  interpolateTourCamera,
  tourEstimatedBytes,
  tourExtension,
  tourFade,
  tourRecordingSupport,
  tourSlug,
  tourVideoBitsPerSecond,
  type TourFormat,
  type TourMode,
  type TourOfficeSpec,
  type TourSegment,
  type TourSettings,
} from "./tour";

/** The same input limits the local server enforces. */
const LIMITS = {
  chat: 1000,
  task: 4000,
  meetingTopic: 500,
  note: 280,
  name: 40,
  officeName: 60,
  status: 80,
  role: 60,
  jobdesk: 2000,
  model: 200,
  baseUrl: 500,
  apiKey: 1000,
} as const;

type Panel = "tim" | "tugas" | "papan" | "karakter" | "rapat" | "provider" | "karyawan" | null;
interface MeetingSession {
  topic: string;
  phase: "kumpul" | "diskusi" | "selesai" | "gagal";
  meeting: Meeting | null;
  turn: number;
  error: string;
  startedAt: number;
}
type Task = OfficeTask;
type ChatTurn = { role: "user" | "employee"; text: string };
interface TourUiState {
  elapsed: number;
  duration: number;
  label: string;
  format: TourFormat;
}
interface TourResult {
  url: string;
  filename: string;
  size: number;
  duration: number;
  label: string;
  format: TourFormat;
  mimeType: string;
  notice: string;
}
/** Everything one recording owns, kept out of React's per-frame path. */
interface ActiveTour {
  settings: TourSettings;
  timeline: TourSegment[];
  recorder: MediaRecorder;
  stream: MediaStream;
  output: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  chunks: Blob[];
  mimeType: string | null;
  startedAt: number;
  elapsed: number;
  label: string;
  timer: ReturnType<typeof setInterval> | null;
  lastDrawAt: number;
  lastUiAt: number;
  interiorRoomId: InteriorRoomId | null;
  interiorFailed: boolean;
  cancelled: boolean;
  stopping: boolean;
  finished: boolean;
  notice: string;
  error: string;
  resultLabel: string;
  filenameBase: string;
  wakeLock: WakeLockSentinel | null;
}

const GENERIC_LOOK: Appearance = {
  skin: "#d99c6a",
  hairStyle: "short",
  hairColor: "#241a14",
  shirt: "#1f8a80",
  pants: "#2e3a4a",
  accessory: "none",
};

const DEFAULT_PROFILE: OfficeProfile = {
  ...GENERIC_LOOK,
  displayName: "Pemilik",
  officeName: "Kantor Virtual",
  status: "",
  worship: "masjid",
  prayerCity: "jakarta",
};

const EMOTES: Array<{ symbol: string; label: string }> = [
  { symbol: "👋", label: "Lambai tangan" },
  { symbol: "😂", label: "Ketawa" },
  { symbol: "💡", label: "Dapat ide" },
  { symbol: "🎉", label: "Rayakan" },
  { symbol: "❤️", label: "Kirim hati" },
];

function Icon({ d, size = 17 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
const ICONS = {
  tim: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
  papan: "M4 4h16v12H4z M4 20h16 M12 16v4 M8 8h5 M8 11.5h8",
  karakter: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
  tutup: "M18 6 6 18 M6 6l12 12",
  kirim: "M22 2 11 13 M22 2l-7 20-4-9-9-4z",
  pin: "M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
  rapat: "M3 4h18v11H3z M12 15v3 M8 21l4-3 4 3 M7 11l3-3 2.5 2L16 7",
  kembali: "M19 12H5 M11 6l-6 6 6 6",
  zoom: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3 M11 8v6 M8 11h6",
  masuk: "M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5 M3 12h12 M11 8l4 4-4 4",
  putarKiri: "M9 14 4 9l5-5 M4 9h10a6 6 0 0 1 0 12h-3",
  putarKanan: "m15 14 5-5-5-5 M20 9H10a6 6 0 0 0 0 12h3",
  zoomKeluar: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3 M8 11h6",
  aturUlang: "M12 3v3 M12 18v3 M3 12h3 M18 12h3 M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  kamera: "M4 8V5a1 1 0 0 1 1-1h3 M16 4h3a1 1 0 0 1 1 1v3 M20 16v3a1 1 0 0 1-1 1h-3 M8 20H5a1 1 0 0 1-1-1v-3 M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  tugas: "M9 3h6v3H9z M9 4.5H6.5A1.5 1.5 0 0 0 5 6v13.5A1.5 1.5 0 0 0 6.5 21h11A1.5 1.5 0 0 0 19 19.5V6a1.5 1.5 0 0 0-1.5-1.5H15 M9 13.5l2 2 4-4.5",
  provider: "M4 21v-7 M4 10V3 M12 21v-9 M12 8V3 M20 21v-5 M20 12V3 M2 14h4 M10 8h4 M18 16h4",
  tambah: "M12 5v14 M5 12h14",
  upload: "M12 16V4 M7 9l5-5 5 5 M4 20h16",
};

const AVATAR_BGS = ["#c3e2ec", "#f6cdbd", "#ecd3e0", "#c4d8ea", "#cfe3c8", "#f2e2b8", "#d3dbe6", "#c9c3de"];
function avatarBg(id: string): string {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return AVATAR_BGS[hash % AVATAR_BGS.length] ?? "#c3e2ec";
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

/** A hired employee, in the shape the living office draws and walks. */
function employeeToNpc(employee: Employee, index: number): NpcDef {
  const library = employee.character.type === "library" ? libraryCharacter(employee.character.id) : null;
  return {
    id: employee.id,
    name: employee.name,
    role: employee.role,
    jobdesk: employee.jobdesk,
    about: employee.jobdesk,
    look: library
      ? library.look
      : { ...GENERIC_LOOK, imageUrl: employee.character.type === "upload" ? employee.character.imageDataUrl : undefined },
    homeActivity: "Di mejanya",
    lines: [`Halo! Aku ${employee.name}, ${employee.role}. Tanya aku sesuai jobdesk yang kamu tulis ya.`],
    bubbles: library?.isRobot
      ? ["Siap membantu.", "Memeriksa jadwal…", "Semua aman.", "Satu-satu ya."]
      : ["Fokus dulu…", "Catat, catat.", "Satu-satu ya.", "Kopi dulu?"],
    homeIndex: index,
    isRobot: Boolean(library?.isRobot),
  };
}

/** Downscale an uploaded full-body character before it is stored locally. */
async function characterImageFromFile(file: File): Promise<string> {
  if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
    throw new Error("Gambarnya harus PNG, JPG, WebP, atau GIF.");
  }
  if (file.size > 12_000_000) throw new Error("Gambarnya terlalu besar. Pakai file di bawah 12 MB ya.");
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const candidate = new Image();
      candidate.onload = () => resolve(candidate);
      candidate.onerror = () => reject(new Error("Gambarnya tidak bisa dibaca. Coba file lain ya."));
      candidate.src = url;
    });
    if (!image.naturalWidth || !image.naturalHeight) throw new Error("Gambarnya kosong. Coba file lain ya.");
    const scale = Math.min(1, 640 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Browser ini belum bisa mengolah gambarnya.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(url);
  }
}

function Avatar({ look, bg, className = "" }: { look: Appearance; bg: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (ref.current) drawAvatar(ref.current, look, bg);
  }, [look, bg]);
  return <canvas ref={ref} width={168} height={196} className={className} aria-hidden="true" />;
}

export function App() {
  const queryClient = useQueryClient();
  const office = useQuery({
    queryKey: ["office"],
    queryFn: () => api.getOffice({}),
    // While somebody is working, keep an eye out for the finished job.
    refetchInterval: (query) =>
      query.state.data?.tasks.some((t) => t.status === "dikerjakan") ? 4000 : false,
  });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<OfficeGame | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [taskFor, setTaskFor] = useState<string>("");
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [deletingEmployeeId, setDeletingEmployeeId] = useState<string | null>(null);
  const [setupHidden, setSetupHidden] = useState(false);
  const npcsRef = useRef<NpcDef[]>([]);
  const taskStatusRef = useRef<Map<number, string> | null>(null);
  const [dialogue, setDialogue] = useState<{ npc: NpcDef } | null>(null);
  const [conversations, setConversations] = useState<Record<string, ChatTurn[]>>({});
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [chatError, setChatError] = useState("");
  const [ask, setAsk] = useState("");
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState("");
  const [chat, setChat] = useState("");
  const [snap, setSnap] = useState<ReturnType<OfficeGame["snapshot"]> | null>(null);
  const [hintSeen, setHintSeen] = useState(false);
  const [session, setSession] = useState<MeetingSession | null>(null);
  const [openMeetingId, setOpenMeetingId] = useState<number | null>(null);
  const meetingSeq = useRef(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [forcedHour, setForcedHour] = useState<number | null>(null);
  const [debugOpen, setDebugOpen] = useState(false);
  const [focusedRoomId, setFocusedRoomId] = useState<string | null>(null);
  const [interiorRoom, setInteriorRoom] = useState<InteriorRoomId | null>(null);
  const clockTaps = useRef({ count: 0, last: 0 });
  const [recordOpen, setRecordOpen] = useState(false);
  const [tourMode, setTourMode] = useState<TourMode>("kantor");
  const [tourRoomId, setTourRoomId] = useState<InteriorRoomId>("rapat");
  const [tourDuration, setTourDuration] = useState(35);
  const [tourFormat, setTourFormat] = useState<TourFormat>("vertikal");
  const [tourError, setTourError] = useState("");
  const [tourUi, setTourUi] = useState<TourUiState | null>(null);
  const [tourResult, setTourResult] = useState<TourResult | null>(null);
  const activeTourRef = useRef<ActiveTour | null>(null);
  const interiorEngineRef = useRef<RoomInterior | null>(null);
  const recordingSupport = useMemo(() => tourRecordingSupport(), []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 4200);
  }, []);

  const savedProfile = office.data?.profile;
  const profile: OfficeProfile = useMemo(
    () => ({ ...DEFAULT_PROFILE, ...(savedProfile ?? {}), sprite: undefined }),
    [savedProfile],
  );
  const employees = useMemo(() => office.data?.employees ?? [], [office.data?.employees]);
  const npcs = useMemo(() => employees.map(employeeToNpc), [employees]);
  npcsRef.current = npcs;
  const notes = office.data?.notes ?? [];
  const tasks = office.data?.tasks ?? [];
  const meetings = office.data?.meetings ?? [];
  const provider: ProviderStatus = office.data?.provider ?? {
    activeProvider: "openai",
    label: "OpenAI",
    model: "",
    configured: false,
  };
  const runningTasks = tasks.filter((t) => t.status === "dikerjakan");
  const ready = Boolean(office.data);
  const openAddEmployee = () => {
    setEditingEmployee(null);
    setPanel("karyawan");
  };

  // Boot the office once the saved avatar and board are in.
  useEffect(() => {
    if (!ready || !canvasRef.current || gameRef.current) return;
    const game = new OfficeGame(canvasRef.current, profile, {
      onTalk: (id) => {
        const npc = npcsRef.current.find((n) => n.id === id);
        if (!npc) return;
        setChatError("");
        setAsk("");
        // First time we meet, they open with something of their own; after
        // that the conversation is whatever the two of you actually said.
        setConversations((all) =>
          all[npc.id]?.length
            ? all
            : { ...all, [npc.id]: [{ role: "employee", text: npc.lines[Math.floor(Math.random() * npc.lines.length)] ?? "Halo!" }] },
        );
        setDialogue({ npc });
      },
      onOpenNotes: () => setPanel("papan"),
      onOpenMeeting: () => setPanel("rapat"),
      onToast: showToast,
      onRoomFocus: (id) => {
        setFocusedRoomId(id);
        if (id) setHintSeen(true);
        if (gameRef.current) setSnap(gameRef.current.snapshot());
      },
    }, npcsRef.current);
    gameRef.current = game;
    setSnap(game.snapshot());
    return () => {
      game.destroy();
      gameRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, showToast]);

  useEffect(() => {
    gameRef.current?.setProfile(profile);
  }, [profile]);
  useEffect(() => {
    gameRef.current?.setNotes(notes);
  }, [notes]);
  useEffect(() => {
    gameRef.current?.setEmployees(npcs);
    if (taskFor && !npcs.some((npc) => npc.id === taskFor)) setTaskFor(npcs[0]?.id ?? "");
    if (!taskFor && npcs[0]) setTaskFor(npcs[0].id);
    setDialogue((current) =>
      current && !npcs.some((npc) => npc.id === current.npc.id) ? null : current,
    );
  }, [npcs, taskFor]);
  // Whoever has a real job running heads to their desk and works on it.
  useEffect(() => {
    gameRef.current?.setWorking(
      Object.fromEntries(
        tasks
          .filter((t) => t.status === "dikerjakan")
          .map((t) => [t.npcId, `Ngerjain tugas: ${t.brief.length > 42 ? `${t.brief.slice(0, 42)}…` : t.brief}`]),
      ),
    );
    const before = taskStatusRef.current;
    if (before) {
      for (const t of tasks) {
        if (before.get(t.id) === "dikerjakan" && t.status === "selesai") {
          const npc = npcsRef.current.find((n) => n.id === t.npcId);
          showToast(`Tugas ${npc?.name ?? "tim"} selesai! Hasilnya ada di papan tugas.`);
          gameRef.current?.npcSay(t.npcId, "Selesai! Cek papan tugas ya ✅");
        } else if (before.get(t.id) === "dikerjakan" && t.status === "gagal") {
          const npc = npcsRef.current.find((n) => n.id === t.npcId);
          showToast(`Tugas ${npc?.name ?? "tim"} belum berhasil. Coba kasih lagi dari papan tugas.`);
        }
      }
    }
    taskStatusRef.current = new Map(tasks.map((t) => [t.id, t.status]));
  }, [tasks, showToast]);
  useEffect(() => {
    const id = setInterval(() => {
      if (!gameRef.current) return;
      const next = gameRef.current.snapshot();
      // Only re-render the HUD when something actually changed — the
      // canvas is busy enough without React repainting four times a second.
      setSnap((before) => (JSON.stringify(before) === JSON.stringify(next) ? before : next));
    }, 300);
    return () => clearInterval(id);
  }, []);

  // The HUD clock (and the siang-malam light behind it) is real time.
  useEffect(() => {
    const id = setInterval(() => {
      setNow((before) => {
        const next = new Date();
        return next.getMinutes() === before.getMinutes() && next.getHours() === before.getHours() ? before : next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    gameRef.current?.setForcedHour(forcedHour);
  }, [forcedHour, ready]);

  // Inside a room the office keeps living, but only the 3D scene is drawn.
  useEffect(() => {
    gameRef.current?.setInteriorActive(Boolean(interiorRoom));
  }, [interiorRoom]);

  const enterRoom = (id: InteriorRoomId) => {
    setHintSeen(true);
    setDialogue(null);
    setPanel(null);
    setInteriorRoom(id);
  };

  /** Five quick taps on the clock open the hidden siang-malam debug. */
  const tapClock = () => {
    const at = Date.now();
    clockTaps.current.count = at - clockTaps.current.last > 2500 ? 1 : clockTaps.current.count + 1;
    clockTaps.current.last = at;
    if (clockTaps.current.count >= 5) {
      clockTaps.current.count = 0;
      setDebugOpen((open) => !open);
    }
  };

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["office"] });

  const tourRoomName = useCallback(
    (id: string) => {
      const zone = ROOM_ZONES.find((candidate) => candidate.id === id);
      return zone ? displayZone(zone, profile.worship).name : id;
    },
    [profile.worship],
  );

  /**
   * Copy one living canvas into the recorded one, at most thirty times
   * a second. Panels, buttons, and the REC indicator are DOM around the
   * canvases, so they cannot appear in the file even by accident.
   */
  const drawTourSource = (active: ActiveTour, source: HTMLCanvasElement, force = false) => {
    const at = performance.now();
    if (!force && at - active.lastDrawAt < 31) return;
    active.lastDrawAt = at;
    const format = TOUR_FORMATS[active.settings.format];
    drawTourCrop(
      active.ctx,
      source,
      format.width,
      format.height,
      tourFade(active.timeline, active.elapsed, active.settings.duration),
    );
  };
  const drawTourBlackFrame = (active: ActiveTour, force = false) => {
    const at = performance.now();
    if (!force && at - active.lastDrawAt < 31) return;
    active.lastDrawAt = at;
    const format = TOUR_FORMATS[active.settings.format];
    drawTourBlack(active.ctx, format.width, format.height);
  };

  const finishTour = (active: ActiveTour) => {
    if (active.finished) return;
    active.finished = true;
    if (active.timer) clearInterval(active.timer);
    interiorEngineRef.current?.setCaptureSink(null);
    active.stream.getTracks().forEach((track) => track.stop());
    active.output.remove();
    void active.wakeLock?.release().catch(() => undefined);
    gameRef.current?.setTourCamera(null);
    if (activeTourRef.current === active) activeTourRef.current = null;
    setInteriorRoom(null);
    setTourUi(null);
    if (active.cancelled) {
      showToast("Rekaman tur dibatalkan.");
      return;
    }
    if (active.error) {
      setTourError(active.error);
      setRecordOpen(true);
      return;
    }
    const mimeType = active.recorder.mimeType || active.mimeType || "video/webm";
    const blob = new Blob(active.chunks, { type: mimeType });
    if (!blob.size) {
      setTourError("Rekamannya kosong di perangkat ini. Coba lagi, atau pakai Chrome atau Safari versi terbaru ya.");
      setRecordOpen(true);
      return;
    }
    setTourResult({
      url: URL.createObjectURL(blob),
      filename: `${active.filenameBase}.${tourExtension(mimeType)}`,
      size: blob.size,
      duration: active.elapsed,
      label: active.resultLabel,
      format: active.settings.format,
      mimeType,
      notice: active.notice,
    });
  };

  const stopTour = (cancelled = false) => {
    const active = activeTourRef.current;
    if (!active || active.stopping) return;
    active.cancelled = cancelled;
    active.stopping = true;
    if (active.timer) clearInterval(active.timer);
    try {
      if (active.recorder.state !== "inactive") active.recorder.stop();
      else finishTour(active);
    } catch {
      finishTour(active);
    }
  };

  const runTourFrame = (active: ActiveTour, at: number) => {
    if (activeTourRef.current !== active || active.stopping) return;
    const game = gameRef.current;
    const canvas = canvasRef.current;
    if (!game || !canvas) {
      active.error = "Kantornya terputus di tengah rekaman. Coba rekam lagi ya.";
      stopTour(false);
      return;
    }
    active.elapsed = Math.min(active.settings.duration, Math.max(0, (at - active.startedAt) / 1000));
    const segment =
      active.timeline.find((candidate) => active.elapsed >= candidate.start && active.elapsed < candidate.end) ??
      active.timeline[active.timeline.length - 1];
    if (!segment) {
      stopTour(false);
      return;
    }
    active.label = segment.label;
    const progress = (active.elapsed - segment.start) / Math.max(0.001, segment.end - segment.start);
    const aspect = TOUR_FORMATS[active.settings.format].aspect;
    const applyOffice = (from: TourOfficeSpec, to: TourOfficeSpec) => {
      if (active.interiorRoomId) {
        active.interiorRoomId = null;
        interiorEngineRef.current?.setCaptureSink(null);
        setInteriorRoom(null);
      }
      game.setTourCamera(
        interpolateTourCamera(
          game.tourCameraFor(from.rooms, aspect, from),
          game.tourCameraFor(to.rooms, aspect, to),
          progress,
        ),
      );
      drawTourSource(active, canvas);
    };

    if (segment.kind === "office") {
      applyOffice(segment.from, segment.to);
    } else if (active.interiorFailed) {
      // A device without WebGL still gets a complete, moving tour.
      applyOffice(
        { rooms: [segment.roomId], fill: 0.54, zoom: 1, panX: -0.08, panY: 0 },
        { rooms: [segment.roomId], fill: 0.68, zoom: 1.08, panX: 0.08, panY: 0 },
      );
    } else {
      if (active.interiorRoomId !== segment.roomId) {
        active.interiorRoomId = segment.roomId;
        setInteriorRoom(segment.roomId);
        drawTourBlackFrame(active, true);
      }
      const engine = interiorEngineRef.current;
      if (engine) engine.setTourProgress(progress, segment.sweepDegrees);
      else drawTourBlackFrame(active);
    }

    if (at - active.lastUiAt >= 100 || active.elapsed >= active.settings.duration) {
      active.lastUiAt = at;
      setTourUi({
        elapsed: active.elapsed,
        duration: active.settings.duration,
        label: active.label,
        format: active.settings.format,
      });
    }
    if (active.elapsed >= active.settings.duration) {
      if (segment.kind === "office") drawTourSource(active, canvas, true);
      stopTour(false);
      return;
    }
  };

  const handleInteriorEngine = (engine: RoomInterior | null) => {
    interiorEngineRef.current = engine;
    const active = activeTourRef.current;
    if (engine && active) {
      engine.setCaptureSink((source) => {
        if (activeTourRef.current === active && !active.stopping && active.interiorRoomId) {
          drawTourSource(active, source);
        }
      });
    }
  };
  const handleInteriorFailed = () => {
    const active = activeTourRef.current;
    if (!active) return;
    active.interiorFailed = true;
    active.interiorRoomId = null;
    active.notice = "Interior 360° tidak bisa dibuka di perangkat ini, jadi bagian itu tetap memakai tampilan isometrik.";
    setInteriorRoom(null);
  };

  // A backgrounded webview stops painting. Save the clean footage that
  // exists instead of letting the recorder collect a frozen stretch.
  useEffect(() => {
    const onVisibility = () => {
      const active = activeTourRef.current;
      if (!document.hidden || !active || active.stopping) return;
      active.notice = "Rekaman berhenti saat aplikasi pindah ke belakang, jadi yang tersimpan hanya bagian sebelum itu.";
      stopTour(false);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
    // stopTour only touches refs and stable setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () => () => {
      const active = activeTourRef.current;
      if (!active) return;
      active.cancelled = true;
      if (active.timer) clearInterval(active.timer);
      interiorEngineRef.current?.setCaptureSink(null);
      if (active.recorder.state !== "inactive") active.recorder.stop();
      active.stream.getTracks().forEach((track) => track.stop());
      void active.wakeLock?.release().catch(() => undefined);
      gameRef.current?.setTourCamera(null);
    },
    [],
  );

  const openTour = (roomId?: string) => {
    setHintSeen(true);
    setTourError("");
    const selected =
      roomId && hasInterior(roomId)
        ? roomId
        : focusedRoomId && hasInterior(focusedRoomId)
          ? focusedRoomId
          : null;
    if (selected) {
      setTourMode("ruangan");
      setTourRoomId(selected);
    }
    setRecordOpen(true);
  };

  const closeTourResult = () => {
    if (tourResult) URL.revokeObjectURL(tourResult.url);
    setTourResult(null);
  };

  const startTour = () => {
    if (activeTourRef.current) return;
    const game = gameRef.current;
    const canvas = canvasRef.current;
    if (!game || !canvas) {
      setTourError("Kantornya belum siap direkam. Tunggu sebentar lalu coba lagi ya.");
      return;
    }
    const support = tourRecordingSupport();
    if (!support.supported) {
      setTourError("Perangkat ini belum bisa merekam video dari kantor. Coba Chrome atau Safari versi terbaru ya.");
      return;
    }
    const settings: TourSettings = {
      mode: tourMode,
      roomId: tourRoomId,
      duration: tourDuration,
      format: tourFormat,
    };
    const format = TOUR_FORMATS[settings.format];
    const output = document.createElement("canvas");
    output.width = format.width;
    output.height = format.height;
    // In the page, but never visible: some browsers only capture a
    // canvas that is really attached, and the bitmap keeps its full
    // 720p size however small its CSS box is.
    output.setAttribute("aria-hidden", "true");
    output.style.cssText =
      "position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:0;pointer-events:none;z-index:-1";
    document.body.appendChild(output);
    const ctx = output.getContext("2d", { alpha: false });
    if (!ctx) {
      output.remove();
      setTourError("Kanvas videonya belum bisa disiapkan di perangkat ini. Coba browser lain ya.");
      return;
    }
    let stream: MediaStream | null = null;
    let recorder: MediaRecorder;
    try {
      // A frame whenever the canvas changes; the tour draws thirty a
      // second itself, so no second browser timer can starve it.
      stream = output.captureStream();
      recorder = new MediaRecorder(stream, {
        ...(support.mimeType ? { mimeType: support.mimeType } : {}),
        // Bitrate follows the chosen duration, so even a 90-second
        // tour lands under the chat's 25 MB sending limit.
        videoBitsPerSecond: tourVideoBitsPerSecond(settings.duration),
      });
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      output.remove();
      setTourError("Perekam videonya belum bisa dimulai di perangkat ini. Coba browser lain ya.");
      return;
    }
    if (!stream) return;

    const timeline = buildTourTimeline(settings, tourRoomName, session ? "rapat" : "atrium");
    const resultLabel = settings.mode === "ruangan" ? tourRoomName(settings.roomId) : "Kantor penuh";
    const stamp = new Date();
    const pad = (value: number) => String(value).padStart(2, "0");
    const active: ActiveTour = {
      settings,
      timeline,
      recorder,
      stream,
      output,
      ctx,
      chunks: [],
      mimeType: support.mimeType,
      startedAt: performance.now(),
      elapsed: 0,
      label: timeline[0]?.label ?? "Kantor penuh",
      timer: null,
      lastDrawAt: 0,
      lastUiAt: 0,
      interiorRoomId: null,
      interiorFailed: false,
      cancelled: false,
      stopping: false,
      finished: false,
      notice: "",
      error: "",
      resultLabel,
      filenameBase: `tur-${tourSlug(resultLabel)}-${settings.format}-${stamp.getFullYear()}-${pad(stamp.getMonth() + 1)}-${pad(stamp.getDate())}-${pad(stamp.getHours())}${pad(stamp.getMinutes())}`,
      wakeLock: null,
    };

    setPanel(null);
    setDialogue(null);
    setDebugOpen(false);
    setToast("");
    setRecordOpen(false);
    setTourError("");
    setInteriorRoom(null);
    if (tourResult) {
      URL.revokeObjectURL(tourResult.url);
      setTourResult(null);
    }
    game.returnCameraToPlayer();
    // Mex really walks there; nobody is teleported for the camera. In a
    // meeting he is already at the table, so the tour leaves him seated.
    if (!session) game.walkToRoom(settings.mode === "ruangan" ? settings.roomId : "atrium");

    activeTourRef.current = active;
    setTourUi({ elapsed: 0, duration: settings.duration, label: active.label, format: settings.format });
    recorder.ondataavailable = (event) => {
      if (event.data.size) active.chunks.push(event.data);
    };
    recorder.onerror = () => {
      active.error = "Rekamannya terputus di tengah. Coba lagi, atau pilih durasi yang lebih pendek ya.";
      if (!active.stopping) stopTour(false);
    };
    recorder.onstop = () => finishTour(active);
    drawTourBlack(ctx, format.width, format.height);
    try {
      recorder.start(1000);
    } catch {
      active.error = "Perekam videonya belum bisa dimulai di perangkat ini. Coba browser lain ya.";
      finishTour(active);
      return;
    }
    active.startedAt = performance.now();
    // The tour has its own clock rather than riding animation frames:
    // a webview that throttles those must not freeze a 90-second
    // recording at 00:00. The canvases paint on demand when their
    // ordinary loops go quiet, and never double-paint on a normal one.
    runTourFrame(active, active.startedAt);
    if (activeTourRef.current === active && !active.stopping) {
      active.timer = setInterval(() => runTourFrame(active, performance.now()), 16);
    }
    void navigator.wakeLock
      ?.request("screen")
      .then((lock) => {
        active.wakeLock = lock;
      })
      .catch(() => undefined);
  };

  const deleteEmployee = useMutation({
    mutationFn: (id: string) => api.deleteEmployee(id),
    onSuccess: () => {
      setDeletingEmployeeId(null);
      invalidate();
      showToast("Karyawan dihapus dari kantor. Tugas dan notulen lamanya tetap tersimpan.");
    },
    onError: (error) => showToast(errorMessage(error, "Karyawan gagal dihapus. Coba lagi ya.")),
  });

  const reply = useMutation({
    mutationFn: (vars: { npc: NpcDef; text: string; history: ChatTurn[]; outLoud: boolean }) =>
      api.chatWithEmployee({
        npcId: vars.npc.id,
        message: vars.text,
        history: vars.history,
        playerName: profile.displayName,
        activity: snap?.activities[vars.npc.id] ?? vars.npc.homeActivity,
        room: snap?.room ?? "",
      }),
    onSuccess: ({ reply: answer }, vars) => {
      setConversations((all) => ({
        ...all,
        [vars.npc.id]: [...(all[vars.npc.id] ?? []), { role: "employee" as const, text: answer }],
      }));
      gameRef.current?.npcSay(vars.npc.id, answer);
    },
    onError: (error, vars) => {
      gameRef.current?.clearNpcBubble(vars.npc.id);
      const message = errorMessage(error, `${vars.npc.name} lagi susah dihubungi. Coba kirim lagi sebentar ya.`);
      if (vars.outLoud) showToast(message);
      else setChatError(message);
    },
    onSettled: () => setPendingId(null),
  });

  /** Ask one employee something and get a real answer back. */
  const askEmployee = (npc: NpcDef, raw: string, outLoud = false) => {
    const text = raw.trim();
    if (!text || pendingId) return;
    const history = (conversations[npc.id] ?? []).slice(-10);
    setChatError("");
    setPendingId(npc.id);
    setConversations((all) => ({
      ...all,
      [npc.id]: [...(all[npc.id] ?? []), { role: "user" as const, text }],
    }));
    if (!outLoud) gameRef.current?.npcThinking(npc.id);
    reply.mutate({ npc, text, history, outLoud });
  };

  const holdMeeting = useMutation({
    mutationFn: (vars: { topic: string; seq: number }) =>
      api.holdMeeting({ topic: vars.topic, playerName: profile.displayName }),
    onSuccess: ({ meeting }, vars) => {
      invalidate();
      if (vars.seq !== meetingSeq.current) return;
      setSession((s) => (s ? { ...s, meeting } : s));
    },
    onError: (e, vars) => {
      if (vars.seq !== meetingSeq.current) return;
      setSession((s) =>
        s ? { ...s, phase: "gagal", error: e instanceof Error && e.message ? e.message : "Rapatnya belum jalan. Coba lagi sebentar ya." } : s,
      );
    },
  });

  /** Everyone walks to the ruang rapat while the discussion is being held. */
  const beginMeeting = (topic: string) => {
    const seq = ++meetingSeq.current;
    setPanel(null);
    setDialogue(null);
    setHintSeen(true);
    setSession({ topic, phase: "kumpul", meeting: null, turn: 0, error: "", startedAt: Date.now() });
    gameRef.current?.startMeeting();
    holdMeeting.mutate({ topic, seq });
  };
  const dismissMeeting = () => {
    meetingSeq.current++;
    gameRef.current?.endMeeting();
    setSession(null);
  };

  // Start talking once the minutes exist and the team is seated (or after
  // half a minute, in case somebody took the scenic route).
  useEffect(() => {
    if (!session || session.phase !== "kumpul" || !session.meeting) return;
    if ((snap?.meetingArrived ?? 0) >= npcs.length || Date.now() - session.startedAt > 30000) {
      setSession((s) => (s && s.phase === "kumpul" ? { ...s, phase: "diskusi", turn: 0 } : s));
    }
  }, [snap, session, npcs.length]);

  // Play the discussion back around the table, one voice at a time.
  useEffect(() => {
    if (!session || session.phase !== "diskusi" || !session.meeting) return;
    const turn = session.meeting.discussion[session.turn];
    if (!turn) {
      setSession((s) => (s ? { ...s, phase: "selesai" } : s));
      return;
    }
    gameRef.current?.npcSay(turn.npcId, turn.text);
    const id = setTimeout(
      () => setSession((s) => (s && s.phase === "diskusi" ? { ...s, turn: s.turn + 1 } : s)),
      Math.min(9500, 3000 + turn.text.length * 42),
    );
    return () => clearTimeout(id);
  }, [session]);

  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [conversations, dialogue, pendingId]);
  const shown = new Date(now);
  if (forcedHour !== null) shown.setHours(Math.floor(forcedHour), Math.round((forcedHour % 1) * 60), 0, 0);
  const clock = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" }).format(shown);
  const day = new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", month: "short" }).format(now);
  const shownHour = forcedHour ?? now.getHours() + now.getMinutes() / 60;

  if (office.isPending) {
    return (
      <OneScreen maxWidth="100%" className="bg-[#454f57]">
        <OneScreen.Fill className="grid place-items-center px-6">
          <div className="text-center">
            <p className="font-game text-4xl text-[#62d7e8]">🏢</p>
            <p className="mt-3 text-base font-bold text-[#e6f2f4]">Membuka kantor…</p>
            <p className="mt-1 text-sm text-[#b9c9cf]">Menyiapkan ruangan, lampu, dan mesin kopi.</p>
          </div>
      </OneScreen.Fill>
      </OneScreen>
    );
  }
  if (office.error) {
    return (
      <OneScreen maxWidth="100%" className="bg-[#454f57]">
        <OneScreen.Fill className="grid place-items-center px-6">
          <div className="max-w-sm text-center">
            <p className="text-base font-bold text-[#e6f2f4]">Kantornya belum bisa dibuka.</p>
            <p className="mt-2 text-sm text-[#b9c9cf]">Server lokalnya belum menjawab. Pastikan perintah mexoffice masih jalan di terminal, lalu coba lagi.</p>
            <button type="button" onClick={() => office.refetch()} className="mt-4 rounded-full bg-[#62d7e8] px-5 py-2.5 text-sm font-bold text-[#2b2119]">
              Coba lagi
            </button>
          </div>
        </OneScreen.Fill>
      </OneScreen>
    );
  }

  const sendChat = () => {
    const text = chat.trim();
    if (!text) return;
    if (pendingId) {
      showToast("Tunggu jawabannya dulu ya…");
      return;
    }
    setChat("");
    setHintSeen(true);
    const heard = gameRef.current?.say(text);
    const npc = heard ? npcs.find((n) => n.id === heard.id) : undefined;
    if (!npc) {
      showToast(
        npcs.length
          ? "Belum ada yang dengar — samperin salah satu karyawan dulu, lalu bilang lagi ya."
          : "Kantornya masih kosong. Tambah karyawan dulu dari tombol Tim ya.",
      );
      return;
    }
    askEmployee(npc, text, true);
  };

  const focusedRaw = ROOM_ZONES.find((zone) => zone.id === focusedRoomId) ?? null;
  const focusedZone = focusedRaw ? displayZone(focusedRaw, profile.worship) : null;
  const zoomAtClose = !snap || snap.officeZoom >= 0.999;
  const zoomAtFull = !snap || snap.officeZoom <= snap.officeZoomMin + 0.001;
  const recording = Boolean(tourUi);
  const setupNeeded = !provider.configured || employees.length === 0;
  const tourFrame =
    tourUi && canvasRef.current
      ? centreCrop(
          canvasRef.current.clientWidth,
          canvasRef.current.clientHeight,
          TOUR_FORMATS[tourUi.format].aspect,
        )
      : null;

  return (
    <OneScreen maxWidth="100%" className="bg-[#454f57]">
      {/* The office, full screen — controls float over it */}
      <OneScreen.Fill className="relative overflow-hidden">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 block h-full w-full touch-none"
          role="img"
          aria-label="Kantor virtual isometrik layar penuh. Seret layar untuk menggeser kamera keliling kantor, lalu pakai tombol Ke karakterku untuk kembali mengikuti karakter. Cubit, scroll, atau pakai tombol zoom untuk zoom keluar sampai kantor terlihat penuh; zoom masuk berhenti di tampilan dekat yang sekarang. Ketuk lantai untuk berjalan. Untuk zoom ke ruangan, ketuk ruangan yang sama tiga kali cepat berturut-turut; satu atau dua ketukan hanya memindahkan karakter ke titik itu. Setelah zoom ruangan, tombol Masuk di panel ruangan membuka interior kamera 360 derajatnya. Di belakang kantor ada sayap belakang yang terpisah oleh jarak dan tersambung lorong kaca dari ruang meeting, berisi empat ruangan persegi yang lega: tempat ibadah, gym, kolam renang tanpa pembatas, dan taman rooftop yang ditinggikan. Ruang rapat juga diberi jarak dari robotik dengan lorong kaca pendek. Ketuk karakter untuk ngobrol. Di keyboard pakai WASD atau tombol panah, E untuk berinteraksi, dan Esc untuk kembali dari zoom ruangan."
          onPointerDown={() => setHintSeen(true)}
        />

      {!recording && (
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start gap-0.5 px-1.5 pt-3 text-[var(--hud-text)] sm:gap-2.5 sm:px-4">
        <button
          type="button"
          onClick={tapClock}
          aria-label={`Jam kantor ${clock}, ${dayPhaseLabel(shownHour).toLowerCase()}`}
          className="pointer-events-auto min-w-0 shrink-0 rounded-2xl bg-[#20282f]/92 px-2.5 py-1.5 text-left shadow-lg sm:px-3.5"
        >
          <p className="flex max-w-[21vw] items-center gap-1.5 truncate text-[15px] font-bold leading-tight sm:max-w-none">
            <span className="text-[#62d7e8]"><Icon d={ICONS.pin} size={15} /></span>
            {snap?.room ?? "Atrium"}
          </p>
          <p className="truncate text-xs leading-tight text-[var(--hud-dim)]">
            <span className="hidden sm:inline">{day} · </span>
            <span className="font-game">{clock}</span>
            <span className="hidden md:inline"> · {npcs.length + 1} orang di kantor</span>
            {forcedHour !== null && <span className="text-[#f2c14e]"> · debug</span>}
          </p>
        </button>
        <div className="flex-1" />
        {([
          ["rapat", "Rapat", ICONS.rapat],
          ["tugas", "Tugas", ICONS.tugas],
          ["tim", "Tim", ICONS.tim],
          ["papan", "Papan", ICONS.papan],
          ["karakter", "Karakterku", ICONS.karakter],
          ["provider", "Provider", ICONS.provider],
        ] as const).map(([id, labelText, d]) => (
          <button
            key={id}
            type="button"
            aria-label={id === "papan" ? "Papan catatan" : id === "tugas" ? "Tugas tim" : id === "rapat" ? "Rapat tim" : id === "provider" ? "Pengaturan provider" : labelText}
            onClick={() => { setHintSeen(true); setPanel(id); }}
            className="pointer-events-auto flex shrink-0 items-center gap-1.5 rounded-full bg-[#20282f]/92 px-1.5 py-2 sm:px-3 text-[13px] font-bold text-[var(--hud-text)] shadow-lg transition hover:bg-[#20282f]/95 active:scale-95"
          >
            <Icon d={d} />
            <span className="hidden lg:inline">{labelText}</span>
            {id === "tugas" && runningTasks.length > 0 && (
              <span className="hidden items-center gap-1 rounded-full bg-[#62d7e8] px-1.5 text-[11px] font-bold text-[#2b2119] sm:flex">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#2b2119]" />
                {runningTasks.length}
              </span>
            )}
            {id === "papan" && notes.length > 0 && (
              <span className="hidden rounded-full bg-[#62d7e8] px-1.5 text-[11px] font-bold text-[#2b2119] sm:inline">{notes.length}</span>
            )}
            {id === "provider" && !provider.configured && (
              <span className="h-2 w-2 rounded-full bg-[#f2c14e]" aria-hidden="true" />
            )}
          </button>
        ))}
      </header>
      )}

        {!recording && !dialogue && !interiorRoom && !panel && !recordOpen && !tourResult && !debugOpen && (
          <button
            type="button"
            onClick={() => openTour()}
            className="absolute left-3 top-[76px] z-20 flex items-center gap-2 rounded-full bg-[#20282f]/94 px-3.5 py-2.5 text-[13px] font-bold text-[var(--hud-text)] shadow-lg ring-1 ring-white/10 transition hover:bg-[#20282f] active:scale-95"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff4d4d] shadow-[0_0_0_4px_rgba(255,77,77,0.18)]" aria-hidden="true" />
            Rekam tur
          </button>
        )}

        {setupNeeded && !setupHidden && !recording && !dialogue && !panel && !interiorRoom && !session && !focusedZone && !debugOpen && !recordOpen && !tourResult && (
          <section
            aria-label="Panduan awal"
            className="sheet-up absolute left-3 top-[128px] z-20 w-[320px] max-w-[calc(100%-76px)] rounded-3xl bg-[#20282f]/97 p-4 text-[var(--hud-text)] shadow-2xl ring-1 ring-white/10 sm:max-w-[320px]"
          >
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#62d7e8]">Mulai di sini</p>
                <h2 className="mt-0.5 text-[17px] font-bold leading-tight">
                  {employees.length === 0 ? "Kantormu masih kosong" : "Provider belum diatur"}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Sembunyikan panduan awal"
                onClick={() => setSetupHidden(true)}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 active:scale-95"
              >
                <Icon d={ICONS.tutup} size={15} />
              </button>
            </div>
            <p className="mt-2 text-[13px] leading-snug text-[var(--hud-dim)]">
              Ruangan sudah siap. Kamu yang memilih karyawan, memberi nama, dan menulis jobdesk-nya sesuai pekerjaanmu.
            </p>
            <ul className="mt-3 grid gap-1.5 text-[13px] font-semibold">
              <li className="flex gap-2">
                <span aria-hidden="true">{provider.configured ? "✓" : "1."}</span>
                <span>{provider.configured ? `${provider.label} sudah diatur` : "Atur OpenAI, Anthropic, Gemini, atau OpenRouter"}</span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true">{employees.length ? "✓" : "2."}</span>
                <span>{employees.length ? `${employees.length} karyawan sudah masuk` : "Tambah karakter + nama + jobdesk"}</span>
              </li>
            </ul>
            <div className="mt-3.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPanel("provider")}
                className="flex items-center gap-1.5 rounded-full bg-[#62d7e8] px-3.5 py-2.5 text-[13px] font-bold text-[#14242c] active:scale-95"
              >
                <Icon d={ICONS.provider} size={15} />
                Atur provider
              </button>
              <button
                type="button"
                onClick={openAddEmployee}
                className="flex items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-2.5 text-[13px] font-bold active:scale-95"
              >
                <Icon d={ICONS.tambah} size={15} />
                Tambah karyawan
              </button>
            </div>
          </section>
        )}

        {debugOpen && !recording && (
          <div className="sheet-up absolute left-3 top-[76px] z-40 w-[268px] max-w-[86vw] rounded-3xl bg-[#20282f]/96 p-4 text-[var(--hud-text)] shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold">Debug siang-malam</p>
              <button
                type="button"
                aria-label="Tutup debug siang-malam"
                onClick={() => setDebugOpen(false)}
                className="rounded-full bg-white/10 p-1.5 transition hover:bg-white/20 active:scale-95"
              >
                <Icon d={ICONS.tutup} size={14} />
              </button>
            </div>
            <p className="mt-1 text-xs text-[var(--hud-dim)]">
              {forcedHour === null ? "Mengikuti jam asli" : "Jam dipaksa"} · <span className="font-game text-[var(--hud-text)]">{clock}</span> · {dayPhaseLabel(shownHour)}
            </p>
            <input
              type="range"
              min={0}
              max={23.5}
              step={0.5}
              value={Math.round(shownHour * 2) / 2 % 24}
              onChange={(e) => setForcedHour(Number(e.target.value))}
              aria-label="Paksa jam kantor"
              className="mt-3 w-full accent-[#62d7e8]"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {([["Pagi", 7.5], ["Siang", 12.5], ["Sore", 17.5], ["Malam", 21]] as const).map(([labelText, hour]) => (
                <button
                  key={labelText}
                  type="button"
                  onClick={() => setForcedHour(hour)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold transition active:scale-95 ${forcedHour === hour ? "bg-[#62d7e8] text-[#14242c]" : "bg-white/10 hover:bg-white/20"}`}
                >
                  {labelText}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setForcedHour(null)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition active:scale-95 ${forcedHour === null ? "bg-[#62d7e8] text-[#14242c]" : "bg-white/10 hover:bg-white/20"}`}
              >
                Jam asli
              </button>
            </div>
          </div>
        )}

        {!hintSeen && !(setupNeeded && !setupHidden) && !dialogue && !debugOpen && !focusedZone && !recording && (
          <p className="pointer-events-none absolute left-3 top-[128px] z-10 max-w-[230px] rounded-2xl bg-[#20282f]/94 px-3.5 py-2.5 text-[12.5px] leading-snug text-[#e6f2f4] shadow-lg">
            Seret layar buat geser kamera. Cubit atau tombol zoom buat zoom keluar sampai kantor penuh. Ketuk lantai buat jalan; ketuk ruangan yang sama 3 kali cepat buat zoom ke situ, lalu tombol Masuk buat lihat dalamnya 360°.
          </p>
        )}

        {!dialogue && !session && !focusedZone && !panel && !interiorRoom && !recording && (
          <div
            aria-label="Zoom kantor"
            className="absolute right-2 top-[76px] z-20 flex flex-col gap-0.5 rounded-full bg-[#20282f]/90 p-1 text-[var(--hud-text)] shadow-lg sm:right-3"
          >
            <button
              type="button"
              aria-label="Zoom masuk kantor"
              title="Zoom masuk, maksimal tampilan dekat sekarang"
              disabled={zoomAtClose}
              onClick={() => { setHintSeen(true); gameRef.current?.zoomOfficeBy(1.54); }}
              className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-white/15 active:scale-90 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent"
            >
              <Icon d={ICONS.zoom} size={18} />
            </button>
            <button
              type="button"
              aria-label="Lihat kantor penuh"
              title="Lihat kantor penuh"
              disabled={zoomAtFull}
              onClick={() => { setHintSeen(true); gameRef.current?.showFullOffice(); }}
              className="grid h-10 w-10 place-items-center rounded-full text-[#62d7e8] transition hover:bg-white/15 active:scale-90 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent"
            >
              <Icon d={ICONS.kamera} size={18} />
            </button>
            <button
              type="button"
              aria-label="Zoom keluar kantor"
              title="Zoom keluar"
              disabled={zoomAtFull}
              onClick={() => { setHintSeen(true); gameRef.current?.zoomOfficeBy(0.65); }}
              className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-white/15 active:scale-90 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent"
            >
              <Icon d={ICONS.zoomKeluar} size={18} />
            </button>
          </div>
        )}

        {snap?.cameraManual && !dialogue && !session && !focusedZone && !recording && (
          <button
            type="button"
            aria-label="Ke karakterku"
            onClick={() => gameRef.current?.returnCameraToPlayer()}
            className="sheet-up absolute bottom-20 left-3 z-20 flex items-center gap-1.5 rounded-full bg-[#62d7e8] px-4 py-2.5 text-sm font-bold text-[#14242c] shadow-[0_6px_20px_rgba(0,0,0,0.45)] transition hover:bg-[#8ce4f2] active:scale-95"
          >
            <Icon d={ICONS.kamera} size={16} />
            Ke karakterku
          </button>
        )}

        {snap?.nearby && !dialogue && !panel && !session && !focusedZone && !recording && (
          <button
            type="button"
            onClick={() => { setHintSeen(true); gameRef.current?.interact(); }}
            className="sheet-up absolute bottom-24 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#62d7e8] px-5 py-3 text-[15px] font-bold text-[#2b2119] shadow-[0_6px_20px_rgba(0,0,0,0.45)] transition hover:bg-[#8ce4f2] active:scale-95"
          >
            {snap.nearby.label}
          </button>
        )}

        {toast && !recording && (
          <p role="status" className="toast-in pointer-events-none absolute left-1/2 top-[76px] z-30 w-max max-w-[88%] -translate-x-1/2 rounded-2xl bg-[#f2f5f6] px-4 py-2.5 text-center text-sm font-semibold text-[#2b2119] shadow-xl">
            {toast}
          </p>
        )}

        {focusedZone && !dialogue && !session && !recording && (
          <RoomInfoPanel
            zone={focusedZone}
            people={snap?.focusedRoomId === focusedZone.id ? snap.roomPeople : []}
            profile={profile}
            runningIds={new Set(runningTasks.map((t) => t.npcId))}
            notesCount={notes.length}
            now={shown}
            employees={npcs}
            onBack={() => gameRef.current?.clearRoomFocus()}
            onWalk={() => {
              gameRef.current?.walkToRoom(focusedZone.id);
              showToast(`Karaktermu jalan ke ${focusedZone.name}.`);
            }}
            onEnter={() => { if (hasInterior(focusedZone.id)) enterRoom(focusedZone.id); }}
            onRecord={() => openTour(focusedZone.id)}
          />
        )}

        {dialogue && !recording && (
          <div className="sheet-up absolute inset-x-3 bottom-safe-offset-3 z-30 mx-auto max-w-xl rounded-3xl border-2 border-[#2b2119]/70 bg-[#f2f5f6] p-3 text-[#2b2119] shadow-2xl sm:p-4">
            <div className="flex items-center gap-3">
              <Avatar look={dialogue.npc.look} bg={avatarBg(dialogue.npc.id)} className="h-16 w-14 shrink-0 rounded-2xl" />
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-bold leading-tight">
                  {dialogue.npc.name}
                  <span className="ml-2 rounded-full bg-[#26313a] px-2 py-0.5 align-middle text-[11px] font-bold text-[#a5f0f8]">{dialogue.npc.role}</span>
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-[12.5px] font-semibold text-[#61706a]">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#4caf7d]" />
                  {pendingId === dialogue.npc.id ? "lagi ngetik…" : (snap?.activities[dialogue.npc.id] ?? dialogue.npc.homeActivity)}
                </p>
              </div>
              <button
                type="button"
                aria-label={`Selesai ngobrol sama ${dialogue.npc.name}`}
                onClick={() => setDialogue(null)}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#d5dee2] text-[#3d4a54] active:scale-95"
              >
                <Icon d={ICONS.tutup} />
              </button>
            </div>

            <div ref={chatScrollRef} className="mt-2.5 max-h-48 space-y-1.5 overflow-y-auto pr-1 sm:max-h-56">
              {(conversations[dialogue.npc.id] ?? []).map((turn, i) => (
                <p
                  key={i}
                  className={
                    turn.role === "user"
                      ? "ml-auto w-fit max-w-[86%] rounded-2xl rounded-br-md bg-[#26313a] px-3.5 py-2 text-[14.5px] leading-snug text-[#e6f2f4]"
                      : "w-fit max-w-[86%] rounded-2xl rounded-bl-md bg-[#dde6e9] px-3.5 py-2 text-[14.5px] leading-snug"
                  }
                >
                  {turn.text}
                </p>
              ))}
              {pendingId === dialogue.npc.id && (
                <p role="status" className="w-fit rounded-2xl rounded-bl-md bg-[#dde6e9] px-3.5 py-2 text-[14.5px] font-bold tracking-widest text-[#6b7a83]">
                  …
                </p>
              )}
            </div>

            {(conversations[dialogue.npc.id] ?? []).length <= 1 && !pendingId && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {["Lagi ngapain?", "Kasih ide dong", "Gimana kabar kantor?"].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => askEmployee(dialogue.npc, q)}
                    className="rounded-full bg-[#d5dee2] px-3 py-1.5 text-[12.5px] font-bold text-[#3d4a54] active:scale-95"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setTaskFor(dialogue.npc.id);
                setDialogue(null);
                setPanel("tugas");
              }}
              className="mt-2.5 flex items-center gap-1.5 rounded-full bg-[#26313a] px-3.5 py-2 text-[13px] font-bold text-[#a5f0f8] active:scale-95"
            >
              <Icon d={ICONS.tugas} size={15} />
              {runningTasks.some((t) => t.npcId === dialogue.npc.id)
                ? `${dialogue.npc.name} lagi ngerjain tugas — lihat papan tugas`
                : `Kasih tugas ke ${dialogue.npc.name}`}
            </button>

            {chatError && <p role="alert" className="mt-2 text-[13px] font-semibold text-[#c2543a]">{chatError}</p>}

            <form
              className="mt-2.5 flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (!ask.trim() || pendingId) return;
                askEmployee(dialogue.npc, ask);
                setAsk("");
              }}
            >
              <input
                maxLength={LIMITS.chat} required
                aria-label={`Tanya ${dialogue.npc.name}`}
                value={ask}
                onChange={(event) => setAsk(event.target.value)}
                placeholder={`Tanya ${dialogue.npc.name} apa aja…`}
                className="min-w-0 flex-1 rounded-full bg-[#dde6e9] px-4 py-2.5 text-[15px] text-[#2b2119] outline-none placeholder:text-[#6b7a83] focus:ring-2 focus:ring-[#1d8aa8]"
              />
              <button
                type="submit"
                disabled={Boolean(pendingId)}
                className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#62d7e8] px-4 py-2.5 text-sm font-bold text-[#2b2119] active:scale-95 disabled:opacity-50"
              >
                <Icon d={ICONS.kirim} size={15} />
                Kirim
              </button>
            </form>
          </div>
        )}
      {!dialogue && !session && !focusedZone && !zoomAtFull && !recording && (
        <div className="absolute right-2 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-0.5 rounded-full bg-[#20282f]/88 p-1 shadow-lg sm:hidden">
          {EMOTES.map((e) => (
            <button
              key={e.symbol}
              type="button"
              aria-label={e.label}
              onClick={() => gameRef.current?.emote(e.symbol)}
              className="grid h-9 w-9 place-items-center rounded-full text-[17px] active:scale-90"
            >
              {e.symbol}
            </button>
          ))}
        </div>
      )}

      {/* Say something — the nearest employee answers */}
      {!dialogue && !session && !focusedZone && !recording && (
      <div className="absolute inset-x-2 bottom-safe-offset-2 z-20 mx-auto flex max-w-3xl flex-wrap items-center gap-1.5 rounded-[26px] bg-[#20282f]/94 px-2.5 py-2 shadow-2xl sm:gap-2">
        <div className="hidden gap-1 sm:flex">
          {EMOTES.map((e) => (
            <button
              key={e.symbol}
              type="button"
              aria-label={e.label}
              onClick={() => gameRef.current?.emote(e.symbol)}
              className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-[19px] transition hover:bg-white/20 active:scale-90"
            >
              {e.symbol}
            </button>
          ))}
        </div>
        <form
          className="flex min-w-[190px] flex-1 gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            sendChat();
          }}
        >
          <input
            maxLength={LIMITS.chat} required
            aria-label="Bilang sesuatu ke kantor"
            value={chat}
            onChange={(event) => setChat(event.target.value)}
            placeholder={pendingId ? "Lagi dijawab…" : "Bilang sesuatu, yang terdekat jawab…"}
            className="min-w-0 flex-1 rounded-full bg-white/12 px-4 py-2.5 text-[15px] text-[var(--hud-text)] outline-none placeholder:text-[var(--hud-dim)] focus:bg-white/20"
          />
          <button type="submit" aria-label="Kirim ucapan" className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#62d7e8] px-4 py-2.5 text-sm font-bold text-[#2b2119] active:scale-95">
            <Icon d={ICONS.kirim} size={15} />
            <span className="hidden sm:inline">Bilang</span>
          </button>
        </form>
      </div>
      )}
          {session && !recording && (
          <MeetingCard
            employees={npcs}
            session={session}
            arrived={snap?.meetingArrived ?? 0}
            onNext={() => setSession((s) => (s ? { ...s, turn: s.turn + 1 } : s))}
            onSkip={() => {
              for (const n of npcs) gameRef.current?.clearNpcBubble(n.id);
              setSession((s) => (s ? { ...s, phase: "selesai" } : s));
            }}
            onRetry={() => beginMeeting(session.topic)}
            onDismiss={dismissMeeting}
            onSeeResult={() => {
              if (session.meeting) setOpenMeetingId(session.meeting.id);
              dismissMeeting();
              setPanel("rapat");
            }}
          />
        )}
        {interiorRoom && (
          <RoomInteriorView
            key={interiorRoom}
            roomId={interiorRoom}
            zone={displayZone(ROOM_ZONES.find((zone) => zone.id === interiorRoom) ?? (ROOM_ZONES[0] as RoomZone), profile.worship)}
            clock={clock}
            phase={dayPhaseLabel(shownHour)}
            getState={() => gameRef.current?.interiorState(interiorRoom) ?? null}
            officeName={profile.officeName}
            playerName={profile.displayName}
            notes={notes}
            worship={profile.worship}
            prayerCity={profile.prayerCity}
            now={shown}
            clean={recording}
            recordingAspect={tourUi ? TOUR_FORMATS[tourUi.format].aspect : null}
            deskNames={employees.map((employee) => employee.name)}
            onEngine={handleInteriorEngine}
            onFailed={handleInteriorFailed}
            onExit={() => setInteriorRoom(null)}
          />
        )}

        {tourUi && (
          <div className="absolute inset-0 z-[70]" aria-label="Rekaman tur sedang berjalan">
            {tourFrame && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute rounded-[4px] ring-2 ring-white/85"
                style={{
                  left: tourFrame.x,
                  top: tourFrame.y,
                  width: tourFrame.width,
                  height: tourFrame.height,
                  boxShadow: "0 0 0 9999px rgba(5,9,13,0.58)",
                }}
              />
            )}
            <div className="absolute left-3 top-3 max-w-[calc(100%-24px)] rounded-2xl bg-[#11181f]/94 px-3.5 py-2.5 text-[#e6f2f4] shadow-2xl ring-1 ring-white/12">
              <p className="flex items-center gap-2 text-[13px] font-bold">
                <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-[#ff4d4d]" aria-hidden="true" />
                REC
                <span className="font-game shrink-0">
                  {formatTourClock(tourUi.elapsed)} / {formatTourClock(tourUi.duration)}
                </span>
                <span className="min-w-0 truncate text-[#a5f0f8]">{tourUi.label}</span>
              </p>
              <div
                className="mt-2 h-1.5 w-[230px] max-w-full overflow-hidden rounded-full bg-white/15"
                role="progressbar"
                aria-label="Kemajuan rekaman"
                aria-valuemin={0}
                aria-valuemax={tourUi.duration}
                aria-valuenow={Math.floor(tourUi.elapsed)}
              >
                <div
                  className="h-full rounded-full bg-[#ff4d4d] transition-[width] duration-100"
                  style={{ width: `${Math.min(100, (tourUi.elapsed / tourUi.duration) * 100)}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] font-semibold text-[#9fb4bc]">Panel ini tidak masuk video.</p>
            </div>
            <div className="absolute inset-x-3 bottom-safe-offset-3 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => stopTour(false)}
                className="rounded-full bg-[#62d7e8] px-5 py-3 text-sm font-bold text-[#14242c] shadow-2xl transition hover:bg-[#8ce4f2] active:scale-95"
              >
                Selesai &amp; simpan
              </button>
              <button
                type="button"
                onClick={() => stopTour(true)}
                className="rounded-full bg-[#11181f]/94 px-5 py-3 text-sm font-bold text-[#ffb4b4] shadow-2xl ring-1 ring-white/15 active:scale-95"
              >
                Batal
              </button>
            </div>
          </div>
        )}
      </OneScreen.Fill>

      {panel === "tim" && !recording && (
        <Sheet title="Tim di kantor" onClose={() => setPanel(null)}>
          <div className="rounded-3xl bg-[#26313a] p-4 text-[#e6f2f4]">
            <div className="flex flex-wrap items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-bold">{employees.length} dari {MAX_EMPLOYEES} karyawan</p>
                <p className="mt-0.5 text-[13px] leading-snug text-[#a9bcc2]">
                  {employees.length
                    ? "Nama, jabatan, dan jobdesk mereka semuanya tulisanmu. Bisa diedit kapan saja."
                    : "Belum ada karyawan. Pilih karakter dari pustaka atau upload sendiri, lalu tulis nama dan jobdesk-nya."}
                </p>
              </div>
              <button
                type="button"
                disabled={employees.length >= MAX_EMPLOYEES}
                onClick={openAddEmployee}
                className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#62d7e8] px-4 py-2.5 text-sm font-bold text-[#14242c] active:scale-95 disabled:opacity-45"
              >
                <Icon d={ICONS.tambah} size={16} />
                Tambah karyawan
              </button>
            </div>
            {employees.length >= MAX_EMPLOYEES && (
              <p className="mt-2 text-[12.5px] font-semibold text-[#f2c14e]">
                Versi 0.1 menampung maksimal 8 karyawan, sesuai kursi ruang rapat.
              </p>
            )}
          </div>

          <p className="mt-4 text-sm text-[var(--dim)]">Mau ke mana? Ketuk ruangan, karaktermu jalan sendiri ke sana.</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {ROOMS.map((room) => (
              <button
                key={room.id}
                type="button"
                onClick={() => {
                  gameRef.current?.goTo(room.x, room.y);
                  setPanel(null);
                }}
                className="rounded-full bg-[var(--chip)] px-3.5 py-2 text-[13px] font-bold text-[var(--text)] active:scale-95"
              >
                {room.id === "ibadah" ? WORSHIP[profile.worship].name : room.name}
              </button>
            ))}
          </div>

          <p className="mt-4 flex items-center gap-1.5 text-sm text-[var(--dim)]">
            <span className="text-[var(--accent)]"><Icon d={ICONS.zoom} size={15} /></span>
            Atau zoom kameranya ke satu ruangan — ruangan lain meredup, kamu bisa lihat siapa yang lagi di dalam, lalu tombol Masuk membuka interior 360°-nya. Semua ruangan bisa.
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {ROOM_ZONES.map((rawZone) => {
              const zone = displayZone(rawZone, profile.worship);
              return (
              <button
                key={zone.id}
                type="button"
                aria-label={`Zoom ke ${zone.name}`}
                onClick={() => {
                  setPanel(null);
                  setHintSeen(true);
                  gameRef.current?.focusRoom(zone.id);
                }}
                className="rounded-full bg-[#26313a] px-3.5 py-2 text-[13px] font-bold text-[#a5f0f8] active:scale-95"
              >
                {zone.name}
              </button>
              );
            })}
          </div>

          <div className="mt-5 flex gap-3 rounded-3xl bg-[#26313a] p-3 text-[#e6f2f4]">
            <Avatar look={profile} bg={avatarBg("player")} className="h-20 w-[68px] shrink-0 rounded-2xl" />
            <div className="min-w-0 flex-1 py-1">
              <p className="font-bold">{profile.displayName} <span className="ml-1 rounded-full bg-[#62d7e8] px-2 py-0.5 text-[11px] font-bold text-[#2b2119]">kamu</span></p>
              <p className="mt-0.5 text-[13px] text-[#a9bcc2]">{snap?.playerActivity ?? "Di kantor"}{profile.status ? ` · “${profile.status}”` : ""}</p>
              <button type="button" onClick={() => setPanel("karakter")} className="mt-2 rounded-full bg-white/12 px-3.5 py-1.5 text-[13px] font-bold active:scale-95">
                Ganti tampilan
              </button>
            </div>
          </div>

          {employees.length === 0 ? (
            <div className="mt-3 rounded-3xl bg-[var(--chip)] p-6 text-center">
              <p className="text-3xl" aria-hidden="true">🪑</p>
              <p className="mt-2 font-bold text-[var(--text)]">Mejanya masih kosong.</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-[var(--dim)]">
                Pustaka karakter tidak membawa nama atau jobdesk. Karakter baru menjadi karyawan setelah kamu menambahkannya.
              </p>
              <button
                type="button"
                onClick={openAddEmployee}
                className="mt-3 rounded-full bg-[#62d7e8] px-4 py-2.5 text-sm font-bold text-[#14242c] active:scale-95"
              >
                Tambah karyawan pertama
              </button>
            </div>
          ) : (
          <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {npcs.map((npc, index) => {
              const employee = employees[index];
              if (!employee) return null;
              return (
              <li key={npc.id} className="flex gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3">
                <Avatar look={npc.look} bg={avatarBg(npc.id)} className="h-24 w-20 shrink-0 rounded-2xl" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold leading-tight text-[var(--text)]">{npc.name}</p>
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--accent)]">{npc.role}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-[var(--text)]">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#4caf7d]" />
                    {snap?.activities[npc.id] ?? npc.homeActivity}
                  </p>
                  <p className="mt-1 line-clamp-4 whitespace-pre-wrap text-[13px] leading-snug text-[var(--dim)]">{npc.jobdesk}</p>
                  {deletingEmployeeId === npc.id ? (
                    <div className="mt-2 rounded-2xl bg-[#c2543a]/12 p-2.5">
                      <p className="text-[12.5px] font-semibold leading-snug text-[var(--text)]">
                        Hapus {npc.name} dari kantor? Tugas dan notulen lamanya tetap ada.
                      </p>
                      <div className="mt-2 flex gap-1.5">
                        <button
                          type="button"
                          disabled={deleteEmployee.isPending}
                          onClick={() => deleteEmployee.mutate(npc.id)}
                          className="rounded-full bg-[#c2543a] px-3.5 py-1.5 text-[12.5px] font-bold text-white active:scale-95 disabled:opacity-55"
                        >
                          Ya, hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingEmployeeId(null)}
                          className="rounded-full bg-[var(--chip)] px-3.5 py-1.5 text-[12.5px] font-bold text-[var(--text)] active:scale-95"
                        >
                          Batal
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        aria-label={`Samperin ${npc.name}`}
                        onClick={() => {
                          gameRef.current?.goToNpc(npc.id);
                          setPanel(null);
                        }}
                        className="rounded-full bg-[#62d7e8] px-3.5 py-1.5 text-[13px] font-bold text-[#2b2119] active:scale-95"
                      >
                        Samperin &amp; ngobrol
                      </button>
                      <button
                        type="button"
                        aria-label={`Kasih tugas ke ${npc.name}`}
                        onClick={() => {
                          setTaskFor(npc.id);
                          setPanel("tugas");
                        }}
                        className="rounded-full bg-[#26313a] px-3.5 py-1.5 text-[13px] font-bold text-[#a5f0f8] active:scale-95"
                      >
                        Kasih tugas
                      </button>
                      <button
                        type="button"
                        aria-label={`Edit ${npc.name}`}
                        onClick={() => {
                          setEditingEmployee(employee);
                          setPanel("karyawan");
                        }}
                        className="rounded-full bg-[var(--chip)] px-3.5 py-1.5 text-[13px] font-bold text-[var(--text)] active:scale-95"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus ${npc.name}`}
                        onClick={() => setDeletingEmployeeId(npc.id)}
                        className="rounded-full bg-[var(--chip)] px-3.5 py-1.5 text-[13px] font-bold text-[#c2543a] active:scale-95"
                      >
                        Hapus
                      </button>
                    </div>
                  )}
                </div>
              </li>
              );
            })}
          </ul>
          )}
        </Sheet>
      )}

      {panel === "tugas" && !recording && (
        <Sheet title="Tugas tim" onClose={() => setPanel(null)}>
          <TasksBoard
            employees={npcs}
            provider={provider}
            tasks={tasks}
            selectedId={taskFor}
            onSelect={setTaskFor}
            playerName={profile.displayName}
            onChanged={invalidate}
            onAddEmployee={openAddEmployee}
            onOpenProvider={() => setPanel("provider")}
            onAssigned={(npc) => {
              invalidate();
              setPanel(null);
              gameRef.current?.npcSay(npc.id, "Siap, aku kerjain! 💪");
              showToast(`${npc.name} mulai kerja. Hasil teksnya muncul di papan tugas begitu provider selesai.`);
            }}
          />
        </Sheet>
      )}

      {panel === "rapat" && !recording && (
        <Sheet title="Rapat tim" onClose={() => setPanel(null)}>
          <MeetingsBoard
            key={openMeetingId ?? "rapat"}
            employees={npcs}
            provider={provider}
            meetings={meetings}
            tasks={tasks}
            playerName={profile.displayName}
            initialOpenId={openMeetingId}
            onChanged={invalidate}
            onAddEmployee={openAddEmployee}
            onOpenProvider={() => setPanel("provider")}
            onStart={beginMeeting}
            onGoRoom={() => {
              setPanel(null);
              gameRef.current?.goTo(484, 966);
            }}
          />
        </Sheet>
      )}

      {panel === "papan" && !recording && (
        <Sheet title="Papan catatan" onClose={() => setPanel(null)}>
          <NotesBoard notes={notes} onChanged={invalidate} showToast={showToast} />
        </Sheet>
      )}

      {panel === "karakter" && !recording && (
        <Sheet title="Karakterku" onClose={() => setPanel(null)}>
          <CharacterEditor
            initial={profile}
            onSaved={(saved) => {
              gameRef.current?.setProfile(saved);
              invalidate();
              setPanel(null);
              showToast("Pengaturan kantor tersimpan.");
            }}
          />
        </Sheet>
      )}

      {panel === "karyawan" && !recording && (
        <Sheet
          title={editingEmployee ? "Edit karyawan" : "Tambah karyawan"}
          onClose={() => setPanel("tim")}
        >
          <EmployeeEditor
            key={editingEmployee?.id ?? "karyawan-baru"}
            initial={editingEmployee}
            onCancel={() => setPanel("tim")}
            onSaved={(employee, created) => {
              invalidate();
              setTaskFor(employee.id);
              setEditingEmployee(null);
              setPanel(created ? null : "tim");
              showToast(
                created
                  ? `${employee.name} masuk kantor dan jalan ke mejanya.`
                  : `Perubahan ${employee.name} tersimpan.`,
              );
            }}
          />
        </Sheet>
      )}

      {panel === "provider" && !recording && (
        <Sheet title="Pengaturan provider" onClose={() => setPanel(null)}>
          <ProviderSettingsPanel onChanged={invalidate} showToast={showToast} />
        </Sheet>
      )}

      {recordOpen && !recording && (
        <Sheet title="Rekam tur" onClose={() => setRecordOpen(false)}>
          <p className="flex items-start gap-2.5 text-sm leading-snug text-[var(--dim)]">
            <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#ff4d4d] shadow-[0_0_0_4px_rgba(255,77,77,0.16)]" aria-hidden="true" />
            Kamera jalan sendiri dan semua tombol disembunyikan. Karaktermu dan karyawan tetap bergerak seperti biasa, lalu videonya bisa diunduh.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2" role="group" aria-label="Jenis tur">
            {([
              ["kantor", "Kantor penuh", "Semua area + satu interior 360°"],
              ["ruangan", "Satu ruangan", "Dari luar, masuk 360°, keluar lagi"],
            ] as const).map(([id, labelText, desc]) => {
              const selected = tourMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setTourMode(id)}
                  className={`rounded-3xl border p-3.5 text-left transition active:scale-[0.98] ${selected ? "border-[#ff4d4d] bg-[#26313a] text-[#e6f2f4] shadow-lg" : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"}`}
                >
                  <span className="block text-[15px] font-bold leading-tight">{labelText}</span>
                  <span className={`mt-1 block text-[12px] leading-snug ${selected ? "text-[#a9bcc2]" : "text-[var(--dim)]"}`}>{desc}</span>
                </button>
              );
            })}
          </div>

          {tourMode === "ruangan" && (
            <label className="mt-4 block">
              <span className="text-sm font-bold text-[var(--text)]">Ruangan</span>
              <select
                aria-label="Ruangan yang direkam"
                value={tourRoomId}
                onChange={(event) => {
                  if (hasInterior(event.target.value)) setTourRoomId(event.target.value);
                }}
                className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[15px] font-bold text-[var(--text)] outline-none focus:ring-2 focus:ring-[#1d8aa8]"
              >
                {ROOM_ZONES.map((rawZone) => {
                  const zone = displayZone(rawZone, profile.worship);
                  return (
                    <option key={zone.id} value={zone.id}>
                      {zone.name}
                    </option>
                  );
                })}
              </select>
            </label>
          )}

          <p className="mt-4 text-sm font-bold text-[var(--text)]">Durasi</p>
          <div className="mt-1.5 grid grid-cols-4 gap-2" role="group" aria-label="Durasi rekaman">
            {([
              [20, "Cepat"],
              [35, "Episode"],
              [60, "Lega"],
              [90, "Maks"],
            ] as const).map(([seconds, labelText]) => {
              const selected = tourDuration === seconds;
              return (
                <button
                  key={seconds}
                  type="button"
                  aria-label={`${seconds} detik`}
                  aria-pressed={selected}
                  onClick={() => setTourDuration(seconds)}
                  className={`rounded-2xl border px-1 py-2.5 transition active:scale-95 ${selected ? "border-[#ff4d4d] bg-[#26313a] text-[#e6f2f4]" : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"}`}
                >
                  <span className="block whitespace-nowrap text-[13.5px] font-bold leading-tight sm:text-[15px]">{seconds} detik</span>
                  <span className={`mt-0.5 block text-[11px] font-semibold ${selected ? "text-[#a9bcc2]" : "text-[var(--dim)]"}`}>{labelText}</span>
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-sm font-bold text-[var(--text)]">Format</p>
          <div className="mt-1.5 grid grid-cols-2 gap-2" role="group" aria-label="Format video">
            {(Object.entries(TOUR_FORMATS) as Array<[TourFormat, (typeof TOUR_FORMATS)[TourFormat]]>).map(([id, format]) => {
              const selected = tourFormat === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setTourFormat(id)}
                  className={`rounded-2xl border px-3.5 py-2.5 text-left transition active:scale-[0.98] ${selected ? "border-[#ff4d4d] bg-[#26313a] text-[#e6f2f4]" : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"}`}
                >
                  <span className="block text-[14.5px] font-bold leading-tight">{format.label}</span>
                  <span className={`mt-0.5 block text-[11.5px] font-semibold ${selected ? "text-[#a9bcc2]" : "text-[var(--dim)]"}`}>{format.desc}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 rounded-3xl bg-[#26313a] px-4 py-3.5 text-[#e6f2f4]">
            <p className="text-[13.5px] font-bold leading-snug">
              {tourMode === "ruangan"
                ? `Kantor penuh → ${tourRoomName(tourRoomId)} → interior 360° → keluar lagi`
                : `Kantor penuh → atrium, robotik, ruang belakang, server, lounge, ruang rapat, sayap belakang → ${session ? "Ruang rapat" : "Atrium"} 360° → kantor penuh`}
            </p>
            <p className="mt-1.5 text-[12px] font-semibold text-[#a9bcc2]">
              {TOUR_FORMATS[tourFormat].width}×{TOUR_FORMATS[tourFormat].height} · 30 fps · tanpa suara · {recordingSupport.label}
            </p>
            <p className="mt-1 text-[12px] font-bold text-[#a5f0f8]">
              Perkiraan ukuran ±{formatTourBytes(tourEstimatedBytes(tourDuration))} — target di bawah 25 MB
            </p>
          </div>

          {!recordingSupport.supported && (
            <p role="alert" className="mt-3 rounded-2xl bg-[#c2543a]/14 px-3.5 py-2.5 text-[13px] font-semibold text-[var(--text)]">
              Perangkat ini belum bisa merekam video dari kantor. Coba Chrome atau Safari versi terbaru ya.
            </p>
          )}
          {tourError && (
            <p role="alert" className="mt-3 rounded-2xl bg-[#c2543a]/14 px-3.5 py-2.5 text-[13px] font-semibold text-[var(--text)]">
              {tourError}
            </p>
          )}

          <button
            type="button"
            disabled={!recordingSupport.supported}
            onClick={startTour}
            className="mt-4 flex w-full items-center justify-center gap-2.5 rounded-full bg-[#e63b3b] px-5 py-3.5 text-[15px] font-bold text-white shadow-lg transition hover:bg-[#f04a4a] active:scale-95 disabled:cursor-default disabled:opacity-45"
          >
            <span className="h-3 w-3 rounded-full bg-white" aria-hidden="true" />
            Mulai rekam
          </button>
          <p className="mt-2.5 text-[12.5px] leading-snug text-[var(--dim)]">
            Jangan pindah aplikasi selama rekaman. Karaktermu akan jalan ke {tourMode === "ruangan" ? tourRoomName(tourRoomId) : "atrium"}; kalau rapat lagi jalan, dia tetap duduk di ruang rapat.
          </p>
        </Sheet>
      )}

      {tourResult && !recording && (
        <Sheet title="Tur selesai" onClose={closeTourResult}>
          <video
            src={tourResult.url}
            controls
            playsInline
            preload="metadata"
            aria-label={`Pratinjau video tur ${tourResult.label}`}
            className="max-h-[52dvh] w-full rounded-3xl bg-black object-contain shadow-lg"
          />
          <p className="mt-3 text-base font-bold text-[var(--text)]">{tourResult.label}</p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            {formatTourClock(tourResult.duration)} · {TOUR_FORMATS[tourResult.format].width}×{TOUR_FORMATS[tourResult.format].height} · {tourResult.mimeType.includes("mp4") ? "MP4" : "WebM"} ·{" "}
            <span className="font-bold text-[var(--text)]">{formatTourBytes(tourResult.size)}</span> · tanpa suara
          </p>
          {tourResult.size <= TOUR_SEND_LIMIT_BYTES ? (
            <p className="mt-1 text-[13px] font-semibold text-[var(--dim)]">Ukuran file di bawah 25 MB.</p>
          ) : (
            <p role="alert" className="mt-2 rounded-2xl bg-[#c2543a]/14 px-3.5 py-2.5 text-[13px] font-semibold leading-snug text-[var(--text)]">
              File ini di atas 25 MB. Rekam lagi dengan durasi lebih pendek ya.
            </p>
          )}
          {tourResult.notice && (
            <p className="mt-2 rounded-2xl bg-[#f2c14e]/18 px-3.5 py-2.5 text-[13px] font-semibold leading-snug text-[var(--text)]">
              {tourResult.notice}
            </p>
          )}
          <a
            href={tourResult.url}
            download={tourResult.filename}
            className="mt-4 flex w-full items-center justify-center rounded-full bg-[#e63b3b] px-5 py-3.5 text-[15px] font-bold text-white shadow-lg transition hover:bg-[#f04a4a] active:scale-95"
          >
            Unduh video
          </a>
          <p className="mt-2 break-all text-center text-[11.5px] text-[var(--dim)]">{tourResult.filename}</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => {
                closeTourResult();
                setRecordOpen(true);
              }}
              className="flex-1 rounded-full bg-[var(--chip)] px-4 py-2.5 text-sm font-bold text-[var(--text)] active:scale-95"
            >
              Rekam lagi
            </button>
            <button
              type="button"
              onClick={closeTourResult}
              className="flex-1 rounded-full bg-[var(--chip)] px-4 py-2.5 text-sm font-bold text-[var(--text)] active:scale-95"
            >
              Tutup
            </button>
          </div>
        </Sheet>
      )}
    </OneScreen>
  );
}



/**
 * Tahap 3: inside one room. The 3D scene is built when this mounts and
 * thrown away when it leaves, so the isometric office underneath stays
 * exactly as light as it was. Drag turns a full circle, pinch or scroll
 * zooms, and the buttons do the same for anyone who would rather tap.
 */
function RoomInteriorView({
  roomId,
  zone,
  clock,
  phase,
  getState,
  officeName,
  playerName,
  notes,
  worship,
  prayerCity,
  now,
  clean,
  recordingAspect,
  deskNames,
  onEngine,
  onFailed,
  onExit,
}: {
  roomId: InteriorRoomId;
  zone: RoomZone;
  clock: string;
  phase: string;
  getState: () => ReturnType<OfficeGame["interiorState"]> | null;
  officeName: string;
  playerName: string;
  notes: Note[];
  worship: WorshipKind;
  prayerCity: PrayerCityId;
  now: Date;
  /** A tour is filming: no header, controls, or keyboard camera. */
  clean: boolean;
  recordingAspect: number | null;
  /** Hired employee names by neutral workstation index. */
  deskNames: string[];
  onEngine: (engine: RoomInterior | null) => void;
  onFailed: () => void;
  onExit: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<RoomInterior | null>(null);
  const stateRef = useRef(getState);
  stateRef.current = getState;
  const engineCallbackRef = useRef(onEngine);
  engineCallbackRef.current = onEngine;
  const failedCallbackRef = useRef(onFailed);
  failedCallbackRef.current = onFailed;
  const [people, setPeople] = useState<InteriorHudPerson[]>(() =>
    (getState()?.people ?? [])
      .filter((person) =>
        person.x >= zone.focus.x - 2 && person.x <= zone.focus.x + zone.focus.w + 2 &&
        person.y >= zone.focus.y - 2 && person.y <= zone.focus.y + zone.focus.h + 2)
      .slice(0, 9)
      .map((person) => ({
        id: person.id,
        name: person.name,
        activity: person.activity,
        isPlayer: person.isPlayer,
      })),
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;
    let engine: RoomInterior | null = null;
    try {
      engine = new RoomInterior(canvasRef.current, roomId, () => stateRef.current(), setPeople, {
        officeName,
        playerName,
        notes: notes.map((note) => ({ text: note.text, color: note.color })),
        deskNames,
        worship,
        prayerCity,
        now,
        recordingAspect: recordingAspect ?? undefined,
      });
      engineRef.current = engine;
      engineCallbackRef.current(engine);
    } catch {
      setFailed(true);
      failedCallbackRef.current();
    }
    return () => {
      engineCallbackRef.current(null);
      engine?.destroy();
      engineRef.current = null;
    };
    // The room is built once, as it stands when the owner walks in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  useEffect(() => {
    if (clean) return;
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === "escape") {
        e.preventDefault();
        onExit();
      } else if (key === "arrowright") engineRef.current?.rotateBy(30);
      else if (key === "arrowleft") engineRef.current?.rotateBy(-30);
      else if (key === "arrowup" || key === "+" || key === "=") engineRef.current?.zoomBy(0.82);
      else if (key === "arrowdown" || key === "-") engineRef.current?.zoomBy(1.22);
      else if (key === "0") engineRef.current?.resetView();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onExit, clean]);

  const control = (
    labelText: string,
    icon: string,
    run: () => void,
    wide = false,
  ) => (
    <button
      type="button"
      aria-label={labelText}
      onClick={run}
      className={`flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-white/12 px-3 py-2.5 text-[12.5px] font-bold text-[var(--hud-text)] transition hover:bg-white/20 active:scale-95 ${wide ? "" : "min-w-11"}`}
    >
      <Icon d={icon} size={16} />
      {wide && <span className="hidden sm:inline">{labelText}</span>}
    </button>
  );

  return (
    <div
      className="absolute inset-0 z-50 bg-[#11181f]"
      role={clean ? undefined : "dialog"}
      aria-modal={clean ? undefined : true}
      aria-label={`Di dalam ${zone.name}`}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full touch-none"
        role="img"
        aria-label={`Interior 3D ${zone.name}. Geser untuk memutar kamera 360 derajat, cubit atau scroll untuk zoom. Tombol Keluar atau Esc kembali ke kantor.`}
      />

      {!clean && (
      <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start gap-2 px-3 pt-3 sm:px-4">
        <div className="min-w-0 rounded-2xl bg-[#20282f]/94 px-3.5 py-2 text-[var(--hud-text)] shadow-lg">
          <p className="flex items-center gap-2 text-[16px] font-bold leading-tight">
            {zone.name}
            <span className="rounded-full bg-[#e8762e] px-2 py-0.5 text-[10.5px] font-bold text-[#241203]">360°</span>
          </p>
          <p className="text-xs leading-tight text-[var(--hud-dim)]">
            <span className="font-game">{clock}</span> · {phase} ·{" "}
            {people.length ? `${people.length} orang di dalam` : "lagi kosong"}
          </p>
        </div>
        <div className="flex-1" />
        <button
          type="button"
          onClick={onExit}
          className="pointer-events-auto flex shrink-0 items-center gap-1.5 rounded-full bg-[#62d7e8] px-4 py-2.5 text-sm font-bold text-[#14242c] shadow-lg transition hover:bg-[#8ce4f2] active:scale-95"
        >
          <Icon d={ICONS.kembali} size={16} />
          Keluar
        </button>
      </header>
      )}

      {failed && !clean && (
        <div className="absolute inset-0 grid place-items-center px-6">
          <div className="max-w-sm rounded-3xl bg-[#20282f] p-5 text-center text-[var(--hud-text)] shadow-2xl">
            <p className="text-base font-bold">Ruangan 3D-nya belum bisa dibuka di perangkat ini.</p>
            <p className="mt-2 text-sm text-[var(--hud-dim)]">
              Kantormu tetap aman dan jalan seperti biasa. Coba lagi dari HP atau browser lain ya.
            </p>
            <button
              type="button"
              onClick={onExit}
              className="mt-4 rounded-full bg-[#62d7e8] px-5 py-2.5 text-sm font-bold text-[#14242c] active:scale-95"
            >
              Kembali ke kantor
            </button>
          </div>
        </div>
      )}

      {!failed && !clean && (
        <div className="absolute inset-x-3 bottom-safe-offset-3 z-10 mx-auto max-w-2xl rounded-[26px] bg-[#20282f]/94 px-3 py-2.5 shadow-2xl">
          <p className="truncate px-1 text-[12.5px] leading-snug text-[var(--hud-dim)]" role="status">
            {people.length ? (
              <>
                <span className="font-bold text-[#a5f0f8]">
                  {people.map((person) => person.name).join(" · ")}
                </span>
                {" — "}
                {people[0]?.activity}
              </>
            ) : (
              "Lagi kosong — belum ada orang di sini."
            )}
          </p>
          <div className="mt-1.5 flex items-center gap-1.5">
            {control("Putar ke kiri", ICONS.putarKiri, () => engineRef.current?.rotateBy(-45), true)}
            {control("Putar ke kanan", ICONS.putarKanan, () => engineRef.current?.rotateBy(45), true)}
            {control("Zoom masuk", ICONS.zoom, () => engineRef.current?.zoomBy(0.78))}
            {control("Zoom keluar", ICONS.zoomKeluar, () => engineRef.current?.zoomBy(1.28))}
            {control("Atur ulang tampilan", ICONS.aturUlang, () => engineRef.current?.resetView())}
            <p className="min-w-0 flex-1 truncate pl-1 text-right text-[11.5px] leading-snug text-[var(--hud-dim)]">
              Geser · cubit
            </p>
          </div>
        </div>
      )}

    </div>
  );
}


/**
 * The zoomed room's card: what it is, its clearly labelled example
 * dashboard, and — always live — who is really inside it
 * and what they are doing.
 */
function RoomInfoPanel({
  zone,
  people,
  profile,
  runningIds,
  notesCount,
  now,
  employees,
  onBack,
  onWalk,
  onEnter,
  onRecord,
}: {
  zone: RoomZone;
  people: Array<{ id: string; activity: string }>;
  profile: OfficeProfile;
  runningIds: Set<string>;
  notesCount: number;
  /** The office clock on screen, debug hour included. */
  now: Date;
  employees: NpcDef[];
  onBack: () => void;
  onWalk: () => void;
  /** Into the 360 interior — every room has one, and this is the door. */
  onEnter: () => void;
  /** Film this room's episode: outside, 360 interior, and back out. */
  onRecord: () => void;
}) {
  const status =
    zone.id === "atrium"
      ? [...zone.status, { label: "Papan catatan", value: notesCount ? `${notesCount} catatan` : "Kosong" }]
      : zone.status;
  const prayer = zone.id === "ibadah" && profile.worship === "masjid"
    ? prayerState(profile.prayerCity, now)
    : null;
  return (
    <section
      aria-label={`Info ${zone.name}`}
      className={`sheet-up absolute inset-x-3 bottom-safe-offset-3 z-30 overflow-y-auto rounded-3xl bg-[#20282f]/97 p-4 text-[var(--hud-text)] shadow-2xl md:inset-x-auto md:right-4 md:top-[76px] md:bottom-auto md:max-h-[calc(100%-96px)] md:w-[332px] max-h-[44dvh]`}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold leading-tight">{zone.name}</h2>
          <p className="mt-0.5 text-[13px] leading-snug text-[var(--hud-dim)]">{zone.desc}</p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#62d7e8] px-3.5 py-2 text-[13px] font-bold text-[#14242c] shadow-lg transition hover:bg-[#8ce4f2] active:scale-95"
        >
          <Icon d={ICONS.kembali} size={15} />
          Kembali
        </button>
      </div>

      <button
        type="button"
        onClick={onEnter}
        aria-label={`Masuk ke ${zone.name}`}
        className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-full bg-[#e8762e] px-4 py-3 text-[14.5px] font-bold text-[#241203] shadow-lg transition hover:bg-[#f08a3c] active:scale-95"
      >
        <Icon d={ICONS.masuk} size={17} />
        Masuk ke dalam · kamera 360°
      </button>

      <button
        type="button"
        onClick={onRecord}
        aria-label={`Rekam tur ${zone.name}`}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-[13.5px] font-bold text-[var(--hud-text)] ring-1 ring-white/12 transition hover:bg-white/16 active:scale-95"
      >
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff4d4d] shadow-[0_0_0_4px_rgba(255,77,77,0.16)]" aria-hidden="true" />
        Rekam tur ruangan ini
      </button>

      {prayer && (
        <section aria-label={`Jadwal sholat ${prayer.city.name} hari ini`} className="mt-3.5 rounded-2xl bg-[#10241f] px-3.5 py-3 ring-1 ring-[#c9a45c]/50">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h3 className="text-[13px] font-bold text-[#e3c07a]">Jadwal sholat hari ini</h3>
            <p className="text-[11.5px] font-semibold text-[#a8d8c8]">{prayer.city.name} · {prayer.city.zone}</p>
          </div>
          <p className="mt-1 text-[12.5px] font-semibold text-[#e6f2ec]">
            {prayer.justEntered && prayer.current
              ? `Waktu ${prayer.current.name} baru masuk. Yang mau sholat jalan sendiri ke masjid.`
              : `Berikutnya ${prayer.next.name} pukul ${formatMinutes(prayer.next.minutes)}.`}
          </p>
          <ul className="mt-2 grid gap-1">
            {prayer.times.map((time) => {
              const isNext = time.name === prayer.next.name && time.minutes === prayer.next.minutes;
              const isCurrent = prayer.current?.name === time.name;
              return (
                <li
                  key={time.name}
                  className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 ${isNext ? "bg-[#e3c07a]/18" : "bg-white/5"}`}
                >
                  <span className={`h-2 w-2 shrink-0 rounded-full ${isCurrent ? "bg-[#5ce8a0]" : "bg-white/20"}`} />
                  <span className="min-w-0 flex-1 text-[13px] font-bold">{time.name}</span>
                  {isCurrent && <span className="text-[10.5px] font-bold text-[#a8d8c8]">terakhir masuk</span>}
                  {isNext && <span className="rounded-full bg-[#e3c07a] px-2 py-0.5 text-[10.5px] font-bold text-[#241203]">berikutnya</span>}
                  <span className="font-game text-[14px] font-bold text-[#e3c07a]">{formatMinutes(time.minutes)}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-[11px] leading-snug text-[#7fa898]">
            Perhitungan astronomis dari koordinat pusat {prayer.city.name}; bisa berbeda beberapa menit dari jadwal resmi setempat. Kota bisa diganti di Karakterku.
          </p>
        </section>
      )}

      <div className="mt-3.5 flex items-center gap-2">
        <h3 className="text-[13px] font-bold">Status ruangan</h3>
        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10.5px] font-bold text-[var(--hud-dim)]">data contoh</span>
      </div>
      <dl className="mt-1.5 flex flex-wrap gap-x-4 gap-y-2 rounded-2xl bg-white/6 px-3.5 py-3">
        {status.map((row) => (
          <div key={row.label} className="min-w-[86px] flex-1">
            <dt className="text-[10.5px] font-bold text-[var(--hud-dim)]">{row.label}</dt>
            <dd className="mt-0.5 flex items-center gap-1.5 text-[13px] font-bold leading-tight text-[#a5f0f8]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4caf7d]" />
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <h3 className="mt-3.5 text-[13px] font-bold">
        Di dalam sekarang
        <span className="ml-2 rounded-full bg-[#62d7e8] px-2 py-0.5 text-[11px] font-bold text-[#14242c]">{people.length}</span>
      </h3>
      {people.length === 0 ? (
        <p className="mt-1.5 text-[13px] text-[var(--hud-dim)]">Lagi kosong. Jalan ke sini kalau mau mampir.</p>
      ) : (
        <ul className="mt-1.5 max-h-40 space-y-1 overflow-y-auto pr-1 md:max-h-64">
          {people.map((person) => {
            const npc = employees.find((n) => n.id === person.id);
            return (
              <li key={person.id} className="flex items-center gap-2.5 rounded-2xl bg-white/6 px-2.5 py-1.5">
                <Avatar
                  look={npc?.look ?? profile}
                  bg={avatarBg(person.id)}
                  className="h-11 w-9 shrink-0 rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-bold leading-tight">
                    {npc?.name ?? profile.displayName}
                    <span className="ml-1.5 text-[11px] font-bold text-[var(--hud-dim)]">{npc?.role ?? "kamu"}</span>
                    {runningIds.has(person.id) && (
                      <span className="ml-1.5 rounded-full bg-[#62d7e8] px-1.5 py-0.5 text-[10px] font-bold text-[#14242c]">lagi ngerjain tugas</span>
                    )}
                  </p>
                  <p className="truncate text-[12px] text-[var(--hud-dim)]">{person.activity}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-3.5 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onWalk}
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/12 px-4 py-2.5 text-[13px] font-bold transition hover:bg-white/20 active:scale-95"
        >
          <Icon d={ICONS.pin} size={15} />
          Jalan ke sini
        </button>
        <p className="text-[11.5px] leading-snug text-[var(--hud-dim)]">
          Ketuk lantai buat jalan ke titik itu. Buat pindah zoom, ketuk ruangan lain 3 kali cepat berturut-turut. Esc juga kembali.
        </p>
      </div>
    </section>
  );
}

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/55 sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="Tutup panel" onClick={onClose} className="absolute inset-0 cursor-default" />
      <div className="sheet-up relative flex max-h-[92%] w-full max-w-2xl flex-col rounded-t-[28px] bg-[var(--bg)] shadow-2xl sm:rounded-[28px]">
        <div className="flex items-center justify-between px-5 pb-1 pt-4">
          <h2 className="text-xl font-bold text-[var(--text)]">{title}</h2>
          <button type="button" aria-label={`Tutup ${title.toLowerCase()}`} onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-[var(--chip)] text-[var(--text)] active:scale-95">
            <Icon d={ICONS.tutup} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 pt-2 pb-safe-offset-5">{children}</div>
      </div>
    </div>
  );
}

function taskTime(iso: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  }).format(new Date(iso));
}

function ProviderNotice({
  provider,
  onOpenProvider,
}: {
  provider: ProviderStatus;
  onOpenProvider: () => void;
}) {
  if (provider.configured) {
    return (
      <p className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-[#4caf7d]/14 px-3.5 py-2.5 text-[13px] font-semibold text-[var(--text)]">
        <span className="h-2 w-2 rounded-full bg-[#4caf7d]" aria-hidden="true" />
        Provider aktif: {provider.label} · {provider.model}
        <button type="button" onClick={onOpenProvider} className="ml-auto rounded-full bg-[var(--surface)] px-3 py-1 text-[12px] font-bold active:scale-95">
          Ganti
        </button>
      </p>
    );
  }
  return (
    <div className="mt-3 rounded-2xl bg-[#f2c14e]/18 px-3.5 py-3 text-[13px] leading-snug text-[var(--text)]">
      <p className="font-bold">Provider belum diatur.</p>
      <p className="mt-0.5 text-[var(--dim)]">
        Isi API key dan model OpenAI, Anthropic, Gemini, atau OpenRouter dulu supaya karyawan bisa menjawab.
      </p>
      <button
        type="button"
        onClick={onOpenProvider}
        className="mt-2 rounded-full bg-[#26313a] px-3.5 py-2 text-[12.5px] font-bold text-[#a5f0f8] active:scale-95"
      >
        Atur provider
      </button>
    </div>
  );
}

function TasksBoard({
  employees, provider, tasks, selectedId, onSelect, playerName, onChanged, onAddEmployee, onOpenProvider, onAssigned,
}: {
  employees: NpcDef[];
  provider: ProviderStatus;
  tasks: Task[];
  selectedId: string;
  onSelect: (id: string) => void;
  playerName: string;
  onChanged: () => void;
  onAddEmployee: () => void;
  onOpenProvider: () => void;
  onAssigned: (npc: NpcDef) => void;
}) {
  const [brief, setBrief] = useState("");
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const npc = employees.find((n) => n.id === selectedId) ?? employees[0];
  const busyTask = npc ? tasks.find((t) => t.npcId === npc.id && t.status === "dikerjakan") : undefined;

  const assign = useMutation({
    mutationFn: () => {
      if (!npc) throw new Error("Tambah karyawan dulu ya.");
      return api.assignTask({ npcId: npc.id, brief: brief.trim(), playerName });
    },
    onSuccess: () => {
      setBrief("");
      setError("");
      if (npc) onAssigned(npc);
    },
    onError: (e) => setError(errorMessage(e, "Tugasnya gagal dikirim. Coba lagi ya.")),
  });
  const remove = useMutation({
    mutationFn: (id: number) => api.deleteTask({ id }),
    onSuccess: onChanged,
    onError: () => setError("Tugas gagal dihapus. Coba lagi ya."),
  });

  return (
    <div>
      <p className="text-sm text-[var(--dim)]">
        Kasih kerjaan sesuai jobdesk yang kamu tulis. Di v0.1 hasilnya berupa teks dari provider pilihanmu; karyawan tidak otomatis membaca file komputer, browsing, atau mengubah aplikasi lain.
      </p>
      <ProviderNotice provider={provider} onOpenProvider={onOpenProvider} />

      {!npc ? (
        <div className="mt-3 rounded-3xl bg-[var(--chip)] p-6 text-center">
          <p className="text-3xl" aria-hidden="true">🪑</p>
          <p className="mt-2 font-bold text-[var(--text)]">Belum ada karyawan.</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-[var(--dim)]">
            Pilih karakter, beri nama, dan tulis jobdesk-nya dulu. Setelah itu dia bisa menerima tugas di sini.
          </p>
          <button
            type="button"
            onClick={onAddEmployee}
            className="mt-3 rounded-full bg-[#62d7e8] px-4 py-2.5 text-sm font-bold text-[#14242c] active:scale-95"
          >
            Tambah karyawan
          </button>
        </div>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {employees.map((n) => {
              const busy = tasks.some((t) => t.npcId === n.id && t.status === "dikerjakan");
              return (
                <button
                  key={n.id}
                  type="button"
                  aria-label={`Pilih ${n.name}, ${n.role}${busy ? ", lagi kerja" : ""}`}
                  aria-pressed={npc.id === n.id}
                  onClick={() => { onSelect(n.id); setError(""); }}
                  className={`relative rounded-2xl border-2 px-1 py-2 text-center transition active:scale-95 ${
                    npc.id === n.id
                      ? "border-[#62d7e8] bg-[var(--surface)] shadow"
                      : "border-transparent bg-[var(--chip)]"
                  }`}
                >
                  <Avatar look={n.look} bg={avatarBg(n.id)} className="mx-auto h-14 w-12 rounded-xl" />
                  <span className="mt-1 block truncate text-[12.5px] font-bold text-[var(--text)]">{n.name}</span>
                  <span className="block truncate text-[10.5px] font-semibold leading-tight text-[var(--dim)]">{n.role}</span>
                  {busy && (
                    <span className="absolute right-1.5 top-1.5 flex items-center gap-1 rounded-full bg-[#62d7e8] px-1.5 py-0.5 text-[9.5px] font-bold text-[#2b2119]">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#2b2119]" />
                      kerja
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <form
            className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5"
            onSubmit={(event) => {
              event.preventDefault();
              if (!provider.configured) {
                setError("Atur provider dulu, lalu kirim tugasnya lagi ya.");
                return;
              }
              if (!brief.trim()) {
                setError("Tulis dulu tugasnya.");
                return;
              }
              setError("");
              assign.mutate();
            }}
          >
            <p className="text-[15px] font-bold text-[var(--text)]">
              {npc.name} <span className="ml-1 rounded-full bg-[#26313a] px-2 py-0.5 align-middle text-[11px] font-bold text-[#a5f0f8]">{npc.role}</span>
            </p>
            <p className="mt-2 text-[11px] font-bold uppercase tracking-wide text-[var(--dim)]">Jobdesk tulisanmu</p>
            <p className="mt-0.5 whitespace-pre-wrap text-[13px] leading-snug text-[var(--dim)]">{npc.jobdesk}</p>

            {busyTask ? (
              <p className="mt-3 rounded-2xl bg-[#62d7e8]/25 px-3.5 py-2.5 text-[13.5px] font-semibold text-[var(--text)]">
                ⏳ {npc.name} lagi ngerjain: “{busyTask.brief}” — tunggu selesai dulu, atau pilih karyawan lain.
              </p>
            ) : (
              <>
                <label htmlFor="task-brief" className="mt-3.5 block text-[13px] font-bold text-[var(--text)]">
                  Tugas buat {npc.name}
                </label>
                <textarea
                  maxLength={LIMITS.task}
                  required
                  id="task-brief"
                  aria-label={`Tugas buat ${npc.name}`}
                  value={brief}
                  onChange={(event) => setBrief(event.target.value)}
                  placeholder="Tulis hasil teks yang kamu butuhkan, bahan yang harus dipakai, dan format jawabannya…"
                  rows={4}
                  className="mt-1.5 w-full resize-none rounded-2xl bg-[var(--chip)] px-3.5 py-2.5 text-[15px] text-[var(--text)] outline-none placeholder:text-[var(--dim)] focus:ring-2 focus:ring-[var(--accent)]"
                />
                <button
                  type="submit"
                  disabled={assign.isPending}
                  className="mt-3 w-full rounded-full bg-[#62d7e8] py-3 text-[15px] font-bold text-[#2b2119] active:scale-[0.98] disabled:opacity-60"
                >
                  {assign.isPending ? `Menghubungi ${provider.label}…` : `Kasih tugas ke ${npc.name}`}
                </button>
                <p className="mt-2 text-center text-[12px] text-[var(--dim)]">
                  Server lokal tetap harus jalan selama provider menjawab. Hasilnya tersimpan di papan ini.
                </p>
              </>
            )}
            {error && <p role="alert" className="mt-2 text-sm font-semibold text-[#c2543a]">{error}</p>}
          </form>
        </>
      )}

      <h3 className="mt-5 text-[15px] font-bold text-[var(--text)]">
        Papan tugas
        {tasks.length > 0 && (
          <span className="ml-2 text-[12.5px] font-semibold text-[var(--dim)]">
            {tasks.filter((t) => t.status === "dikerjakan").length} dikerjakan · {tasks.filter((t) => t.status === "selesai").length} selesai
          </span>
        )}
      </h3>
      {tasks.length === 0 ? (
        <div className="mt-2.5 rounded-3xl bg-[var(--chip)] p-6 text-center">
          <p className="text-3xl">📋</p>
          <p className="mt-2 font-bold text-[var(--text)]">Belum ada tugas.</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-[var(--dim)]">
            Kasih satu tugas di atas, nanti karyawan yang dipilih balik ke mejanya selama provider bekerja.
          </p>
        </div>
      ) : (
        <ul className="mt-2.5 grid gap-2.5">
          {tasks.map((task) => {
            const owner = employees.find((n) => n.id === task.npcId);
            const open = expanded.has(task.id);
            const result = task.result ?? "";
            const long = result.length > 420;
            return (
              <li key={task.id} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
                <div className="flex items-center gap-2.5">
                  {owner && <Avatar look={owner.look} bg={avatarBg(owner.id)} className="h-11 w-10 shrink-0 rounded-xl" />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-bold leading-tight text-[var(--text)]">
                      {owner?.name ?? "Karyawan lama"} <span className="font-semibold text-[var(--dim)]">· {owner?.role ?? "sudah dihapus"}</span>
                    </p>
                    <p className="text-[11.5px] font-semibold text-[var(--dim)]">
                      {taskTime(task.createdAt)}{task.completedAt && task.status === "selesai" ? ` → selesai ${taskTime(task.completedAt)}` : ""}
                    </p>
                  </div>
                  <span
                    className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
                      task.status === "dikerjakan"
                        ? "bg-[#62d7e8] text-[#2b2119]"
                        : task.status === "selesai"
                          ? "bg-[#4caf7d] text-white"
                          : "bg-[#c2543a] text-white"
                    }`}
                  >
                    {task.status === "dikerjakan" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#2b2119]" />}
                    {task.status === "dikerjakan" ? "Dikerjakan" : task.status === "selesai" ? "Selesai" : "Belum berhasil"}
                  </span>
                </div>

                <p className="mt-2.5 text-[14.5px] font-bold leading-snug text-[var(--text)]">{task.brief}</p>

                {task.status === "dikerjakan" && (
                  <p className="mt-1.5 text-[13px] text-[var(--dim)]">
                    {owner?.name ?? "Karyawan ini"} lagi fokus di mejanya. Halaman ini ngecek sendiri — hasilnya muncul begitu selesai.
                  </p>
                )}
                {task.status === "gagal" && owner && (
                  <p className="mt-1.5 whitespace-pre-wrap break-words text-[13px] leading-relaxed text-[var(--dim)]">
                    {result || "Tugas ini belum sempat selesai. Cek provider-nya, lalu kasih lagi ya."}
                  </p>
                )}


                {task.status === "selesai" && result && (
                  <div className="mt-2.5 rounded-2xl bg-[var(--chip)] px-3.5 py-3">
                    <p className="whitespace-pre-wrap break-words text-[14px] leading-relaxed text-[var(--text)]">
                      {open || !long ? result : `${result.slice(0, 420)}…`}
                    </p>
                    {long && (
                      <button
                        type="button"
                        aria-label={`${open ? "Tutup" : "Baca selengkapnya"} hasil tugas ${owner?.name ?? ""}: ${task.brief.slice(0, 40)}`}
                        onClick={() =>
                          setExpanded((all) => {
                            const next = new Set(all);
                            if (next.has(task.id)) next.delete(task.id);
                            else next.add(task.id);
                            return next;
                          })
                        }
                        className="mt-2 rounded-full bg-[var(--surface)] px-3.5 py-1.5 text-[12.5px] font-bold text-[var(--text)] active:scale-95"
                      >
                        {open ? "Tutup" : "Baca selengkapnya"}
                      </button>
                    )}
                  </div>
                )}

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {task.status === "selesai" && result && (
                    <button
                      type="button"
                      aria-label={`Salin hasil tugas ${owner?.name ?? ""}: ${task.brief.slice(0, 40)}`}
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(result);
                          setCopiedId(task.id);
                        } catch {
                          setError("Belum bisa menyalin dari sini — buka hasilnya lalu salin manual ya.");
                        }
                      }}
                      className="rounded-full bg-[var(--chip)] px-3.5 py-1.5 text-[12.5px] font-bold text-[var(--text)] active:scale-95"
                    >
                      {copiedId === task.id ? "Tersalin ✓" : "Salin hasil"}
                    </button>
                  )}
                  {task.status === "gagal" && (
                    <button
                      type="button"
                      aria-label={`Kasih lagi tugas ke ${owner?.name ?? "tim"}: ${task.brief.slice(0, 40)}`}
                      onClick={() => { onSelect(task.npcId); setBrief(task.brief); setError(""); }}
                      className="rounded-full bg-[#62d7e8] px-3.5 py-1.5 text-[12.5px] font-bold text-[#2b2119] active:scale-95"
                    >
                      Kasih lagi
                    </button>
                  )}
                  {task.status !== "dikerjakan" && (
                    <button
                      type="button"
                      aria-label={`Hapus tugas ${owner?.name ?? ""}: ${task.brief.slice(0, 40)}`}
                      onClick={() => remove.mutate(task.id)}
                      className="rounded-full bg-[var(--chip)] px-3.5 py-1.5 text-[12.5px] font-bold text-[#c2543a] active:scale-95"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** The card at the bottom of the screen while a meeting is happening. */
function MeetingCard({
  employees, session, arrived, onNext, onSkip, onRetry, onDismiss, onSeeResult,
}: {
  employees: NpcDef[];
  session: MeetingSession;
  arrived: number;
  onNext: () => void;
  onSkip: () => void;
  onRetry: () => void;
  onDismiss: () => void;
  onSeeResult: () => void;
}) {
  const turn = session.phase === "diskusi" ? session.meeting?.discussion[session.turn] : undefined;
  const speaker = turn ? employees.find((n) => n.id === turn.npcId) : undefined;
  const total = session.meeting?.discussion.length ?? 0;
  return (
    <div className="sheet-up absolute inset-x-3 bottom-safe-offset-3 z-30 mx-auto max-w-xl rounded-3xl border-2 border-[#2b2119]/70 bg-[#f2f5f6] p-3.5 text-[#2b2119] shadow-2xl sm:p-4">
      <p className="flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-wide text-[#147d96]">
        <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#c2543a]" />
        Rapat tim · ruang rapat
      </p>
      <p className="mt-1 text-[15.5px] font-bold leading-snug">{session.topic}</p>

      {session.phase === "kumpul" && (
        <>
          <p role="status" className="mt-2 text-[14px] leading-snug text-[#3d4a54]">
            {arrived >= employees.length
              ? "Semua sudah kumpul. Provider lagi menyusun diskusinya…"
              : `Tim lagi jalan ke ruang rapat… ${arrived} dari ${employees.length} sudah duduk.`}
          </p>
          <div className="mt-2.5 flex gap-1" aria-hidden="true">
            {employees.map((n, i) => (
              <span key={n.id} className={`h-2 flex-1 rounded-full ${i < arrived ? "bg-[#1d8aa8]" : "bg-[#c8d4d9]"}`} />
            ))}
          </div>
          <button type="button" onClick={onDismiss} className="mt-3 rounded-full bg-[#d5dee2] px-4 py-2 text-[13px] font-bold text-[#3d4a54] active:scale-95">
            Batalkan rapat
          </button>
        </>
      )}

      {session.phase === "diskusi" && turn && speaker && (
        <>
          <div className="mt-2.5 flex items-start gap-3">
            <Avatar look={speaker.look} bg={avatarBg(speaker.id)} className="h-16 w-14 shrink-0 rounded-2xl" />
            <div className="min-w-0 flex-1">
              <p className="text-[14.5px] font-bold leading-tight">
                {speaker.name}
                <span className="ml-2 rounded-full bg-[#26313a] px-2 py-0.5 align-middle text-[11px] font-bold text-[#a5f0f8]">{speaker.role}</span>
              </p>
              <p className="mt-1 text-[14.5px] leading-snug">{turn.text}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="text-[11.5px] font-bold text-[#6b7a83]">{session.turn + 1}/{total}</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#c8d4d9]" aria-hidden="true">
              <div className="h-full rounded-full bg-[#1d8aa8] transition-all" style={{ width: `${total ? ((session.turn + 1) / total) * 100 : 0}%` }} />
            </div>
            <button type="button" onClick={onSkip} className="shrink-0 rounded-full bg-[#d5dee2] px-3.5 py-2 text-[12.5px] font-bold text-[#3d4a54] active:scale-95">
              Lewati diskusi
            </button>
            <button type="button" onClick={onNext} className="shrink-0 rounded-full bg-[#62d7e8] px-4 py-2 text-[13px] font-bold text-[#2b2119] active:scale-95">
              Berikutnya
            </button>
          </div>
        </>
      )}

      {session.phase === "selesai" && session.meeting && (
        <>
          <p role="status" className="mt-2 text-[14px] font-bold text-[#1f6b48]">Rapat selesai ✅ Notulennya tersimpan.</p>
          {session.meeting.decisions.length > 0 && (
            <ul className="mt-1.5 grid gap-1">
              {session.meeting.decisions.map((d) => (
                <li key={d} className="flex gap-2 text-[13.5px] leading-snug">
                  <span aria-hidden="true" className="font-bold text-[#1d8aa8]">•</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={onSeeResult} className="rounded-full bg-[#62d7e8] px-4 py-2.5 text-[13.5px] font-bold text-[#2b2119] active:scale-95">
              Lihat hasil &amp; tindak lanjut
            </button>
            <button type="button" onClick={onDismiss} className="rounded-full bg-[#d5dee2] px-4 py-2.5 text-[13.5px] font-bold text-[#3d4a54] active:scale-95">
              Selesai, bubarkan
            </button>
          </div>
        </>
      )}

      {session.phase === "gagal" && (
        <>
          <p role="alert" className="mt-2 text-[14px] font-semibold text-[#c2543a]">{session.error}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={onRetry} className="rounded-full bg-[#62d7e8] px-4 py-2.5 text-[13.5px] font-bold text-[#2b2119] active:scale-95">
              Coba lagi
            </button>
            <button type="button" onClick={onDismiss} className="rounded-full bg-[#d5dee2] px-4 py-2.5 text-[13.5px] font-bold text-[#3d4a54] active:scale-95">
              Bubarkan
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const MEETING_PRESETS = [
  "Apa prioritas kita minggu ini?",
  "Gimana cara menyelesaikan proyek ini dengan rapi?",
  "Apa yang perlu diperbaiki dari alur kerja kita?",
  "Bagi pekerjaan berikutnya sesuai jobdesk masing-masing",
];

function MeetingsBoard({
  employees, provider, meetings, tasks, playerName, initialOpenId, onChanged, onAddEmployee, onOpenProvider, onStart, onGoRoom,
}: {
  employees: NpcDef[];
  provider: ProviderStatus;
  meetings: Meeting[];
  tasks: Task[];
  playerName: string;
  initialOpenId: number | null;
  onChanged: () => void;
  onAddEmployee: () => void;
  onOpenProvider: () => void;
  onStart: (topic: string) => void;
  onGoRoom: () => void;
}) {
  const [topic, setTopic] = useState("");
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState<number | null>(initialOpenId);
  const [assigned, setAssigned] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<number | null>(null);
  useEffect(() => {
    if (initialOpenId) document.getElementById(`meeting-${initialOpenId}`)?.scrollIntoView({ block: "start" });
  }, [initialOpenId]);

  const assign = useMutation({
    mutationFn: (vars: { npcId: string; brief: string; key: string }) =>
      api.assignTask({ npcId: vars.npcId, brief: vars.brief, playerName }),
    onSuccess: (_data, vars) => {
      setAssigned((all) => new Set(all).add(vars.key));
      setError("");
      onChanged();
    },
    onError: (e) => setError(errorMessage(e, "Tugasnya gagal dikirim. Coba lagi ya.")),
  });
  const remove = useMutation({
    mutationFn: (id: number) => api.deleteMeeting({ id }),
    onSuccess: onChanged,
    onError: () => setError("Notulen gagal dihapus. Coba lagi ya."),
  });

  return (
    <div>
      <p className="text-sm text-[var(--dim)]">
        Tulis topiknya, semua karyawan kumpul dan bahas dari jobdesk yang kamu tulis — keputusan dan tindak lanjutnya tersimpan di sini.
      </p>
      <ProviderNotice provider={provider} onOpenProvider={onOpenProvider} />
      <button type="button" onClick={onGoRoom} className="mt-2 rounded-full bg-[var(--chip)] px-3.5 py-1.5 text-[12.5px] font-bold text-[var(--text)] active:scale-95">
        Lihat ruangannya dulu
      </button>

      {employees.length === 0 ? (
        <div className="mt-3 rounded-3xl bg-[var(--chip)] p-6 text-center">
          <p className="text-3xl" aria-hidden="true">🪑</p>
          <p className="mt-2 font-bold text-[var(--text)]">Belum ada yang bisa diajak rapat.</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-[var(--dim)]">
            Tambah karyawan dan jobdesk-nya dulu. Setelah itu mereka bisa kumpul di ruang rapat.
          </p>
          <button
            type="button"
            onClick={onAddEmployee}
            className="mt-3 rounded-full bg-[#62d7e8] px-4 py-2.5 text-sm font-bold text-[#14242c] active:scale-95"
          >
            Tambah karyawan
          </button>
        </div>
      ) : (
      <form
        className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5"
        onSubmit={(event) => {
          event.preventDefault();
          if (!provider.configured) {
            setError("Atur provider dulu, lalu mulai rapatnya lagi ya.");
            return;
          }
          if (!topic.trim()) {
            setError("Tulis dulu topik rapatnya, atau ketuk salah satu contoh di bawah.");
            return;
          }
          setError("");
          onStart(topic.trim());
        }}
      >
        <div className="flex flex-wrap gap-1.5">
          {MEETING_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => { setTopic(preset); setError(""); }}
              className="rounded-full bg-[var(--chip)] px-3 py-1.5 text-left text-[12.5px] font-semibold leading-snug text-[var(--text)] active:scale-95"
            >
              {preset}
            </button>
          ))}
        </div>
        <label htmlFor="meeting-topic" className="mt-3.5 block text-[13px] font-bold text-[var(--text)]">
          Topik rapat
        </label>
        <textarea
          maxLength={LIMITS.meetingTopic} required
          id="meeting-topic"
          aria-label="Topik rapat"
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          placeholder="Misalnya: apa yang harus kita selesaikan lebih dulu minggu ini?"
          rows={2}
          className="mt-1.5 w-full resize-none rounded-2xl bg-[var(--chip)] px-3.5 py-2.5 text-[15px] text-[var(--text)] outline-none placeholder:text-[var(--dim)] focus:ring-2 focus:ring-[var(--accent)]"
        />
        <button type="submit" className="mt-3 w-full rounded-full bg-[#62d7e8] py-3 text-[15px] font-bold text-[#2b2119] active:scale-[0.98]">
          Panggil semua ke ruang rapat
        </button>
        {error && <p role="alert" className="mt-2 text-sm font-semibold text-[#c2543a]">{error}</p>}
      </form>
      )}

      <h3 className="mt-5 text-[15px] font-bold text-[var(--text)]">
        Hasil rapat
        {meetings.length > 0 && <span className="ml-2 text-[12.5px] font-semibold text-[var(--dim)]">{meetings.length} rapat tersimpan</span>}
      </h3>
      {meetings.length === 0 ? (
        <div className="mt-2.5 rounded-3xl bg-[var(--chip)] p-6 text-center">
          <p className="text-3xl">🪑</p>
          <p className="mt-2 font-bold text-[var(--text)]">Belum pernah rapat.</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-[var(--dim)]">
            Ruangannya sudah siap. Kasih satu topik di atas, nanti karyawanmu jalan sendiri ke sana.
          </p>
        </div>
      ) : (
        <ul className="mt-2.5 grid gap-2.5">
          {meetings.map((meeting) => {
            const open = openId === meeting.id;
            return (
              <li key={meeting.id} id={`meeting-${meeting.id}`} className="scroll-mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
                <p className="text-[11.5px] font-semibold text-[var(--dim)]">{taskTime(meeting.createdAt)}</p>
                <p className="mt-0.5 text-[15px] font-bold leading-snug text-[var(--text)]">{meeting.topic}</p>

                {meeting.decisions.length > 0 && (
                  <>
                    <p className="mt-2.5 text-[12px] font-bold uppercase tracking-wide text-[var(--accent)]">Keputusan</p>
                    <ul className="mt-1 grid gap-1">
                      {meeting.decisions.map((d) => (
                        <li key={d} className="flex gap-2 text-[13.5px] leading-snug text-[var(--text)]">
                          <span aria-hidden="true" className="font-bold text-[var(--accent)]">•</span>
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {meeting.followups.length > 0 && (
                  <>
                    <p className="mt-3 text-[12px] font-bold uppercase tracking-wide text-[var(--accent)]">Tindak lanjut</p>
                    <ul className="mt-1.5 grid gap-2">
                      {meeting.followups.map((f) => {
                        const owner = employees.find((n) => n.id === f.npcId);
                        const key = `${meeting.id}-${f.npcId}`;
                        const busy = tasks.some((task) => task.npcId === f.npcId && task.status === "dikerjakan");
                        const done = assigned.has(key);
                        return (
                          <li key={key} className="flex items-start gap-2.5 rounded-2xl bg-[var(--chip)] px-3 py-2.5">
                            {owner && <Avatar look={owner.look} bg={avatarBg(owner.id)} className="h-11 w-10 shrink-0 rounded-xl" />}
                            <div className="min-w-0 flex-1">
                              <p className="text-[13px] font-bold leading-tight text-[var(--text)]">
                                {owner?.name ?? "Karyawan lama"} <span className="font-semibold text-[var(--dim)]">· {owner?.role ?? "sudah dihapus"}</span>
                              </p>
                              <p className="mt-0.5 text-[13.5px] leading-snug text-[var(--text)]">{f.task}</p>
                              <button
                                type="button"
                                disabled={!owner || done || busy || assign.isPending || !provider.configured}
                                aria-label={`Kasih tugas tindak lanjut ke ${owner?.name ?? f.npcId}: ${f.task.slice(0, 40)}`}
                                onClick={() => assign.mutate({ npcId: f.npcId, brief: f.task, key })}
                                className="mt-1.5 rounded-full bg-[#26313a] px-3.5 py-1.5 text-[12.5px] font-bold text-[#a5f0f8] active:scale-95 disabled:opacity-55"
                              >
                                {!owner ? "Karyawan sudah dihapus" : done ? "Sudah dikerjakan ✓" : busy ? `${owner.name} lagi kerja` : !provider.configured ? "Atur provider dulu" : "Kasih tugas ini"}
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                )}

                {open && (
                  <>
                    <p className="mt-3 text-[12px] font-bold uppercase tracking-wide text-[var(--accent)]">Diskusinya</p>
                    <div className="mt-1.5 grid gap-2">
                      {meeting.discussion.map((turn, i) => {
                        const speaker = employees.find((n) => n.id === turn.npcId);
                        return (
                          <div key={i} className="flex items-start gap-2.5">
                            {speaker && <Avatar look={speaker.look} bg={avatarBg(speaker.id)} className="h-10 w-9 shrink-0 rounded-lg" />}
                            <p className="min-w-0 flex-1 text-[13.5px] leading-snug text-[var(--text)]">
                              <span className="font-bold">{speaker?.name ?? "Karyawan lama"}: </span>
                              {turn.text}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                <div className="mt-3 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    aria-label={`${open ? "Tutup" : "Baca"} diskusi rapat: ${meeting.topic.slice(0, 40)}`}
                    onClick={() => setOpenId(open ? null : meeting.id)}
                    className="rounded-full bg-[var(--chip)] px-3.5 py-1.5 text-[12.5px] font-bold text-[var(--text)] active:scale-95"
                  >
                    {open ? "Tutup diskusi" : "Baca diskusinya"}
                  </button>
                  <button
                    type="button"
                    aria-label={`Salin notulen rapat: ${meeting.topic.slice(0, 40)}`}
                    onClick={async () => {
                      const name = (id: string) => employees.find((n) => n.id === id)?.name ?? "Karyawan lama";
                      const text = [
                        `RAPAT TIM — ${meeting.topic}`,
                        taskTime(meeting.createdAt),
                        "",
                        "KEPUTUSAN",
                        ...meeting.decisions.map((d) => `- ${d}`),
                        "",
                        "TINDAK LANJUT",
                        ...meeting.followups.map((f) => `- ${name(f.npcId)}: ${f.task}`),
                        "",
                        "DISKUSI",
                        ...meeting.discussion.map((turn) => `${name(turn.npcId)}: ${turn.text}`),
                      ].join("\n");
                      try {
                        await navigator.clipboard.writeText(text);
                        setCopiedId(meeting.id);
                      } catch {
                        setError("Belum bisa menyalin dari sini — buka diskusinya lalu salin manual ya.");
                      }
                    }}
                    className="rounded-full bg-[var(--chip)] px-3.5 py-1.5 text-[12.5px] font-bold text-[var(--text)] active:scale-95"
                  >
                    {copiedId === meeting.id ? "Tersalin ✓" : "Salin notulen"}
                  </button>
                  <button
                    type="button"
                    aria-label={`Hapus rapat: ${meeting.topic.slice(0, 40)}`}
                    onClick={() => remove.mutate(meeting.id)}
                    className="rounded-full bg-[var(--chip)] px-3.5 py-1.5 text-[12.5px] font-bold text-[#c2543a] active:scale-95"
                  >
                    Hapus
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

const NOTE_COLORS: Array<{ id: NoteColor; label: string }> = [
  { id: "kuning", label: "Kuning" },
  { id: "pink", label: "Pink" },
  { id: "hijau", label: "Hijau" },
  { id: "biru", label: "Biru" },
  { id: "oranye", label: "Oranye" },
];

function ColorDots<T extends string>({
  options, value, onChange, labelPrefix,
}: {
  options: Array<{ id: T; label: string; hex: string }>;
  value: T;
  onChange: (v: T) => void;
  labelPrefix: string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-label={`${labelPrefix} ${o.label}`}
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={`h-10 w-10 rounded-full border-2 transition active:scale-90 ${value === o.id ? "border-[#2b2119] ring-2 ring-[#62d7e8] ring-offset-2 ring-offset-[var(--bg)]" : "border-black/20"}`}
          style={{ backgroundColor: o.hex }}
        />
      ))}
    </div>
  );
}

function NotesBoard({ notes, onChanged, showToast }: { notes: Note[]; onChanged: () => void; showToast: (m: string) => void }) {
  const [text, setText] = useState("");
  const [color, setColor] = useState<NoteColor>("kuning");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<{ id: number; text: string; color: NoteColor } | null>(null);

  const add = useMutation({
    mutationFn: () => api.addNote({ text: text.trim(), color }),
    onSuccess: () => {
      setText("");
      setError("");
      onChanged();
      showToast("Catatan ditempel di papan. Kelihatan juga di kantornya!");
    },
    onError: () => setError("Catatan gagal ditempel. Coba lagi ya."),
  });
  const update = useMutation({
    mutationFn: (note: { id: number; text: string; color: NoteColor }) => api.updateNote(note),
    onSuccess: () => {
      setEditing(null);
      onChanged();
    },
    onError: () => setError("Perubahan gagal disimpan. Coba lagi ya."),
  });
  const remove = useMutation({
    mutationFn: (id: number) => api.deleteNote({ id }),
    onSuccess: onChanged,
    onError: () => setError("Catatan gagal dicopot. Coba lagi ya."),
  });

  return (
    <div>
      <p className="text-sm text-[var(--dim)]">Ide, pengingat, atau daftar garapan — tempel di sini, nanti muncul beneran di papan di atrium.</p>
      <form
        className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5"
        onSubmit={(event) => {
          event.preventDefault();
          if (!text.trim()) {
            setError("Tulis dulu catatannya, baru ditempel.");
            return;
          }
          add.mutate();
        }}
      >
        <label htmlFor="note-text" className="text-[13px] font-bold text-[var(--text)]">Catatan baru</label>
        <textarea
          maxLength={LIMITS.note} required
          id="note-text" aria-label="Catatan baru"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Misalnya: ingat cek prioritas minggu ini…"
          rows={2}
          className="mt-1.5 w-full resize-none rounded-2xl bg-[var(--chip)] px-3.5 py-2.5 text-[15px] text-[var(--text)] outline-none placeholder:text-[var(--dim)] focus:ring-2 focus:ring-[var(--accent)]"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <ColorDots
            options={NOTE_COLORS.map((c) => ({ ...c, hex: NOTE_HEX[c.id] as string }))}
            value={color}
            onChange={setColor}
            labelPrefix="Warna catatan"
          />
          <button type="submit" disabled={add.isPending} className="rounded-full bg-[#62d7e8] px-5 py-2.5 text-sm font-bold text-[#2b2119] active:scale-95 disabled:opacity-60">
            {add.isPending ? "Nempel…" : "Tempel catatan"}
          </button>
        </div>
        {error && <p role="alert" className="mt-2 text-sm font-semibold text-[#c2543a]">{error}</p>}
      </form>

      {notes.length === 0 ? (
        <div className="mt-4 rounded-3xl bg-[#46525c] p-6 text-center shadow-inner">
          <p className="text-3xl">📌</p>
          <p className="mt-2 font-bold text-[#d7e6ea]">Papannya masih kosong.</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-[#a9bcc2]">Ide pertama biasanya yang paling berani. Tempel satu di atas.</p>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 rounded-3xl bg-[#46525c] p-3.5 shadow-inner sm:grid-cols-3">
          {notes.map((note, i) => (
            <li
              key={note.id}
              className="relative flex min-h-[132px] flex-col p-3 pt-4 text-[#2b2119] shadow-[0_5px_12px_rgba(60,40,15,0.35)]"
              style={{ backgroundColor: NOTE_HEX[note.color], transform: `rotate(${((i * 37) % 7) - 3}deg)` }}
            >
              <span className={`absolute -top-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full shadow ${i % 2 ? "bg-[#1d8aa8]" : "bg-[#e0654a]"}`} />
              {editing?.id === note.id ? (
                <>
                  <textarea
                    maxLength={LIMITS.note} required
                    aria-label="Isi catatan"
                    value={editing.text}
                    onChange={(event) => setEditing({ ...editing, text: event.target.value })}
                    rows={3}
                    className="w-full resize-none rounded-lg bg-white/60 px-2 py-1.5 text-sm outline-none"
                  />
                  <div className="mt-2 flex gap-1.5">
                    {NOTE_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        aria-label={`Ganti warna jadi ${c.label}`}
                        onClick={() => setEditing({ ...editing, color: c.id })}
                        className={`h-6 w-6 rounded-full border ${editing.color === c.id ? "border-[#2b2119] ring-2 ring-white" : "border-black/20"}`}
                        style={{ backgroundColor: NOTE_HEX[c.id] }}
                      />
                    ))}
                  </div>
                  <div className="mt-auto flex gap-1.5 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!editing.text.trim()) {
                          setError("Catatannya jangan dikosongkan — copot saja kalau sudah tidak perlu.");
                          return;
                        }
                        update.mutate({ ...editing, text: editing.text.trim() });
                      }}
                      className="rounded-full bg-[#2b2119] px-3 py-1.5 text-xs font-bold text-white"
                    >
                      Simpan
                    </button>
                    <button type="button" onClick={() => setEditing(null)} className="rounded-full bg-black/10 px-3 py-1.5 text-xs font-bold">
                      Batal
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="whitespace-pre-wrap break-words text-[14px] font-semibold leading-snug">{note.text}</p>
                  <p className="mt-auto pt-2 text-[11px] font-semibold text-black/45">
                    {new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(note.createdAt))}
                  </p>
                  <div className="mt-1.5 flex gap-1.5">
                    <button type="button" aria-label={`Ubah catatan: ${note.text.slice(0, 40)}`} onClick={() => setEditing({ id: note.id, text: note.text, color: note.color })} className="rounded-full bg-black/10 px-3 py-1.5 text-xs font-bold active:scale-95">
                      Ubah
                    </button>
                    <button type="button" aria-label={`Copot catatan: ${note.text.slice(0, 40)}`} onClick={() => remove.mutate(note.id)} className="rounded-full bg-black/10 px-3 py-1.5 text-xs font-bold text-[#8a2f1c] active:scale-95">
                      Copot
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ChoiceRow<T extends string>({ options, value, onChange }: { options: Array<{ id: T; label: string }>; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={`rounded-full px-3.5 py-2 text-[13px] font-bold transition active:scale-95 ${value === o.id ? "bg-[#26313a] text-[#a5f0f8]" : "bg-[var(--chip)] text-[var(--text)]"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Field({ label: labelText, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-4">
      <p className="mb-2 text-[13px] font-bold uppercase tracking-wide text-[var(--dim)]">{labelText}</p>
      {children}
    </div>
  );
}

const INPUT_CLASS =
  "w-full rounded-2xl bg-[var(--chip)] px-3.5 py-2.5 text-[15px] text-[var(--text)] outline-none placeholder:text-[var(--dim)] focus:ring-2 focus:ring-[var(--accent)]";

function EmployeeEditor({
  initial,
  onCancel,
  onSaved,
}: {
  initial: Employee | null;
  onCancel: () => void;
  onSaved: (employee: Employee, created: boolean) => void;
}) {
  const [source, setSource] = useState<"library" | "upload">(initial?.character.type ?? "library");
  const [libraryId, setLibraryId] = useState(
    initial?.character.type === "library" ? initial.character.id : (CHARACTER_LIBRARY[0]?.id ?? "robot-muse"),
  );
  const [imageDataUrl, setImageDataUrl] = useState(
    initial?.character.type === "upload" ? initial.character.imageDataUrl : "",
  );
  const [name, setName] = useState(initial?.name ?? "");
  const [role, setRole] = useState(initial?.role ?? "");
  const [jobdesk, setJobdesk] = useState(initial?.jobdesk ?? "");
  const [error, setError] = useState("");
  const [imageBusy, setImageBusy] = useState(false);

  const save = useMutation({
    mutationFn: async (input: EmployeeInput) =>
      initial ? await api.updateEmployee(initial.id, input) : await api.addEmployee(input),
    onSuccess: ({ employee }) => onSaved(employee, !initial),
    onError: (e) => setError(errorMessage(e, "Karyawan gagal disimpan. Coba lagi ya.")),
  });

  const chooseImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setImageBusy(true);
    setError("");
    try {
      setImageDataUrl(await characterImageFromFile(file));
      setSource("upload");
    } catch (e) {
      setError(errorMessage(e, "Gambarnya gagal dibaca. Coba file lain ya."));
    } finally {
      setImageBusy(false);
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!name.trim()) {
          setError("Nama karyawannya belum diisi.");
          return;
        }
        if (jobdesk.trim().length < 3) {
          setError("Jobdesk-nya belum diisi. Tulis pekerjaan dan batas tanggung jawabnya ya.");
          return;
        }
        if (source === "upload" && !imageDataUrl) {
          setError("Gambar karakternya belum dipilih.");
          return;
        }
        setError("");
        save.mutate({
          name: name.trim(),
          role: role.trim(),
          jobdesk: jobdesk.trim(),
          character:
            source === "library"
              ? { type: "library", id: libraryId }
              : { type: "upload", imageDataUrl },
        });
      }}
    >
      <p className="text-sm leading-snug text-[var(--dim)]">
        Pustaka hanya berisi karakter. Nama, jabatan, dan jobdesk tidak dibawakan dari kantor mana pun — semuanya kamu yang menentukan.
      </p>

      <Field label="Sumber karakter">
        <ChoiceRow
          options={[
            { id: "library", label: "Pustaka karakter" },
            { id: "upload", label: "Upload sendiri" },
          ]}
          value={source}
          onChange={setSource}
        />
      </Field>

      {source === "library" ? (
        <div className="mt-3 grid grid-cols-4 gap-1.5 sm:gap-2" role="group" aria-label="Pustaka karakter">
          {CHARACTER_LIBRARY.map((character) => (
            <button
              key={character.id}
              type="button"
              aria-label={`Pilih ${character.label}`}
              aria-pressed={libraryId === character.id}
              onClick={() => setLibraryId(character.id)}
              className={`rounded-2xl border-2 px-1 py-2 text-center transition active:scale-95 ${
                libraryId === character.id
                  ? "border-[#62d7e8] bg-[var(--surface)] shadow"
                  : "border-transparent bg-[var(--chip)]"
              }`}
            >
              <Avatar look={character.look} bg={avatarBg(character.id)} className="mx-auto h-20 w-[64px] rounded-xl sm:w-[68px]" />
              <span className="mt-1 block text-[11.5px] font-bold leading-tight text-[var(--text)]">{character.label}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="flex flex-wrap items-center gap-4">
            {imageDataUrl ? (
              <Avatar
                look={{ ...GENERIC_LOOK, imageUrl: imageDataUrl }}
                bg="#c3e2ec"
                className="h-32 w-28 shrink-0 rounded-3xl"
              />
            ) : (
              <div className="grid h-32 w-28 shrink-0 place-items-center rounded-3xl bg-[var(--chip)] text-3xl" aria-hidden="true">
                🧍
              </div>
            )}
            <div className="min-w-[190px] flex-1">
              <p className="font-bold text-[var(--text)]">Gambar karakter sendiri</p>
              <p className="mt-1 text-[13px] leading-snug text-[var(--dim)]">
                Paling rapi memakai gambar satu karakter tampak penuh, latar transparan, PNG atau WebP. Gambar diperkecil otomatis dan disimpan lokal.
              </p>
              <label className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#26313a] px-4 py-2.5 text-sm font-bold text-[#a5f0f8] active:scale-95">
                <Icon d={ICONS.upload} size={16} />
                {imageBusy ? "Mengolah gambar…" : imageDataUrl ? "Ganti gambar" : "Pilih gambar"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  aria-label="Upload gambar karakter karyawan"
                  disabled={imageBusy}
                  onChange={chooseImage}
                  className="sr-only"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="employee-name" className="text-[13px] font-bold uppercase tracking-wide text-[var(--dim)]">
            Nama karyawan
          </label>
          <input
            id="employee-name"
            aria-label="Nama karyawan"
            maxLength={LIMITS.name}
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Nama yang kamu pilih"
            className={`${INPUT_CLASS} mt-1.5`}
          />
        </div>
        <div>
          <label htmlFor="employee-role" className="text-[13px] font-bold uppercase tracking-wide text-[var(--dim)]">
            Jabatan <span className="normal-case">(boleh kosong)</span>
          </label>
          <input
            id="employee-role"
            aria-label="Jabatan karyawan"
            maxLength={LIMITS.role}
            value={role}
            onChange={(event) => setRole(event.target.value)}
            placeholder="Misalnya: Admin, Akuntan, Marketing"
            className={`${INPUT_CLASS} mt-1.5`}
          />
        </div>
      </div>

      <label htmlFor="employee-jobdesk" className="mt-4 block text-[13px] font-bold uppercase tracking-wide text-[var(--dim)]">
        Jobdesk
      </label>
      <textarea
        id="employee-jobdesk"
        aria-label="Jobdesk karyawan"
        maxLength={LIMITS.jobdesk}
        required
        value={jobdesk}
        onChange={(event) => setJobdesk(event.target.value)}
        placeholder="Contoh: Mengurus administrasi, merapikan catatan rapat, dan membuat daftar tindak lanjut. Selalu tanya kalau datanya belum lengkap."
        rows={5}
        className={`${INPUT_CLASS} mt-1.5 resize-none leading-relaxed`}
      />
      <p className="mt-1.5 text-[12.5px] leading-snug text-[var(--dim)]">
        Jobdesk ini dipakai saat karyawan diajak ngobrol, diberi tugas, dan ikut rapat. Tulis juga gaya jawaban atau batasnya kalau perlu.
      </p>

      {error && <p role="alert" className="mt-3 text-sm font-semibold text-[#c2543a]">{error}</p>}
      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full bg-[var(--chip)] px-5 py-3 text-sm font-bold text-[var(--text)] active:scale-95"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={save.isPending || imageBusy}
          className="flex-1 rounded-full bg-[#62d7e8] px-5 py-3 text-[15px] font-bold text-[#14242c] active:scale-[0.98] disabled:opacity-55"
        >
          {save.isPending ? "Menyimpan…" : initial ? "Simpan perubahan" : "Masukkan ke kantor"}
        </button>
      </div>
    </form>
  );
}

type ProviderFormDraft = {
  model: string;
  baseUrl: string;
  apiKey: string;
  clearApiKey: boolean;
};
type ProviderForm = {
  activeProvider: ProviderId;
  providers: Record<ProviderId, ProviderFormDraft>;
};
const PROVIDER_ORDER: ProviderId[] = ["openai", "anthropic", "gemini", "openrouter"];
const PROVIDER_NOTES: Record<ProviderId, string> = {
  openai: "Chat Completions",
  anthropic: "Messages API",
  gemini: "GenerateContent",
  openrouter: "Banyak model, satu API",
};

function providerFormFromSettings(settings: ProviderSettings): ProviderForm {
  return {
    activeProvider: settings.activeProvider,
    providers: Object.fromEntries(
      PROVIDER_ORDER.map((id) => [
        id,
        {
          model: settings.providers[id].model,
          baseUrl: settings.providers[id].baseUrl,
          apiKey: "",
          clearApiKey: false,
        },
      ]),
    ) as Record<ProviderId, ProviderFormDraft>,
  };
}

function ProviderSettingsPanel({
  onChanged,
  showToast,
}: {
  onChanged: () => void;
  showToast: (message: string) => void;
}) {
  const queryClient = useQueryClient();
  const settings = useQuery({
    queryKey: ["providers"],
    queryFn: () => api.getProviders(),
  });
  const [form, setForm] = useState<ProviderForm | null>(null);
  const [selected, setSelected] = useState<ProviderId>("openai");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (settings.data && !form) {
      setForm(providerFormFromSettings(settings.data));
      setSelected(settings.data.activeProvider);
    }
  }, [settings.data, form]);

  const save = useMutation({
    mutationFn: (value: ProviderForm) => api.saveProviders(value),
    onSuccess: (data) => {
      queryClient.setQueryData(["providers"], data);
      setForm(providerFormFromSettings(data));
      setError("");
      setNotice("Pengaturan provider tersimpan lokal. API key tidak ditampilkan lagi di browser.");
      onChanged();
      showToast("Pengaturan provider tersimpan lokal.");
    },
    onError: (e) => {
      setNotice("");
      setError(errorMessage(e, "Pengaturan provider gagal disimpan."));
    },
  });
  const test = useMutation({
    mutationFn: () => {
      if (!form) throw new Error("Pengaturan provider belum siap.");
      const draft = form.providers[selected];
      if (draft.clearApiKey && !draft.apiKey.trim()) {
        throw new Error("API key ditandai untuk dihapus. Isi kunci baru atau batalkan penghapusan sebelum tes.");
      }
      return api.testProvider({
        provider: selected,
        model: draft.model.trim(),
        baseUrl: draft.baseUrl.trim(),
        apiKey: draft.apiKey.trim() || undefined,
      });
    },
    onSuccess: (data) => {
      setError("");
      setNotice(data.message);
    },
    onError: (e) => {
      setNotice("");
      setError(errorMessage(e, "Tes koneksi gagal."));
    },
  });

  if (settings.isPending || (!form && !settings.error)) {
    return <p className="text-sm font-semibold text-[var(--dim)]">Membuka pengaturan provider…</p>;
  }
  if (settings.error || !settings.data || !form) {
    return (
      <div className="rounded-3xl bg-[var(--chip)] p-5 text-center">
        <p className="font-bold text-[var(--text)]">Pengaturan provider belum bisa dibuka.</p>
        <p className="mt-1 text-sm text-[var(--dim)]">{errorMessage(settings.error, "Server lokal belum menjawab.")}</p>
        <button
          type="button"
          onClick={() => settings.refetch()}
          className="mt-3 rounded-full bg-[#62d7e8] px-4 py-2.5 text-sm font-bold text-[#14242c] active:scale-95"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  const draft = form.providers[selected];
  const saved = settings.data.providers[selected];
  const update = (patch: Partial<ProviderFormDraft>) => {
    setError("");
    setNotice("");
    setForm((current) =>
      current
        ? {
            ...current,
            providers: {
              ...current.providers,
              [selected]: { ...current.providers[selected], ...patch },
            },
          }
        : current,
    );
  };

  return (
    <div>
      <p className="text-sm leading-snug text-[var(--dim)]">
        Pilih provider aktif, isi API key dan nama model dari akunmu. Kunci disimpan server lokal di <span className="font-game text-[12.5px]">data/config.json</span>, masuk .gitignore, dan tidak pernah dikirim balik ke halaman ini.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Pilihan provider">
        {PROVIDER_ORDER.map((id) => {
          const item = settings.data.providers[id];
          const itemDraft = form.providers[id];
          const configured = Boolean(
            (itemDraft.apiKey.trim() || (item.hasApiKey && !itemDraft.clearApiKey)) && itemDraft.model.trim(),
          );
          const active = form.activeProvider === id;
          return (
            <button
              key={id}
              type="button"
              aria-label={`Atur ${item.label}${active ? ", provider aktif" : ""}`}
              aria-pressed={selected === id}
              onClick={() => {
                setSelected(id);
                setError("");
                setNotice("");
              }}
              className={`rounded-3xl border-2 p-3 text-left transition active:scale-[0.98] ${
                selected === id
                  ? "border-[#62d7e8] bg-[#26313a] text-[#e6f2f4] shadow"
                  : "border-transparent bg-[var(--chip)] text-[var(--text)]"
              }`}
            >
              <span className="flex items-center gap-1.5 text-[14px] font-bold leading-tight">
                <span className={`h-2 w-2 shrink-0 rounded-full ${configured ? "bg-[#4caf7d]" : "bg-[#f2c14e]"}`} aria-hidden="true" />
                {item.label}
              </span>
              <span className={`mt-1 block text-[11px] font-semibold leading-tight ${selected === id ? "text-[#a9bcc2]" : "text-[var(--dim)]"}`}>
                {PROVIDER_NOTES[id]}
              </span>
              <span className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[10.5px] font-bold ${active ? "bg-[#62d7e8] text-[#14242c]" : selected === id ? "bg-white/12 text-[#a9bcc2]" : "bg-[var(--surface)] text-[var(--dim)]"}`}>
                {active ? "Aktif" : configured ? "Siap" : "Belum diatur"}
              </span>
            </button>
          );
        })}
      </div>

      <section aria-label={`Pengaturan ${saved.label}`} className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="text-[17px] font-bold text-[var(--text)]">{saved.label}</h3>
            <p className="text-[12.5px] text-[var(--dim)]">{PROVIDER_NOTES[selected]}</p>
          </div>
          {form.activeProvider === selected ? (
            <span className="rounded-full bg-[#4caf7d] px-3 py-1.5 text-[12px] font-bold text-white">Provider aktif</span>
          ) : (
            <button
              type="button"
              onClick={() => setForm({ ...form, activeProvider: selected })}
              className="rounded-full bg-[#26313a] px-3.5 py-2 text-[12.5px] font-bold text-[#a5f0f8] active:scale-95"
            >
              Jadikan aktif
            </button>
          )}
        </div>

        <label htmlFor="provider-api-key" className="mt-4 block text-[13px] font-bold text-[var(--text)]">
          API key
        </label>
        <input
          id="provider-api-key"
          aria-label={`API key ${saved.label}`}
          type="password"
          autoComplete="off"
          maxLength={LIMITS.apiKey}
          value={draft.apiKey}
          onChange={(event) => update({ apiKey: event.target.value, clearApiKey: false })}
          placeholder={saved.hasApiKey ? "Sudah tersimpan — isi hanya kalau mau mengganti" : `Tempel API key ${saved.label}`}
          className={`${INPUT_CLASS} mt-1.5`}
        />
        <p className="mt-1.5 text-[12.5px] leading-snug text-[var(--dim)]">
          {saved.apiKeySource === "env"
            ? "API key saat ini dibaca dari environment atau file .env lokal."
            : saved.hasApiKey
              ? "API key sudah tersimpan lokal dan tidak ditampilkan lagi."
              : "Belum ada API key tersimpan untuk provider ini."}
        </p>
        {saved.hasApiKey && saved.apiKeySource === "file" && (
          <label className="mt-2 flex items-center gap-2 text-[13px] font-semibold text-[var(--text)]">
            <input
              type="checkbox"
              checked={draft.clearApiKey}
              onChange={(event) => update({ clearApiKey: event.target.checked, apiKey: event.target.checked ? "" : draft.apiKey })}
              className="h-4 w-4 accent-[#c2543a]"
            />
            Hapus API key tersimpan saat pengaturan disimpan
          </label>
        )}

        <label htmlFor="provider-model" className="mt-4 block text-[13px] font-bold text-[var(--text)]">
          Model
        </label>
        <input
          id="provider-model"
          aria-label={`Model ${saved.label}`}
          maxLength={LIMITS.model}
          value={draft.model}
          onChange={(event) => update({ model: event.target.value })}
          placeholder="Nama model persis dari provider-mu"
          className={`${INPUT_CLASS} mt-1.5`}
        />
        <p className="mt-1.5 text-[12.5px] text-[var(--dim)]">
          mexoffice tidak mengunci nama model, jadi model baru bisa dipakai tanpa menunggu update kantor.
        </p>

        <label htmlFor="provider-base-url" className="mt-4 block text-[13px] font-bold text-[var(--text)]">
          Base URL
        </label>
        <input
          id="provider-base-url"
          aria-label={`Base URL ${saved.label}`}
          type="url"
          maxLength={LIMITS.baseUrl}
          value={draft.baseUrl}
          onChange={(event) => update({ baseUrl: event.target.value })}
          className={`${INPUT_CLASS} mt-1.5 font-game text-[13px]`}
        />
        <p className="mt-1.5 text-[12.5px] leading-snug text-[var(--dim)]">
          Biarkan bawaan kalau kamu tidak memakai gateway atau server lokal sendiri. HTTP hanya diterima untuk localhost.
        </p>

        {notice && (
          <p role="status" className="mt-3 rounded-2xl bg-[#4caf7d]/14 px-3.5 py-2.5 text-[13px] font-semibold text-[var(--text)]">
            {notice}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-3 rounded-2xl bg-[#c2543a]/12 px-3.5 py-2.5 text-[13px] font-semibold leading-snug text-[var(--text)]">
            {error}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={test.isPending || save.isPending}
            onClick={() => test.mutate()}
            className="rounded-full bg-[var(--chip)] px-5 py-3 text-sm font-bold text-[var(--text)] active:scale-95 disabled:opacity-55"
          >
            {test.isPending ? `Menghubungi ${saved.label}…` : "Tes koneksi"}
          </button>
          <button
            type="button"
            disabled={save.isPending || test.isPending}
            onClick={() => save.mutate(form)}
            className="flex-1 rounded-full bg-[#62d7e8] px-5 py-3 text-[15px] font-bold text-[#14242c] active:scale-[0.98] disabled:opacity-55"
          >
            {save.isPending ? "Menyimpan…" : "Simpan pengaturan"}
          </button>
        </div>
        <p className="mt-2 text-[12px] leading-snug text-[var(--dim)]">
          Tes koneksi mengirim satu prompt sangat pendek ke provider dan bisa memakai sedikit kuota akunmu. Jangan buka server lokal ini ke internet tanpa autentikasi tambahan.
        </p>
      </section>
    </div>
  );
}

const SKIN_OPTIONS = [
  { id: "#f0bd93", label: "Terang", hex: "#f0bd93" },
  { id: "#e0a878", label: "Sawo terang", hex: "#e0a878" },
  { id: "#d99c6a", label: "Sawo", hex: "#d99c6a" },
  { id: "#b97a4e", label: "Coklat", hex: "#b97a4e" },
  { id: "#8a5a36", label: "Coklat gelap", hex: "#8a5a36" },
];
const HAIR_COLOR_OPTIONS = [
  { id: "#140e0a", label: "Hitam", hex: "#140e0a" },
  { id: "#2c1e14", label: "Coklat gelap", hex: "#2c1e14" },
  { id: "#4a2c1a", label: "Coklat", hex: "#4a2c1a" },
  { id: "#7a4a2a", label: "Coklat terang", hex: "#7a4a2a" },
  { id: "#b8b0a4", label: "Abu-abu", hex: "#b8b0a4" },
  { id: "#c97b84", label: "Pink", hex: "#c97b84" },
  { id: "#1f8a80", label: "Tosca", hex: "#1f8a80" },
];
const SHIRT_OPTIONS = [
  { id: "#1f8a80", label: "Tosca", hex: "#1f8a80" },
  { id: "#e0654a", label: "Oranye", hex: "#e0654a" },
  { id: "#3e6b8f", label: "Biru", hex: "#3e6b8f" },
  { id: "#f2c14e", label: "Kuning", hex: "#f2c14e" },
  { id: "#7a4a63", label: "Ungu", hex: "#7a4a63" },
  { id: "#4f7d5a", label: "Hijau", hex: "#4f7d5a" },
  { id: "#e8dcc8", label: "Krem", hex: "#e8dcc8" },
  { id: "#23272e", label: "Hitam", hex: "#23272e" },
];
const PANTS_OPTIONS = [
  { id: "#2e3a4a", label: "Navy", hex: "#2e3a4a" },
  { id: "#26303c", label: "Abu gelap", hex: "#26303c" },
  { id: "#5a4632", label: "Coklat", hex: "#5a4632" },
  { id: "#3e6b8f", label: "Biru", hex: "#3e6b8f" },
  { id: "#e8dcc8", label: "Krem", hex: "#e8dcc8" },
  { id: "#23272e", label: "Hitam", hex: "#23272e" },
];
const HAIR_STYLE_OPTIONS: Array<{ id: HairStyle; label: string }> = [
  { id: "short", label: "Pendek" },
  { id: "spiky", label: "Spike" },
  { id: "long", label: "Panjang" },
  { id: "bun", label: "Cepol" },
  { id: "curly", label: "Keriting" },
  { id: "bob", label: "Bob" },
  { id: "hijab", label: "Hijab" },
];
const ACCESSORY_OPTIONS: Array<{ id: Accessory; label: string }> = [
  { id: "none", label: "Tanpa aksesori" },
  { id: "glasses", label: "Kacamata" },
  { id: "cap", label: "Topi" },
  { id: "headphones", label: "Headphone" },
];

function CharacterEditor({ initial, onSaved }: { initial: OfficeProfile; onSaved: (p: OfficeProfile) => void }) {
  const [draft, setDraft] = useState<OfficeProfile>({ ...initial, sprite: undefined });
  const [error, setError] = useState("");
  const [imageBusy, setImageBusy] = useState(false);
  const set = (patch: Partial<OfficeProfile>) => setDraft((d) => ({ ...d, ...patch }));

  const save = useMutation({
    mutationFn: () =>
      api.saveProfile({
        ...draft,
        sprite: undefined,
        displayName: draft.displayName.trim(),
        officeName: draft.officeName.trim(),
        status: draft.status.trim(),
      }),
    onSuccess: ({ profile }) => onSaved(profile),
    onError: (e) => setError(errorMessage(e, "Pengaturan gagal disimpan. Coba lagi ya.")),
  });

  const chooseImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setImageBusy(true);
    setError("");
    try {
      set({ imageUrl: await characterImageFromFile(file) });
    } catch (e) {
      setError(errorMessage(e, "Gambarnya gagal dibaca. Coba file lain ya."));
    } finally {
      setImageBusy(false);
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!draft.displayName.trim() || !draft.officeName.trim()) {
          setError("Nama karakter dan nama kantor perlu diisi dulu.");
          return;
        }
        setError("");
        save.mutate();
      }}
    >
      <div className="flex gap-4">
        <div className="shrink-0 text-center">
          <Avatar look={draft} bg="#c3e2ec" className="h-44 w-[150px] rounded-3xl shadow" />
          <p className="mt-1.5 max-w-[150px] truncate text-sm font-bold text-[var(--text)]">{draft.displayName || "Tanpa nama"}</p>
        </div>
        <div className="min-w-0 flex-1">
          <label htmlFor="display-name" className="text-[13px] font-bold uppercase tracking-wide text-[var(--dim)]">Nama karakter</label>
          <input id="display-name" aria-label="Nama karakter" maxLength={LIMITS.name} required value={draft.displayName} onChange={(e) => set({ displayName: e.target.value })} className={`${INPUT_CLASS} mt-1.5`} />
          <label htmlFor="office-name" className="mt-3.5 block text-[13px] font-bold uppercase tracking-wide text-[var(--dim)]">Nama kantor</label>
          <input id="office-name" aria-label="Nama kantor" maxLength={LIMITS.officeName} required value={draft.officeName} onChange={(e) => set({ officeName: e.target.value })} className={`${INPUT_CLASS} mt-1.5`} />
          <label htmlFor="status" className="mt-3.5 block text-[13px] font-bold uppercase tracking-wide text-[var(--dim)]">Status</label>
          <input id="status" aria-label="Status" maxLength={LIMITS.status} value={draft.status} onChange={(e) => set({ status: e.target.value })} placeholder="Misalnya: fokus kerja, jangan diganggu" className={`${INPUT_CLASS} mt-1.5`} />
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h3 className="text-[15px] font-bold text-[var(--text)]">Gambar karakter sendiri</h3>
        <p className="mt-1 text-[13px] leading-snug text-[var(--dim)]">
          Boleh kosong. Kalau diupload, gambar satu karakter tampak penuh dengan latar transparan akan menggantikan karakter generik di bawah.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#26313a] px-4 py-2.5 text-sm font-bold text-[#a5f0f8] active:scale-95">
            <Icon d={ICONS.upload} size={16} />
            {imageBusy ? "Mengolah gambar…" : draft.imageUrl ? "Ganti gambar" : "Upload gambar"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              aria-label="Upload gambar karakterku"
              disabled={imageBusy}
              onChange={chooseImage}
              className="sr-only"
            />
          </label>
          {draft.imageUrl && (
            <button
              type="button"
              onClick={() => set({ imageUrl: undefined })}
              className="rounded-full bg-[var(--chip)] px-4 py-2.5 text-sm font-bold text-[#c2543a] active:scale-95"
            >
              Hapus gambar
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h3 className="text-[15px] font-bold text-[var(--text)]">Karakter generik</h3>
        {draft.imageUrl && (
          <p className="mt-1 text-[12.5px] text-[var(--dim)]">Gambar upload sedang dipakai; pilihan ini kembali terlihat kalau gambarnya dihapus.</p>
        )}
        <Field label="Warna kulit">
          <ColorDots options={SKIN_OPTIONS} value={draft.skin} onChange={(skin) => set({ skin })} labelPrefix="Kulit" />
        </Field>
        <Field label="Rambut atau hijab">
          <ChoiceRow options={HAIR_STYLE_OPTIONS} value={draft.hairStyle} onChange={(hairStyle) => set({ hairStyle })} />
        </Field>
        <Field label="Warna rambut atau hijab">
          <ColorDots options={HAIR_COLOR_OPTIONS} value={draft.hairColor} onChange={(hairColor) => set({ hairColor })} labelPrefix="Rambut" />
        </Field>
        <Field label="Warna baju">
          <ColorDots options={SHIRT_OPTIONS} value={draft.shirt} onChange={(shirt) => set({ shirt })} labelPrefix="Baju" />
        </Field>
        <Field label="Warna celana">
          <ColorDots options={PANTS_OPTIONS} value={draft.pants} onChange={(pants) => set({ pants })} labelPrefix="Celana" />
        </Field>
        <Field label="Aksesori">
          <ChoiceRow options={ACCESSORY_OPTIONS} value={draft.accessory} onChange={(accessory) => set({ accessory })} />
        </Field>
      </div>

      <div className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h3 className="text-[15px] font-bold text-[var(--text)]">Sayap belakang</h3>
        <p className="mt-1 text-[13px] leading-snug text-[var(--dim)]">
          Satu ruangan ibadah universal di sebelah gym dan kolam. Pilihannya mengubah label, isi ruangan, panel, dan interior 360°-nya. Karyawan tidak dipaksa beribadah; yang mau saja yang mampir.
        </p>
        <Field label="Tempat ibadah">
          <ChoiceRow options={WORSHIP_CHOICES} value={draft.worship} onChange={(worship) => set({ worship })} />
          <p className="mt-2 text-[13px] leading-snug text-[var(--dim)]">{WORSHIP[draft.worship].desc}</p>
        </Field>
        {draft.worship === "masjid" && (
          <Field label="Kota jadwal sholat">
            <select
              aria-label="Kota jadwal sholat"
              value={draft.prayerCity}
              onChange={(e) => set({ prayerCity: e.target.value as PrayerCityId })}
              className={INPUT_CLASS}
            >
              {PRAYER_CITIES.map((city) => (
                <option key={city.id} value={city.id}>{city.name} · {city.zone}</option>
              ))}
            </select>
            <p className="mt-2 text-[12.5px] leading-snug text-[var(--dim)]">
              Jadwalnya dihitung dari koordinat pusat kota dan mengikuti jam asli. Bisa berbeda beberapa menit dari jadwal resmi setempat.
            </p>
          </Field>
        )}
      </div>

      {error && <p role="alert" className="mt-3 text-sm font-semibold text-[#c2543a]">{error}</p>}
      <button type="submit" disabled={save.isPending || imageBusy} className="mt-5 w-full rounded-full bg-[#62d7e8] py-3.5 text-[15px] font-bold text-[#2b2119] active:scale-[0.98] disabled:opacity-60">
        {save.isPending ? "Menyimpan…" : "Simpan & masuk kantor"}
      </button>
    </form>
  );
}
