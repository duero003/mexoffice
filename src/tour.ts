// Recorded office tours: the shot list, the centre crop, and
// the browser's own video recorder. The office and the 360 interiors
// keep living while this runs; nothing here stages a separate copy of
// them, and no DOM panel can enter the footage because only the two
// canvases are ever copied into the recorded one.
import type { InteriorRoomId, TourCamera } from "./office";

export type TourMode = "kantor" | "ruangan";
export type TourFormat = "vertikal" | "lebar";

export interface TourSettings {
  mode: TourMode;
  roomId: InteriorRoomId;
  duration: number;
  format: TourFormat;
}

export const TOUR_FORMATS: Record<
  TourFormat,
  { width: number; height: number; aspect: number; label: string; desc: string }
> = {
  vertikal: {
    width: 720,
    height: 1280,
    aspect: 9 / 16,
    label: "Vertikal 9:16",
    desc: "Video vertikal",
  },
  lebar: {
    width: 1280,
    height: 720,
    aspect: 16 / 9,
    label: "Lebar 16:9",
    desc: "Desktop & presentasi",
  },
};

export interface TourOfficeSpec {
  /** Null frames the whole diorama. */
  rooms: readonly string[] | null;
  fill: number;
  zoom: number;
  panX: number;
  panY: number;
}

export type TourSegment =
  | {
      kind: "office";
      start: number;
      end: number;
      label: string;
      from: TourOfficeSpec;
      to: TourOfficeSpec;
    }
  | {
      kind: "interior";
      start: number;
      end: number;
      label: string;
      roomId: InteriorRoomId;
      sweepDegrees: number;
    };

const shot = (
  rooms: readonly string[] | null,
  fill = 0,
  zoom = 1,
  panX = 0,
  panY = 0,
): TourOfficeSpec => ({ rooms, fill, zoom, panX, panY });

interface TourKeyframe {
  at: number;
  label: string;
  spec: TourOfficeSpec;
}

function officeSegments(keys: TourKeyframe[]): TourSegment[] {
  const segments: TourSegment[] = [];
  for (let i = 0; i < keys.length - 1; i++) {
    const from = keys[i];
    const to = keys[i + 1];
    if (!from || !to || to.at <= from.at) continue;
    segments.push({
      kind: "office",
      start: from.at,
      end: to.at,
      label: to.label,
      from: from.spec,
      to: to.spec,
    });
  }
  return segments;
}

// The interiors are full 360 scenes, but a filmed orbit all the way
// round spends half its life behind presentation screens, tanks and
// racks. A wide arc around each room's designed view shows the room
// properly and stays publishable; longer footage simply pans wider.
const sweepFor = (seconds: number) => Math.min(145, 95 + seconds * 1.3);

/**
 * A room episode gets an establishing shot, a slow isometric push and
 * pan, the real 360 interior, then a closing pull-back. The full office
 * flies through every area, steps into one interior, and ends on the
 * whole building again. Durations only stretch the same shots, so a
 * longer recording is calmer footage rather than more frantic cuts.
 */
