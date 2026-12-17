// Panel and clean-view state for the office shell. This stays plain
// JavaScript on purpose: scripts/verify.mjs imports the exact same
// functions the browser bundle uses, so every close path is tested,
// not merely described.
//
// Why this exists (v0.3.3): in v0.3.2 clicking the navigation entry of
// the panel that was already open set that same panel again instead of
// closing it, the employee editor's close button went back to Tim
// instead of closing, a phone panel covered the whole screen so there
// was no outside left to tap, and the sidebar, top bar, and chat had
// no way to be hidden at all. The transitions below are the fix, in
// one place: a navigation entry toggles its panel, Kantor always
// closes, Esc peels off exactly one layer, and clean view hides the
// whole interface while permission cards stay above everything.

/** Every drawer panel the shell can open, one at a time. */
export const PANEL_IDS = [
  "tim",
  "tugas",
  "rapat",
  "papan",
  "harness",
  "kemampuan",
  "delegasi",
  "pengaturan",
  "karyawan",
];

/**
 * What a main-navigation entry does to the open panel. Kantor closes
 * whatever is open; the entry of the panel that is already open
 * closes it too, so Pengaturan can always be dismissed from the same
 * button that opened it; any other entry opens its own panel. The
 * employee editor ("karyawan") is not a navigation entry, so Tim
 * still leads back to the team from there.
 */
export function panelAfterNav(current, id) {
  if (id === "kantor") return null;
  return current === id ? null : id;
}

/**
 * The one layer Esc closes, most recent first: the phone Menu sheet,
 * the emote popover, the open panel, a conversation, the debug card,
 * and finally clean view itself. A permission card is never in this
 * list — Esc cannot dismiss a dangerous-action approval. While a
 * room is zoomed the office canvas owns Esc for the zoom, so clean
 * view stays on until the zoom is cleared.
 */
export function escapeUiAction({
  menuOpen = false,
  emotesOpen = false,
  panel = null,
  dialogueOpen = false,
  debugOpen = false,
  uiHidden = false,
  roomFocused = false,
} = {}) {
  if (menuOpen) return "menu";
  if (emotesOpen) return "emote";
  if (panel) return "panel";
  if (dialogueOpen) return "obrolan";
  if (debugOpen) return "debug";
  if (uiHidden && !roomFocused) return "tampilkan-ui";
  return null;
}

/**
 * Entering clean view ("lihat kantor bersih"): every panel, sheet,
 * popover, conversation, and the 360° interior close, and the shell
 * hides its navigation, top bar, bottom bar, chat, and stage
 * controls. Only the small show-interface button and permission
 * cards remain; the cards are rendered outside this state on purpose.
 */
export function cleanViewState() {
  return {
    uiHidden: true,
    panel: null,
    menuOpen: false,
    emotesOpen: false,
    dialogueOpen: false,
    debugOpen: false,
    interiorOpen: false,
  };
}

/** The keyboard shortcut that toggles clean view, outside text fields. */
export function isCleanViewKey(event) {
  if (!event || event.metaKey || event.ctrlKey || event.altKey) return false;
  const target = event.target;
  if (
    target &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.tagName === "SELECT" ||
      target.isContentEditable)
  ) {
    return false;
  }
  return String(event.key ?? "").toLowerCase() === "h";
}
