export type PanelId =
  | "tim"
  | "tugas"
  | "rapat"
  | "papan"
  | "harness"
  | "kemampuan"
  | "delegasi"
  | "pengaturan"
  | "karyawan";

export type EscapeUiAction =
  | "menu"
  | "emote"
  | "panel"
  | "obrolan"
  | "debug"
  | "tampilkan-ui"
  | null;

export const PANEL_IDS: PanelId[];
export function panelAfterNav(current: PanelId | null, id: PanelId | "kantor"): PanelId | null;
export function escapeUiAction(options?: {
  menuOpen?: boolean;
  emotesOpen?: boolean;
  panel?: PanelId | null;
  dialogueOpen?: boolean;
  debugOpen?: boolean;
  uiHidden?: boolean;
  roomFocused?: boolean;
}): EscapeUiAction;
export function cleanViewState(): {
  uiHidden: true;
  panel: null;
  menuOpen: false;
  emotesOpen: false;
  dialogueOpen: false;
  debugOpen: false;
  interiorOpen: false;
};
export function isCleanViewKey(event: KeyboardEvent): boolean;