export function buildTourTimeline(
  settings: TourSettings,
  roomName: (id: string) => string,
  fullInteriorRoomId: InteriorRoomId = "atrium",
): TourSegment[] {
  const duration = Math.max(5, settings.duration);
  const full = shot(null);

  if (settings.mode === "ruangan") {
    const room = settings.roomId;
    const name = roomName(room);
    const interiorStart = duration * 0.42;
    const interiorEnd = duration * 0.88;
    return [
      ...officeSegments([
        { at: 0, label: "Kantor penuh", spec: full },
        { at: duration * 0.07, label: "Kantor penuh", spec: shot(null, 0, 1.07) },
        { at: duration * 0.19, label: `Menuju ${name}`, spec: shot([room], 0.18, 0.92) },
        { at: duration * 0.3, label: name, spec: shot([room], 0.56, 1, -0.09) },
        { at: interiorStart, label: name, spec: shot([room], 0.66, 1.07, 0.09) },
      ]),
      {
        kind: "interior",
        start: interiorStart,
        end: interiorEnd,
        label: `${name} 360°`,
        roomId: room,
        sweepDegrees: sweepFor(interiorEnd - interiorStart),
      },
      ...officeSegments([
        { at: interiorEnd, label: name, spec: shot([room], 0.62, 1.04, 0.07) },
        { at: duration, label: name, spec: shot([room], 0.34, 0.96) },
      ]),
    ];
  }

  const introEnd = duration * 0.66;
  const interiorEnd = duration * 0.86;
  const at = (fraction: number) => introEnd * fraction;
  const interiorName = roomName(fullInteriorRoomId);
  return [
    ...officeSegments([
      { at: 0, label: "Kantor penuh", spec: full },
      { at: at(0.07), label: "Kantor penuh", spec: shot(null, 0, 1.06) },
      {
        at: at(0.19),
        label: "Atrium & meja depan",
        spec: shot(["atrium", "meja-depan"], 0.5, 1.02),
      },
      {
        at: at(0.32),
        label: "Lab & robotik",
        spec: shot(["lab", "robotik"], 0.46, 1.02, -0.04),
      },
      {
        at: at(0.45),
        label: "Ruang belakang",
        spec: shot(["kerja", "meeting", "kreatif"], 0.44, 1.02),
      },
      {
        at: at(0.58),
        label: "Server, studio & kontrol",
        spec: shot(["kontrol-belakang", "server", "studio", "kontrol-besar"], 0.48, 1.02, 0.04),
      },
      {
        at: at(0.71),
        label: "Meeting & lounge",
        spec: shot(["lounge", "meja-depan"], 0.46, 1.02, 0.06),
      },
      { at: at(0.83), label: "Ruang rapat", spec: shot(["rapat"], 0.58, 1.04) },
      {
        at: at(0.94),
        label: "Sayap belakang",
        spec: shot(["ibadah", "gym", "kolam-renang", "rooftop"], 0.42, 1.02),
      },
      {
        at: introEnd,
        label: "Sayap belakang",
        spec: shot(["ibadah", "gym", "kolam-renang", "rooftop"], 0.52, 1.07, 0.05),
      },
    ]),
    {
      kind: "interior",
      start: introEnd,
      end: interiorEnd,
      label: `${interiorName} 360°`,
      roomId: fullInteriorRoomId,
      sweepDegrees: sweepFor(interiorEnd - introEnd),
    },
    ...officeSegments([
      {
        at: interiorEnd,
        label: interiorName,
        spec: shot([fullInteriorRoomId], 0.5, 1.02),
      },
      { at: duration, label: "Kantor penuh", spec: full },
    ]),
  ];
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export function smootherstep(progress: number): number {
  const p = clamp01(progress);
  return p * p * p * (p * (p * 6 - 15) + 10);
}

/** Position eases normally; scale eases geometrically, like a real zoom. */
export function interpolateTourCamera(
  from: TourCamera,
  to: TourCamera,
  progress: number,
): TourCamera {
  const p = smootherstep(progress);
  const mix = (a: number, b: number) => a + (b - a) * p;
  return {
    x: mix(from.x, to.x),
    y: mix(from.y, to.y),
    scale: Math.exp(mix(Math.log(Math.max(0.001, from.scale)), Math.log(Math.max(0.001, to.scale)))),
  };
}

export function centreCrop(width: number, height: number, aspect: number) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const cropWidth = Math.min(safeWidth, safeHeight * aspect);
  const cropHeight = cropWidth / aspect;
  return {
    x: (safeWidth - cropWidth) / 2,
    y: (safeHeight - cropHeight) / 2,
    width: cropWidth,
    height: cropHeight,
  };
}

/** Short dips to black cover the real scene changes, and only those. */
export function tourFade(timeline: TourSegment[], elapsed: number, duration: number): number {
  let fade = 0;
  if (elapsed < 0.25) fade = Math.max(fade, 1 - elapsed / 0.25);
  if (elapsed > duration - 0.35) {
    fade = Math.max(fade, (elapsed - (duration - 0.35)) / 0.35);
  }
  for (const segment of timeline) {
    if (segment.kind !== "interior") continue;
    for (const cut of [segment.start, segment.end]) {
      const distance = Math.abs(elapsed - cut);
      if (distance < 0.32) fade = Math.max(fade, 1 - distance / 0.32);
    }
  }
  return clamp01(fade);
}

export function drawTourCrop(
  ctx: CanvasRenderingContext2D,
  source: HTMLCanvasElement,
  width: number,
  height: number,
  fade = 0,
) {
  const crop = centreCrop(source.width, source.height, width / height);
  ctx.save();
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#11181f";
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, crop.x, crop.y, crop.width, crop.height, 0, 0, width, height);
  if (fade > 0) {
    ctx.fillStyle = `rgba(5,9,13,${clamp01(fade)})`;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();
}

export function drawTourBlack(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.save();
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#05090d";
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

/**
 * The package keeps tours under 25 MB, and a
 * fixed 7 Mbps blew past that well before a 60-second tour ended. So
 * every duration spends the same file budget instead: short tours keep
 * the old full bitrate, longer ones spread the budget over their
 * seconds (90 seconds lands at 1.6 Mbps, still 720p — the camera only
 * ever pans slowly). The 18 MB target leaves room for an encoder that
 * overshoots its average and for the container, so the finished file
 * stays under 20 MB in practice and far under the 25 MB limit.
 */
export const TOUR_SEND_LIMIT_BYTES = 25_000_000;
const TOUR_TARGET_BYTES = 18_000_000;
const TOUR_MAX_VIDEO_BITS_PER_SECOND = 7_000_000;

export function tourVideoBitsPerSecond(duration: number): number {
  const seconds = Math.max(1, duration);
  return Math.min(TOUR_MAX_VIDEO_BITS_PER_SECOND, Math.floor((TOUR_TARGET_BYTES * 8) / seconds));
}

/** What a full-length recording at that bitrate should weigh. */
export function tourEstimatedBytes(duration: number): number {
  return Math.round((tourVideoBitsPerSecond(duration) * Math.max(1, duration)) / 8);
}

export interface TourRecordingSupport {
  supported: boolean;
  mimeType: string | null;
  label: string;
}

/**
 * WebM first where the browser encodes it — Chrome's canvas recorder is
 * happiest there, and the file is footage for editing rather than a
 * direct upload — then MP4, which is Safari's recorder. The check is
 * the recorder's own, never a guess from the browser's name.
 */
export function tourRecordingSupport(): TourRecordingSupport {
  if (
    typeof window === "undefined" ||
    typeof MediaRecorder === "undefined" ||
    typeof HTMLCanvasElement === "undefined" ||
    !("captureStream" in HTMLCanvasElement.prototype)
  ) {
    return { supported: false, mimeType: null, label: "belum didukung" };
  }
  const candidates = [
    "video/webm;codecs=vp8",
    "video/webm;codecs=vp9",
    "video/webm",
    "video/mp4;codecs=avc1.42E01E",
    "video/mp4",
  ];
  const mimeType =
    candidates.find((candidate) => {
      try {
        return MediaRecorder.isTypeSupported(candidate);
      } catch {
        return false;
      }
    }) ?? null;
  return {
    supported: true,
    mimeType,
    label: mimeType?.includes("mp4") ? "MP4" : mimeType?.includes("webm") ? "WebM" : "video perangkat",
  };
}

export const tourExtension = (mimeType: string) => (mimeType.includes("mp4") ? "mp4" : "webm");

export function formatTourClock(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}`;
}

export function formatTourBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
}

export function tourSlug(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "kantor"
  );
}
