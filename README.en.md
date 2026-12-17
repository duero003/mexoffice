# mexoffice v0.3.15: a harness office

mexoffice is a **harness office**: like Hermes Agent, OpenClaw, or OpenBot, except the harness is a living isometric office. Every employee is a real agent with their own brain, tools, memory, and workspace folder. The office coordinates who does what, the meetings, the permission cards, and the results.

On first launch the office is **empty**: no employees, tasks, minutes, notes, or memory. You choose the main harness, pick the characters, name them, and write their job descriptions for your own work. The office interface is in Indonesian.

Versi Bahasa Indonesia: [README.md](README.md)

## v0.3.15: left and right bubbles, a compact chat list

The office owner's next two red circles: an employee bubble sitting wide in the middle of the screen, and conversation rows in the sidebar grown too large.

- **Bubbles sit at the thread edges.** The message column is no longer locked to a narrow measure in the middle of a wide screen. Employee messages start at the left, yours end at the right, and a bubble is at most 75% of the thread on a phone, 70% on a medium screen, and 65% on a wide one. A group sender's name sits small at the top of the left bubble, with the clock and ticks in the bubble's corner. Date separators and task lines stay small in the middle.
- **Conversation rows take two lines.** A small avatar, the name on one line, a small time stamp on the right (the clock for today, `Kemarin`, or a short date), a one-line message preview ending in an ellipsis, an unread badge when there is one, and a small pin. A group carries its member count on the avatar's corner. The active row is a quiet warm tint, not a giant black card.
- **Harness facts stay in the profile.** Brain, connection badge, and online status no longer fill the list row. Click the thread header to see them in the employee profile; conversation search still finds an employee by brain and job description.

This covers direct chats and groups, on desktop and phone. The slim thread header, the office bar gone in Chat, the one-line composer, ticks, quotes, and drafts from v0.3.14 are unchanged.

## v0.3.14: clean chat, like a chat app

The chat thread is rebuilt from the office owner's red-circled screenshots: what you see now is who you are talking to, the conversation, and the place to type.

- **The office top bar is gone in Chat.** Office name, harness status, visuals, room, and clock do not show while you are in Chat, on desktop or phone. The bar stays in Kantor and the other menus, and the **Kantor** button in the conversation list is the clear way back.
- **A slim one-line thread header.** A small avatar, the name, and one short status such as `online`, `lagi menjawab…`, `antre menjawab`, `sibuk`, or `tidak tersambung`. Brain, harness connection, and capability badges move to the employee profile; members and responder rules stay in group settings. Clicking the header opens them.
- **Messages own the screen.** Chat-app bubbles, date separators, a small replying indicator, and task notices as one small line inside the conversation instead of a large card.
- **A one-line composer.** The **Tulis pesan** column, an attachment button, a microphone, and send. A task is one small toggle beside the column; the assignee picker only appears while task mode is on. Voice reply and file limits live in the attachment menu, `@mention` suggestions only appear while you type `@`, and the long explanations are gone.
- **Honest ticks.** One tick means the message is stored on the local server. Two ticks only light up when the employee's chat job or task for that message actually starts, not while it is still queued. A message that became a task carries a small **Jadi tugas** mark in its bubble.
- **Reply with a quote.** Long-press a message on a phone or use the reply button; the quote shows in the composer and the bubble, and its context reaches the employee or the task brief. A quote from another conversation is refused by the server.
- **Drafts survive.** Text, task mode, quote, and voice reply are kept per conversation in this browser when you leave the menu, and the conversation list marks them `Draf:`. Picked files stay in memory while the app is open. Enter sends, Shift+Enter makes a new line.

Direct chat, groups, room groups, `@mention`, relevant responders, files/images/voice, model capabilities, tasks from chat, notifications, and history keep the same paths.

## v0.3.13: six menus, an MCP catalog ready to connect

The overlong sidebar is merged, and useful MCP servers no longer need their command or endpoint found and typed one by one.

- **Six menus.** Main navigation is now **Kantor, Chat, Tim, Kerja, Alat**, then the profile with **Pengaturan** at the bottom. Recent activity stays compact in the sidebar. The full shape, icon rail, hidden sidebar, and chat mode all use the same six.
- **Kerja and Alat have tabs.** **Kerja** holds Tugas, Rapat, Papan, and Delegasi. Tugas, Rapat, and Papan still float over the living office; Delegasi is a full page. **Alat** holds Harness, Skill, MCP Katalog, and MCP Saya. Phone navigation is Kantor, Chat, Tim, Kerja, and Lainnya; Lainnya opens Alat and Pengaturan.
- **22 official MCP presets.** MCP Katalog can be searched and filtered by category. Each preset names its purpose, category, publisher, ready-made command or endpoint, required fields, and **Belum tersambung, Terhubung, Gagal**, or **Perlu OAuth** status. You only enter its token, key, or folder, tick the employees who may use it, and choose **Sambungkan dan tes**. The test really reads that server's tools. Tokens stay in the local `data/config.json` and are not sent back to the browser. Dangerous tools still always stop at a permission card.
- **OAuth is not faked.** Official Slack only accepts OAuth that mexoffice cannot complete yet, so its preset cannot connect. Notion and Sentry use their official local packages with a token, Figma uses the local Figma desktop server, and Google Workspace uses a short-lived OAuth access token. Manual MCP remains in MCP Saya.

The full catalog and connection steps are in **4. Skills and MCP servers**.

## v0.3.12: complete sidebar text, real harness status

Two corrections after using the v0.3.11 Figma design: sidebar letters are no longer clipped, and the office now shows which harnesses have actually connected.

- **Important text stays complete.** The office name and version get a full-width sidebar line. Menu labels, status, the owner name, and profile details wrap with enough line height for letters such as `g` and `y`; the profile is no longer squeezed between two icon buttons. Employee and group names in the chat sidebar also wrap in full. Only activity previews, long status text, the latest message, file names, and duplicated names in the fixed top bar may stay on one line with an ellipsis, with the full text in the element title. The icon rail does not force labels into icon width, and the phone menu uses the same wrapping rules.
- **Four states the server can prove.** **Terhubung** (connected) means the last connection test or real call succeeded for the exact current configuration. **Belum dites** (not tested) means the fields are complete, but there has been no test or call for that exact configuration. **Belum diatur** (not set up) names the required field still missing. **Gagal** (failed) keeps the reason from the last failed test or call. Default CLI, Hermes, and OpenClaw values no longer count as proof of a connection.
- **Status follows the exact configuration.** The last result is stored locally and survives a restart, bound to a one-way fingerprint of the model, endpoint, format, command, agent, OpenBot folder, and key in use. Changing any of them makes that route **Belum dites** again. Testing a draft and then saving the same configuration keeps its result; testing another draft does not erase the saved configuration's status. Keys and fingerprints are not sent to the browser.
- **Visible where work happens.** The Harness menu marks the main harness, gives all 12 routes a text label and soft colour, counts the connected routes, and shows the detail and time of the last test or call. The same summary appears in the full sidebar, icon rail, top bar, and the phone Lainnya menu, and opens Harness when clicked. Team cards, the task assignee, the chat list and header, employee profiles, office dialogue, and the employee brain selector name the harness in use, whether it follows the main harness, and its status.
- **Chat can still prove it.** An employee whose harness is **Belum dites** is not shown online, but a message may still be attempted; the real call changes the status to connected or failed. A CLI test still only runs `--version`, so its detail says the CLI was found and its terminal login still needs checking.

Older versions did not store proof of the last test. A harness that worked before may therefore start as **Belum dites** after upgrading until it is tested or used once. That is deliberate: mexoffice does not invent a connected status from completed fields.

## v0.3.11: the Figma design, with softer colours

The structure of the office owner's 11 Figma frames now drives the package interface, without carrying over their dense black and hard white. Work surfaces use warm paper, soft charcoal, and warm gray. Muted blue, teal, and wood only mark real status or a small accent, so the interface belongs beside the coloured isometric office without competing with it. Main text and small accents are checked against WCAG AA. The dominant capsule is retired: the sidebar and top bar are flat and attached to the screen edges, cards share consistent medium corners, and pills remain for active navigation, compact status, and primary actions.

- **A flat sidebar.** Its head carries mexoffice and the office name. The menu is Kantor, Chat, Tim, Tugas, Rapat, Papan, Harness, Skill & MCP, and Delegasi. Below it are recent activity from real tasks, meetings, and messages, then office status and the owner profile that opens Pengaturan. The sidebar still folds, hides, and returns; the top bar is always visible.
- **Chat from the Figma frames.** The sidebar becomes a conversation list with search, **Semua / Langsung / Grup** filters, pins, and one-line previews. The thread keeps its employee or group header, bubbles, typing indicator, Pesan/Tugas switch, Berkas, Voice note, and Kirim.
- **Tim, Harness, and Pengaturan.** Employee cards show the real role and status, with **Chat** opening that employee's conversation and **Tugas** preselecting the assignee. An unconnected harness has a clear empty state and next step before its 12 routes. Pengaturan uses Umum, Profil, Bahasa, Aksesibilitas, and Bantuan columns; Bahasa honestly says the interface is currently Indonesian instead of offering a pretend switch.
- **The office stays alive.** Tugas and Rapat still float over the floor plan. Phone navigation is Kantor, Chat, Tim, Tugas, and Lainnya. Group chat, all 12 harness routes, skills/MCP, delegation, meetings, tasks, the board, dangerous permission cards on top, living animation, anti-flicker visuals, clean view, and 360° interiors keep the same paths.

## v0.3.10: sidebar chat mode

Chat no longer puts the conversation list in a second column inside a page. On a wide screen, entering **Chat** replaces the left menu sidebar with a wider conversation list, with no icon rail beside it, and the main area becomes the full message thread. The **Kantor** button above the list leaves chat and restores the menu sidebar in exactly its saved shape: full, icon rail, or hidden. The transition uses the same shell motion language and still respects the reduced-motion setting.

- **Search and pins.** **Cari percakapan** searches names, groups, rooms, members, roles, job descriptions, status, and the latest message. The pin button on each row puts an important conversation under **Disematkan** without duplicating it under direct chats or groups. Pins are stored locally in this browser.
- **Previews stay inside their row.** The avatar, name, status, unread mark, and latest message stay contained. A long message becomes one line ending in an ellipsis, including the dadang chat case from the office owner's screenshot. The list track and text column are also constrained so unbroken text cannot widen the sidebar.
- **The thread header opens real details.** A direct chat shows the avatar, name, status, and capability badges; **Profil** opens the job description, brain and model, skills, effective MCP tools, workspace, whether memory exists, and a path to the employee editor. A group shows its members, room, and responder limits; **Pengaturan** opens fixed members, group kind, room, maximum responders, cooldown, and group deletion.
- **Pesan and Tugas explain their difference.** **Pesan** is labelled as a chat answer, with files, voice notes, voice replies, and group @mentions. **Tugas** is labelled as queue + tools, has an assignee and a task brief, may use tools, skills, and MCP, and still obeys permission cards. The button also says **Kirim pesan** or **Kirim tugas**.
- **Cleaner sidebar corners.** The black layer is no longer a flat plane protruding past the white curve at the top and bottom. The sidebar has 12px above and below, its straight side still touches the left edge, and the black and white layers share one concentric silhouette with a 12px inset and the same arc centres. The icon rail remains a mathematical 100/76px capsule with 50/38px radii. The menu uses 88/76px outer/inner radii and the wider chat list uses 100/88px, scaled so the menu and conversation list stay usable rather than becoming a full-width dome.
- **On a phone**, Chat starts on the full conversation list under the top capsule. Tap a conversation to enter its thread, then use the back button to return to the list. The bottom bar does not cover chat mode, and the composer respects the safe area.
- **v0.3.9 behaviour remains.** Room groups, @mentions, bounded relevant replies, status, notifications, files/images/voice, model capabilities, tasks from chat, history, memory, office bubbles, anti-flicker visuals, and the permission card on top are unchanged.

## v0.3.9: chat, groups, and a top capsule with no background

The **Chat** menu then replaced the office area like Tim, Delegasi, Harness, and Pengaturan. On a phone, Chat is in the bottom bar. The top capsule also no longer sits in a square background row: it floats as a white half capsule over an office or page that fills to the edge, with no gray plane, shadow, or square corners behind it. The 12px gap from a visible sidebar remains and disappears when the sidebar is hidden.

- **Direct chat and groups.** Every employee has a persistent direct chat. The boss can create, edit, and delete ordinary groups or room groups, choose their fixed members, and add or remove members at any time. Tapping an employee in the office uses the same direct history.
- **Mentions and bounded replies.** `@name` and `@semua` must answer. Without a mention, only employees whose role, job description, or skills are relevant may reply, bounded by each group's maximum responders and cooldown; automatic replies can be switched off. An employee answer never wakes another employee, so employees do not chat with each other without the boss. Delegation still happens only inside tasks.
- **Real status and queues.** Chat shows online, busy with the task name, resting from office activity, or a disconnected brain. Messages to a busy employee or an incomplete brain are saved and queued; one employee never runs a task and a chat answer at the same time.
- **Unread marks and notifications.** Chat and Tugas badges show unread messages, running or finished/failed tasks, and waiting permission cards. **Pengaturan → Chat & notifikasi** controls browser/phone notifications by kind; the browser still asks permission, and in-office marks are always present.
- **Local files.** At most 3 files per message, 8 MB per file, and 12 MB total: PNG/JPG/WebP/GIF, TXT/MD/CSV/JSON/PDF/DOCX, or WebM/OGG/MP3/WAV/M4A. Bytes live in `data/chat-files/`, only recipients receive their contents in context, and chat or task output files can be downloaded. Documents are extracted to text on this computer; a scanned PDF with no text layer is reported empty, not invented or silently OCRed.
- **Honest local voice notes.** Audio is not sent to a cloud transcription service. In Settings, the owner may name one local executable that receives the audio path as its first argument and prints the transcript to stdout. Without it, a voice note is still saved, but no employee is woken by audio with no text. Voice replies are offered only for models marked voice-capable and are spoken by the device through the browser, not claimed as native provider audio.
- **Visible model capabilities.** Every employee carries Gambar, File, Voice, or Teks saja badges. Initial detection is conservative, from provider and model name, and can be corrected manually in the employee editor. Images go only to a brain marked vision-capable; an employee who cannot see one says so, does not invent its contents, and offers a transfer to a capable colleague. OpenBot Local scripts accepts text only, so images stay off even if the manual correction is switched on; documents can still enter as local text.
- **Tasks from chat.** Task mode uses the same queues, tools, skills, MCP, delegation, and permission cards. Results, failures, and files created or changed during the task are reported back to the same conversation. Dangerous actions still always ask permission, and keys stay local.
- **History and memory.** Groups, messages, files, queues, notifications, and chat settings read back after a restart. Short chat lines enter employee, group, and office memory; the full history stays in Chat. A new answer also appears as a speech bubble in the living office.

All 12 existing brain paths are used for chat within their transports. Package verification uses mock providers, CLIs, OpenBot, HTTP MCP, and a transcription command; that proves the mexoffice paths, not real third-party accounts.

## v0.3.8: real capsules, no leaking corners

The v0.3.7 screenshot the office owner circled showed the problem plainly: the corner radii only looked capsule-like, the sidebar layers were not concentric, and the dark office background leaked out as curved wedges where the sidebar met the top bar and at the top bar's right end. This release fixes the geometry instead of patching the colour. Features, data, the menu split, living animation, and anti-flicker visuals stay the same; OpenBot-style direct chat and groups are **not** in this release.

- **A true capsule icon rail.** The black layer is 100px wide with a 50px radius. A uniform 12px black inset leaves a 76px white capsule with a 38px radius. Both radii are exactly half their layer's width, so the ends are real semicircles.
- **A concentric full sidebar.** The outer radius is calculated from the inner radius plus the inset, not chosen separately. The black and white arc centres facing the office coincide in the rail, the 236px sidebar, and the 272px sidebar, so the black edge keeps one width around the top and bottom curves.
- **A clean half-capsule top bar.** It is fixed at 56px high with an exact 28px lower radius, flat against the top screen edge, separated from a visible sidebar by 12px, and free of a drop shadow. The dark background begins only in the office area below it, so no black or gray remains outside the left and right arcs. When the sidebar is hidden or clean view is used, the gap disappears and the same capsule extends to the left edge.
- **Phones were checked too.** The bottom bar uses a capsule radius that CSS clamps to exactly half its rendered height, safe area included, and its active destination is a full black pill. Pages, floating panels, the large close button, and the permission card on top are unchanged.
- **Anti-slop was applied to the shell and visible pages.** The capsule is the navigation motif; work surfaces use a 16/20/24px radius ladder, flat cards no longer carry shadows, elevation belongs only to surfaces that really float, the decorative logo dot and a heading-repeating eyebrow label are gone, and statistics no longer outrank the page title. The palette stays white, black, and soft gray; the office stays coloured.
- **Menus stay as in v0.3.7.** Tim, Delegasi, Harness, and Pengaturan replace the office area. Skill & MCP, Tugas, Rapat, and Papan float over an office that stays alive.

## v0.3.7 — capsules, no frame, page and floating menus

The shell's shape was decided by the office owner from the v0.3.6 screenshot he circled in black: only the left sidebar and the top bar exist, separate, and the office is no longer framed. Features, data, the monochrome design language, the living animation, and the anti-flicker visuals are exactly the same; OpenBot-style direct chat and groups are **not** in this release and remain the next step. The interface is in Indonesian, so labels below are the exact words you will see.

- **No frame.** The rounded stage card around the office is gone. The office fills everything to the right of the sidebar and below the top bar, edge to edge.
- **The left sidebar is a capsule inside a capsule**, stuck to the left edge of the screen, not floating: the black capsule behind is a half capsule (flat at the screen edge, round towards the office), and the white capsule in front is a full capsule holding the menu. The sidebar still folds to an icon rail and hides outright as in v0.3.6, with the choice stored locally.
- **The top bar is a half capsule**, flat against the top edge of the screen and round towards the office, separate from the sidebar. It is always visible, and it **extends left** to the screen edge when the sidebar is hidden — the small button that brings the sidebar back lives in it.
- **The icon-rail bug is fixed.** What covered the menus in that screenshot was a Windows scrollbar sitting on top of the rail: icons covered, the black active pill cut at the edge. The rail now has room to breathe and never draws a scrollbar — every icon whole, the active pill and badges fitting; its list still scrolls by wheel or keyboard in a very short window.
- **Menus that replace the office area**: **Tim** (team), **Delegasi** (delegation), **Harness**, and **Pengaturan** (settings) — management and long forms — become a full page in the office area, with a **Kantor** button leading back (the Kantor menu and `Esc` work too). The employee editor follows Tim. The office canvas pauses underneath a page instead of being thrown away, so returning never redraws the world.
- **Menus that float over the office**: **Skill & MCP**, **Tugas** (tasks), **Rapat** (meeting), and **Papan** (notes). A meeting is exactly when the office is most alive and you want to watch the employees, the board is only sticky notes, and a task is a quick card — so the office and its employees stay visible and alive behind the panel, undimmed on a wide screen and never render-paused. A floating panel closes with its **Tutup** button, a click outside it, `Esc`, or the same menu again.
- **On a phone**, the rounded bottom bar stays: a full page takes the office area between the top capsule and that bar, and a floating panel leaves a strip of office above it with a large **Tutup panel** button. A dangerous permission card still outranks everything, and `Esc` still cannot dismiss it.

## v0.3.6 — the sidebar closes, the top bar slims down

Three corrections from the v0.3.5 screenshot the office owner circled. Features, data, the monochrome design language, the living animation, and the anti-flicker visuals are exactly the same; OpenBot-style direct chat and groups are **not** in this release and remain the next step. The interface is in Indonesian, so labels below are the exact words you will see.

- **The bottom chat column is gone.** The "Bilang sesuatu, yang terdekat jawab…" column covering the bottom of the office no longer exists — chat gets its own menu next. Talking to an employee still works as before, one click on them, and the emotes keep one small button in the corner of the stage.
- **The sidebar closes like other AI apps.** The panel button at the top of the sidebar folds it into a **slim icon rail** — the same menu, each name on hover, task badges, the status dot, and the **Bersih** (clean view) button all kept — and the same button opens it back up. The sidebar can also be **hidden outright**; one small button in the top bar brings it back. The shape you chose is stored locally in this browser. On a phone nothing changes: the rounded bottom bar stays as it was.
- **The top bar is smaller and pulled to the very top.** The large two-line title becomes one slim line at the top edge of the stage: office name, harness and visual status, room and headcount on a wide screen, and the clock. The office gets the bigger room. This top bar is **never hidden** — only the side sidebar is — so it stays visible while the sidebar is folded or hidden outright, and in clean view too.
- **Clean view follows.** The **Bersih** button or the `H` key hides the sidebar (the bottom bar on a phone) and the stage controls, but the slim top bar stays and carries the small eye button that brings the interface back; `H` and `Esc` work too. A dangerous permission card still sits above everything and `Esc` still cannot dismiss it.
- **Light is still the requirement.** Changing the sidebar's shape changes the layout once, the canvas resize stays coalesced as before, and the animation is still `transform` and `opacity` only — no new render loop, and the FPS caps and adaptive resolution are unchanged.

## v0.3.5 — a black-and-white dashboard design language

The v0.3.4 animation alone did not fix the design, so this release rebuilds the interface's visual language around the dashboard direction the office owner chose: a generous side navigation, large rounded cards, and a clear hierarchy. Features and data are exactly the same; OpenBot-style direct chat and groups are **not** in this release and remain the next step. The interface is in Indonesian, so labels below are the exact words you will see.

- **A large white rounded sidebar.** The mexoffice logo sits at the top, followed by **Kantor** (office), **Tim** (team), **Tugas** (tasks), **Rapat** (meeting), **Papan** (notes), **Harness**, **Skill & MCP**, **Delegasi** (delegation), and **Pengaturan** (settings), with simple line icons and labels at every wide-screen width. The active menu is a full black pill with white text. Real harness and chat/task status sits at the bottom, with the **Bersih** (clean view) button.
- **The office stays the main stage.** The office name becomes a large dashboard title, with harness, visual mode, room, and clock as gray secondary text or white pills. The isometric office is framed as one large rounded stage; clean view removes the whole frame and interface as before.
- **One language for panels and cards.** Panels are no longer generic drawers but large floating rounded cards. Inside are clean white cards, black status and summary cards, black-framed white cards for important things, small label pills, large bold team/task/delegation/harness statistics, and real stacked character avatars on the team card. Buttons and fields have room to breathe; random colours, heavy shadows, and cramped small buttons are gone.
- **White and black only, with soft gray.** There is no lime green or coloured interface accent. Important states are separated by black/white/gray contrast, framing, and typography. A dangerous permission card still outranks everything: a black card with a thick white frame, a white warning pill, its danger reason in plain sight, and `Esc` still cannot dismiss it. The isometric office, characters, and your own chosen note colours do not change — only the interface frame is monochrome.
- **On a phone**, the sidebar becomes a rounded white bottom bar with a black active pill, the Menu sheet is a rounded white card, and panels become near-full-screen cards with a large **Tutup panel** thumb button clear of the system bar.
- **Motion and anti-flicker behaviour stay.** The v0.3.4 living animation is fitted to the new surfaces, still `transform` and `opacity` only, with the **Hidup/Dikurangi** setting and `prefers-reduced-motion` intact. Otomatis/Ringan/Tajam visuals, FPS caps, adaptive resolution, and render pauses are unchanged. The dashboard stays light at office night; the building is what follows the real clock.

## v0.3.4 — the interface is alive

This release is about one thing: an interface that feels alive, in the direction of the smooth animation of modern harnesses such as Antigravity, inside an office that was already alive. Direct chat and OpenBot-style groups are **not** in this release — they come next, now that the interface is ready for them. The office features are exactly the same as v0.3.3. The interface is in Indonesian, so labels below are the exact words you will see.

- **One motion language across the whole interface.** The drawer slides in and out with its scrim fading under it, and its contents settle a breath later. Conversations, the meeting card, room cards, the phone Menu sheet, the setup guide, the chat composer, and the 360° interior all leave the way they arrived — no surface blinks in or out. Switching panels takes the same road: the old one slides out, the new one slides in.
- **Menus, buttons, and tabs answer a touch.** The active navigation and tab pills grow into their new home, the bottom-bar indicator widens, task badges pop in, and every button presses with the same feel. Tab contents, task rows, team cards, and chat messages rise gently; long lists arrive in a short sequence, never dealt out card by card.
- **Working employees look like they are working.** A running task carries a scanning bar (never an invented percentage), task status changes with a small movement, status dots pulse while somebody is busy, and whoever is typing gets three dots on the same rhythm in the chat card and in their speech bubble in the office. Bubbles grow from their tail, hold still while they are read, then fade. Notifications and permission cards arrive softly — a permission card still sits above everything, clean view included, and `Esc` still cannot dismiss it.
- **Clean view fades.** The sidebar, top bar, and bottom bar step back the way they came in and the stage cards fade, and only then does the layout change once; bringing the interface back runs in reverse.
- **Light is still the requirement.** Every interface animation moves `transform` and `opacity` only — no layout, colour, shadow, blur, or filter is animated — so the office canvas under a moving panel is never repainted. The v0.3.1 anti-flicker visuals are unchanged: 30/20/60 FPS caps, adaptive resolution, Otomatis/Ringan/Tajam, render pauses while the tab is hidden or a large panel is open, one loop per scene. A speech bubble only wakes the render for its short entrance and exit windows; its middle stays on the idle cadence.
- **It can be switched off.** **Pengaturan → Visual → Animasi UI**: **Hidup** (alive) or **Dikurangi** (reduced), stored locally in this browser and applied at once. Reduced means no interface animation at all, not a faster one. If your computer or phone asks for reduced motion (`prefers-reduced-motion`), the system request always wins over the office setting.
- **Visual polish**: tidier system typography, consistent soft shadows, visible keyboard focus, quiet panel scrollbars, cleaned-up light and dark colours, and panels that go dark with the building at office night (19.00–05.00 on the office clock; by day the system theme rules). The v0.3.2 navigation, the v0.3.3 closable panels and clean view, large phone touch targets, and the tappable strip beside a phone panel are all kept.

## v0.3.3 — panels close, and the office can be seen clean

In v0.3.2 a panel felt impossible to close: clicking the active menu again reopened the same panel, a phone panel covered the whole screen so there was no outside left to tap, the cross was small and nearly the colour of its background, the employee editor went back to Tim instead of closing, and the sidebar, top bar, and chat had no way to be hidden at all. All of that is fixed at the root; the features are exactly the same as v0.3.2. The interface is in Indonesian, so labels below are the exact words you will see.

- **Every panel closes several ways.** A labelled, high-contrast **Tutup** (close) button in the panel header, a click or tap on the dimmed office beside the panel, `Esc`, the same navigation entry clicked again, or **Kantor** (office). The employee editor really closes too; its Batal (cancel) button still returns to Tim.
- **On a phone** the panel no longer swallows the whole screen: a strip of office stays tappable beside it, and a big **Tutup panel** button sits at the bottom of the panel, easy for a thumb and clear of the system bar.
- **Clean office view.** The **Bersih** (clean) button in the top bar (on a phone, **Lihat kantor bersih tanpa UI** in the Menu sheet as well), or the `H` key, hides the whole interface — navigation, top bar, bottom bar, chat, zoom, and stage cards — so the office fills the screen with nothing in the way. The office stays alive and can still be dragged, zoomed, and tapped to walk. One small eye button in the bottom-right corner brings the interface back; `H` and `Esc` work too. Clicking an employee or the notes board brings the interface back with the conversation or panel.
- **A dangerous permission card still appears above everything**, including while the interface is hidden, and `Esc` cannot dismiss it.
- The tidy v0.3.2 navigation and light v0.3.1 visuals are unchanged: FPS caps, adaptive resolution, Otomatis/Ringan/Tajam, and render pauses while the tab is hidden or a panel is open. A panel still overlays the canvas without resizing it; clean view resizes the stage once on the way in and out, with the same coalesced resize as before.

## v0.3.2 — one navigation, buttons no longer everywhere

The interface shell has been redesigned like other harness applications. The features are exactly the same as v0.3.1; what changed is where their buttons live. The interface is in Indonesian, so menu names below are the exact labels you will see.

- **One main navigation.** On a wide screen a slim left sidebar — an icon rail on a tablet, icon plus label when there is room — holds **Kantor** (office), **Tim** (team), **Tugas** (tasks), **Rapat** (meeting), **Papan** (notes), **Harness**, **Skill & MCP**, **Delegasi** (delegation), and **Pengaturan** (settings) at the bottom. The open menu is clearly active; running tasks and delegations carry a small count, and an unconfigured harness carries a yellow dot.
- **On a phone**, the bottom bar holds Kantor, Tim, Tugas, Rapat, and **Menu** — Papan, Harness, Skill & MCP, Delegasi, and Pengaturan are one tap away in that Menu sheet, with large touch targets. Panels are full screen.
- **The office is a clean stage in the middle.** No feature buttons float above, beside, or below it any more. What stays on the stage belongs to the stage: camera zoom, the room or employee card you opened, the setup guide, and one chat composer along the bottom (the emotes live inside that composer).
- **A thin top bar**: office name, main-harness status, visual mode, the room and headcount on a wide screen, and the clock with its day-night phase.
- **Panels have one shape**: a drawer down the right of the stage on a wide screen, full screen on a phone, opened from the main navigation, one at a time, closed with the cross, a click outside, or `Esc`. Skills and MCP servers are two tabs in **Skill & MCP**; character, office, worship room, and visual quality are tabs in **Pengaturan**. Actions that only belong inside a panel stay inside it.
- **A dangerous permission card still sits on the top layer**, above every panel, and still cannot be switched off.
- The v0.3.1 light visuals are unchanged: FPS caps, adaptive resolution, Otomatis/Ringan/Tajam, and render pauses while the tab is hidden or a panel is open. A panel overlays the canvas without resizing it, so the paused office is never repainted, and the new navigation adds no drawing load.

## v0.3.1 fixes — lighter visuals


- **Otomatis/Ringan/Tajam visual quality** (Automatic/Light/Sharp) from **Pengaturan → Visual**. **Otomatis** is the safe default for a weak laptop, and your choice is stored locally in this browser.
- The office and 360° interiors no longer chase the display refresh rate: Otomatis is capped at **30 FPS**, Ringan at **20 FPS**, and Tajam at **60 FPS**. Canvas resolution is limited by both DPR and a total-pixel budget; Otomatis lowers it in stable steps after repeated slow frames.
- A still office paints only at an idle cadence, static layers stay baked and blitted, resize bursts are coalesced, and the loop stops while the tab is hidden or a large panel is open. A 360°/WebGL interior is created only when you enter a room and destroyed when you leave.
- Skills and MCP are no longer hidden below the Harness panel; since v0.3.2 they live in the **Skill & MCP** menu in the main navigation.
- Every employee card in **Tim** (team) has a **Skill & alat** button that opens that employee's skills and MCP tools directly. The **Delegasi** panel has a guide, an example task, queues, and the task tree.

## What v0.3 contains — capabilities: skills, MCP, delegation

- A complete isometric office: work areas, lab, robotics, meeting rooms, control room, servers, atrium, studio, lounge, and a back wing (universal worship room, gym, pool, rooftop garden). 360° room interiors and a day-night cycle that follows your real clock.
- A library with the Muse robot and seven other characters, none with a built-in name or job description. Uploading your own character still works.
- **One main office harness**: choose it during setup and every new employee uses it automatically.
- **A different brain per employee** when you want one: research on Gemini, coding on Claude Code, writing on OpenRouter, someone else connected to OpenClaw — all in one office.
- **Every brain path**:
  - API providers: **OpenAI, Anthropic, Gemini, OpenRouter**
  - **Custom provider**: your own base URL, API key, and model, OpenAI- or Anthropic-compatible (Ollama, LM Studio, gateways, DeepSeek, and the like)
  - Local agent CLIs: **Claude Code, Codex, OpenCode** — the CLI already installed and signed in on your computer, with no API key in the office
  - External harnesses: **Hermes Agent, OpenClaw, OpenBot**, plus a **generic adapter** for other harnesses with an HTTP endpoint
- **Real tools with permission cards**: an employee on a task can list folders, read and write files in their workspace, and run terminal commands — through mexoffice's tool layer, so your permissions apply the same way to every brain.
- **Permissions in the settings**, office-wide and overridable per employee: ask for everything (default), ask for the dangerous things, or free. **Dangerous actions always ask and cannot be switched off.**
- **Per-employee memory and shared office memory**: stored locally, visible and editable in the office, used in chat, tasks, and meetings. Task results land in the employee's memory; meeting decisions land in the office memory.
- Real team meetings: every employee speaks through their own brain, and the main harness writes the minutes.
- The office tour recording is **removed** in v0.2. That was a content feature, not a harness feature.
- **Skills per employee**: instructions plus the tools they allow. Four safe generic example skills (careful research, writing, careful coding, administration and checklists), plus your own skills, written, edited, installed, and removed per employee.
- **MCP servers**: install a **local stdio** or **HTTP** MCP server into the office, see the tools it offers, and choose which employee may use which tool. An employee only sees tools installed for them — directly or through a skill — and the server refuses the rest.
- **The same permission cards for MCP**: office and employee permission modes apply, and dangerous MCP tools — including ones their server does not declare safe — always ask and cannot be switched off. MCP tokens, env, and headers stay on this computer and are never shown in the browser again.
- **Delegation between employees**: an employee may delegate a sub-task to a colleague whose job it is. The sub-task joins that colleague's queue, the result comes back to be summarised, and the task tree is visible on the task board.
- **Delegation limits enforced by the server**: depth at most 2, at most 4 sub-tasks per task and 12 per tree, no delegating to yourself, no circles, and dangerous actions still ask you at every level.
- **Meetings become real work**: meeting follow-ups can run all at once or one by one; busy employees queue, and each task may delegate further.

## Roadmap

Version by version, each one really working:

- **v0.2 — harness foundation**: every brain path, main harness plus per-employee brains, tool permissions, employee and office memory.
- **v0.3 — capabilities**: skills and MCP tools per employee, delegation with queues and task trees, meeting follow-ups as real tasks.
- **v0.3.1 — lighter visuals**: FPS caps and adaptive resolution, render pauses, and visual-quality settings.
- **v0.3.2 — tidy navigation**: one main navigation like other harnesses — a sidebar on a wide screen, a bottom bar plus Menu on a phone — consistent drawer panels, and a clean office in the middle.
- **v0.3.3 — panels close**: every panel closes with a labelled Tutup button, a click outside, `Esc`, or the same menu again, plus a clean office view with no interface.
- **v0.3.4 — a living interface**: one modern-harness motion language across the whole interface — panels sliding in and out, soft cards and indicators, gentle speech bubbles, a fading clean view — transform and opacity only, with a reduce-animation setting.
- **v0.3.5 — a dashboard design language**: a white rounded sidebar with a black active pill, the office as a rounded stage, floating panel cards, white/black/framed cards, large statistics and stacked avatars — a white, black, and soft-gray interface only, with the same living animation and anti-flicker visuals.
- **v0.3.6 — the sidebar closes**: the bottom chat column removed, a full / icon-rail / hidden sidebar with the choice stored locally, and a one-line slim top bar that is always visible, clean view included.
- **v0.3.7 — capsules and menus**: only a capsule-in-a-capsule left sidebar and a half-capsule top bar, no office frame, an icon rail with no scrollbar, Tim/Delegasi/Harness/Pengaturan replacing the office area and Skill & MCP/Tugas/Rapat/Papan floating over an office that stays alive.
- **v0.3.8: real capsules**: rail and top-bar radii at exactly half their size, a concentric sidebar, no background or shadow leaking at the corners, a clean phone capsule, and an anti-slop radius and type ladder.
- **v0.3.9: chat and groups**: direct chat, ordinary and room groups, mentions and bounded replies, status and notifications, local files/images/voice, model capabilities, tasks from chat, and a top capsule with no square background.
- **v0.3.10: sidebar chat mode**: a wider conversation list replacing the left sidebar, local search and pins, one-line ellipsis previews, profile/settings thread headers, a clear Pesan/Tugas switch, concentric capsule corners, and list-to-thread phone chat.
- **v0.3.11: the Figma design, with softer colours**: a flat sidebar with real recent activity and the owner profile, Semua/Langsung/Grup chat filters, columned settings, a clear empty harness state, Kantor/Chat/Tim/Tugas/Lainnya phone navigation, and soft charcoal, warm paper, and muted office accents replacing the hard black-and-white capsule.
- **v0.3.12: complete sidebar text, real harness status**: names, menus, status, and profiles wrap without clipped letters, previews keep a one-line ellipsis, and all 12 harness routes show Terhubung, Belum dites, Belum diatur, or Gagal from the exact configuration and its last test or call.
- **v0.3.13: six menus, an MCP catalog**: navigation merges into Kantor, Chat, Tim, Kerja, Alat, and Pengaturan, plus 22 official MCP presets that only need their token, key, or folder before a real test.
- **v0.3.14: clean chat**: the office top bar gone in Chat, a slim one-line thread header, a one-line composer with the task as a small toggle, sent/read ticks from jobs that actually start, reply with a quote, and drafts per conversation.
- **v0.3.15: bubbles and the chat list** (this release): employee bubbles on the left and the owner's on the right at 65 to 75% of the thread, compact two-line conversation rows with a small avatar, time, preview, unread badge, and small pin, with no brain or online status in the list.
- **v0.4 — alive on its own**: scheduled tasks, employees reachable over WhatsApp/Telegram, full cost and log records per employee.

## Running it

You need Node.js 18 or newer and a modern browser. The browser bundle is included, so using mexoffice needs **no `npm install`**.

```bash
git clone https://github.com/duero003/mexoffice.git
cd mexoffice
npm start
```

Then open `http://127.0.0.1:4173`. Keep the terminal running while you use the office; press `Ctrl+C` to stop. Another port: `PORT=4174 npm start` (PowerShell: `$env:PORT=4174; npm start`).

## 1. Choose the main harness

Open **Alat → Harness** (on a phone: **Lainnya → Alat**). Pick a path, fill in its settings, make it the main harness, test the connection, then save. Every new employee uses this main harness automatically. **Terhubung** appears only after a test or real call succeeds for that exact configuration; complete but unproven fields say **Belum dites**, a missing required field says **Belum diatur**, and a failed last result says **Gagal**. Changing the model, endpoint, key, command, agent, or OpenBot folder means that route needs proving again.

### API providers and custom

| Path | Default base URL |
| --- | --- |
| OpenAI | `https://api.openai.com/v1` |
| Anthropic | `https://api.anthropic.com/v1` |
| Gemini | `https://generativelanguage.googleapis.com/v1beta` |
| OpenRouter | `https://openrouter.ai/api/v1` |
| Custom provider | your own base URL |

Enter the API key and the exact model name from your account. mexoffice deliberately does not lock in a default model name, because model names change. For custom, also pick the format: OpenAI-compatible or Anthropic-compatible. An API connection test sends one very short prompt and may use a little quota.

### Local agent CLIs: Claude Code, Codex, OpenCode

Install and sign in to the CLI as usual. In the office you only enter its command (`claude`, `codex`, `opencode`, or a full path) and a model if you want to override its default. No API key or login is stored by mexoffice. The connection test only runs `--version`.

CLIs run with their strictest stable flags — Claude Code `dontAsk`, Codex `read-only` sandbox, OpenCode `plan` agent — and are told to use mexoffice's tools, so file and terminal actions go through your permission cards.

### External harnesses

- **Hermes Agent** — through Hermes' official API server (an OpenAI-compatible endpoint). Set `API_SERVER_ENABLED=true` and `API_SERVER_KEY` in `~/.hermes/.env`, run `hermes gateway`, then paste the key in the office. Default: `http://127.0.0.1:8642/v1`, model `hermes-agent`.
- **OpenClaw** — through the Gateway's official HTTP API (OpenAI-compatible, off by default). Enable `gateway.http.endpoints.chatCompletions.enabled` in your OpenClaw config. The key is the gateway token; the model field picks the agent, for example `openclaw/default`. Default: `http://127.0.0.1:18789/v1`. This endpoint is full operator access to your gateway — keep it on loopback.
- **OpenBot** — through OpenBot's official Local scripts API. Turn on **Local scripts** for the agent in OpenBot (agent settings → Permissions), then enter that agent's name or id in the office. The local server reads the URL and token from OpenBot's automation files when a task runs; the token is not stored by mexoffice.
- **Generic adapter** — for other harnesses with an OpenAI- or Anthropic-compatible HTTP endpoint. Enter the endpoint, key, model, and format yourself.

**An honest note on testing:** the project owner has tried the OpenCode path against a real installation and it answered. The Hermes, OpenClaw, and OpenBot paths are implemented from each project's official documentation and verified against local mocks of those APIs (see `scripts/verify.mjs`), the same way other providers and CLIs that need an account are — the connection-test button is what proves them on your computer. For MCP, verification runs a real local stdio MCP program and a mock HTTP MCP endpoint (including SSE responses); specific third-party MCP servers are not claimed to have been tested one by one. External harnesses also have their own tools and permissions; set those in the harness itself too, because mexoffice's permission cards cover the actions mexoffice runs.

## 2. Add employees, job descriptions, and brains

Click **Tambah karyawan** in the setup guide or the **Tim** (team) menu.

1. Pick the Muse robot or a library character, or upload your own image.
2. Enter the name, an optional title, and the job description.
3. Leave the brain on "follow the main harness", or give this employee a different one.
4. Leave tool permissions on the office setting, or set their own.
5. The workspace folder may stay empty — each employee gets their own subfolder in the office workspace (`data/workspace` by default).
6. Add them to the office.

This version holds at most **8 employees**, matching the meeting-room seats. Uploads look best as one full-body character on a transparent background, PNG or WebP.

## 3. Tool permissions

The **Harness** panel holds the office permission mode; each employee can override it in the team panel.

- **Tanya semua** (ask for everything, the default) — every tool action asks first.
- **Tanya yang berbahaya** (ask for the dangerous things) — reading files and listing folders is free; writing files and terminal commands ask.
- **Bebas** (free) — the employee works on their own in their workspace.

In every mode, **dangerous actions always ask and cannot be switched off**: deleting files, destructive terminal commands, leaving the workspace, sending data out, installing, pushing to GitHub, and anything that spends money. The permission card appears in the office with the exact action — the path, the full file content, or the terminal command — and the employee stops and waits until you approve or refuse. A refused action does not run, and that is recorded in the task result.

Free mode means you trust that employee in their workspace. Terminal command classification is a fence, not a perfect sandbox — for work you do not trust, use ask-for-everything.

## 4. Skills and MCP servers

Open **Alat**. Its tabs are **Harness, Skill, MCP Katalog, and MCP Saya**. On a phone: **Lainnya → Alat**.

**MCP Katalog.** Search for a preset or filter by category, choose **Sambungkan**, enter the token, key, or folder it asks for, tick the employees who may use it, then choose **Sambungkan dan tes**. The official command or endpoint is already filled in. Mexoffice contacts that server and reads its tools; only a passing test is **Terhubung**. A failed test remains **Gagal** with its reason and installs no tools for anyone. Reconnecting the same preset replaces that server's fields in place instead of making a duplicate.

Every tool from a passing preset is installed for the ticked employees. Remove individual tools from **Tim → Skill & alat** when an employee does not need them all. If nobody is ticked, the server still stays in **MCP Saya** and its tools can be installed later. Tokens, keys, env values, and headers stay in the local `data/config.json`; the browser only sees their names, never their values.

| Official preset | Category | Ready-made connection | What you enter |
| --- | --- | --- | --- |
| Filesystem | Lokal | `npx -y @modelcontextprotocol/server-filesystem` | One folder |
| Fetch | Web | `uvx mcp-server-fetch` | Nothing; needs `uvx` |
| Git | Kode | `uvx mcp-server-git` | Repository folder; needs `uvx` and Git |
| Memory | Lokal | `npx -y @modelcontextprotocol/server-memory` | Nothing |
| Sequential Thinking | Lokal | `npx -y @modelcontextprotocol/server-sequential-thinking` | Nothing |
| Time | Lokal | `uvx mcp-server-time` | IANA time zone, optional; needs `uvx` |
| Playwright | Web | `npx @playwright/mcp@latest` | Nothing |
| Context7 | Kode | `npx -y @upstash/context7-mcp` | API key, optional |
| GitHub | Kode | `https://api.githubcopilot.com/mcp/` | Personal access token |
| Notion | Kerja tim | `npx -y @notionhq/notion-mcp-server` | Integration token |
| Linear | Kerja tim | `https://mcp.linear.app/mcp` | API key |
| Slack | Kerja tim | `https://mcp.slack.com/mcp` | Needs OAuth; cannot connect yet |
| Sentry | Kode | `npx -y @sentry/mcp-server` | Access token |
| Supabase | Data | `https://mcp.supabase.com/mcp` | Personal access token; project ref strongly recommended |
| Gmail | Google | `https://gmailmcp.googleapis.com/mcp/v1` | Google OAuth access token |
| Google Drive | Google | `https://drivemcp.googleapis.com/mcp/v1` | Google OAuth access token |
| Google Calendar | Google | `https://calendarmcp.googleapis.com/mcp/v1` | Google OAuth access token |
| Figma | Desain | `http://127.0.0.1:3845/mcp` | Nothing; enable MCP in Figma desktop |
| Stripe | Bisnis | `https://mcp.stripe.com` | Restricted agent API key |
| Brave Search | Web | `npx -y @brave/brave-search-mcp-server --transport stdio` | API key |
| Exa | Web | `https://mcp.exa.ai/mcp` | API key, optional |
| Tavily | Web | `https://mcp.tavily.com/mcp/` | API key |

Mexoffice cannot complete browser OAuth sign-in for MCP yet. Slack, whose official server only accepts OAuth through an internal Slack app or the Marketplace, is therefore marked **Perlu OAuth** with no connection form. Remote Notion at `https://mcp.notion.com/mcp` and Sentry at `https://mcp.sentry.dev/mcp` use OAuth, so their presets use the official local packages with a token. Remote Figma at `https://mcp.figma.com/mcp` is OAuth too, so its preset connects to local Figma desktop and needs a plan and seat that support Dev Mode. Gmail, Drive, and Calendar need a Google Cloud project with the relevant MCP API enabled; Google access tokens are short-lived, so reconnect when one expires.

**MCP Saya and manual servers.** Catalog and manual servers live in the same tab, with their status, tools, and the employees using them. For another server, choose **Tambah manual**, then either:

- **Local stdio**: the MCP program's command on your computer (for example `npx`, `node`, `uvx`, or a program path), arguments one per line, and environment variables as `NAME=value` lines. The server runs only when its tools are read or used.
- **HTTP**: the MCP endpoint URL (HTTPS, or HTTP on localhost), a bearer token, and any other headers. JSON and text/event-stream responses are both read.

Installing contacts the server, asks for its tool list, and shows each tool with its danger level; the list can be read again at any time. Only install servers you trust, because a stdio server is a local program on your computer. Put keys in the token/env/header fields, not in arguments. To change a manual server's key or command, delete it and install it again; a catalog preset can simply be reconnected.

An employee only sees tools installed for them, directly or through a skill. Mexoffice's server refuses anything else, even if their brain asks for it.

MCP tool levels: tools their server declares read-only are ordinary, tools declared non-destructive are risky, and everything else — destructive, sending data out, spending money, running code, or **declaring nothing at all** — is dangerous and always asks. That is a careful fence, not a guarantee about what an MCP server does: use ask-for-everything for servers you do not know yet.

**Skills.** Open the **Skill** tab in the same panel. A skill is instructions plus allowed tools, like equipment on an employee's desk. Four generic example skills are included, with nobody's name or job description. Your own skills carry your name, description, instructions, and allowed tools — office tools and MCP tools. MCP tools in a skill are installed for employees who use it. Install and remove skills per employee from their name in the Skill tab or **Tim → Skill & alat**; each employee's skills and tools are visible on their team card.

The built-in office tools — files and terminal in their workspace — are standard equipment for every employee, still under your permission mode. A skill adds instructions and MCP tools; it never switches the permission cards off.

## 5. Delegation and meeting follow-ups

Open **Kerja → Delegasi**. Delegation happens while a task runs, rather than through a separate button halfway through: make sure at least two employees have different job descriptions, choose one coordinator, and give them a large task that genuinely includes a colleague's work. The panel's **Pakai contoh tugas delegasi** button fills in this example (shown here in English; the interface text is Indonesian):

> Coordinate this work: [write the project goal]. Break it into clear parts. Do the part that fits your own job yourself, then delegate at least one self-contained sub-task to the colleague whose job fits it best. Wait for the result, check it, then summarise everything into a clean final result. Say who did which part.

Replace the bracketed part with your project. The example makes the reason to delegate explicit; a small task that one person can finish does not need delegation, and the employee still decides how to split the work while the task runs. The sub-task joins the chosen colleague's **queue** — one task per employee at a time — then the result comes back to the coordinator to summarise. In the **Pohon tugas delegasi** (delegation task tree), sub-tasks are indented under their parent with their level, parent, owner, and status: queued, working, done, or not successful. The ordinary **Tugas** board points to the same Delegasi panel.

The limits are enforced by the server, not just asked of the model: depth at most **2**, at most **4 sub-tasks per task** and **12 tasks per tree**, no delegating to yourself, no circles back to anyone already in the task chain, and two task trees may not wait on each other. Delegation cannot dodge permissions either: a dangerous action in a sub-task still stops and shows your permission card. Delegation results land in the memory of the employee who did the work, the employee who delegated, and the office.

**Meeting** follow-ups are now real tasks: run them all, or one by one from the meeting card. Busy employees queue, the same follow-up never runs twice, and each meeting task may delegate further under the same limits.

## 6. Memory

- **Office memory** lives in **Alat → Harness**: every employee reads it, and meeting decisions are added to it automatically.
- **Employee memory** lives in each employee's editor in the team panel: their task results are added automatically.

Both are plain text you can view, edit, or delete at any time. There is no hidden memory.

## 7. Interface animation, visual quality, and a flickering screen

Open **Pengaturan → Visual** (on a phone: **Lainnya → Pengaturan**). At the top is **Animasi UI** — **Hidup** (alive, the default) or **Dikurangi** (no interface animation at all); your system reduced-motion request always wins. Below it, the office visual quality:

- **Otomatis** (Automatic, the safe default) — the office and 360° interiors are capped at 30 FPS, a still office paints at 5 FPS, canvas DPR is at most 1.5, and the canvas is at most 3 million pixels. After repeated slow frames, resolution steps down and does not bounce back up during the session. Interiors request a low-power GPU and use no antialiasing.
- **Ringan** (Light) — at most 20 FPS, a still office at 4 FPS, DPR at most 1, canvas at most 2.2 million pixels, and smaller baked static layers. This is the first choice for a weak or hot laptop, or one whose screen has flickered.
- **Tajam** (Sharp) — at most 60 FPS, a still office at 8 FPS, DPR at most 2, canvas at most 8.5 million pixels, and antialiasing in 360° interiors. For a computer with a strong GPU; the total-pixel ceiling still applies.

In every mode there is one office loop and one interior loop. A hidden tab or an open large panel stops the office loop; an unchanged office is not repainted in full at the active FPS; furniture and backgrounds are baked and blitted; resize bursts are coalesced; and interior WebGL is created only when you enter a room, with its textures, buffers, program, and context destroyed when you leave. The quality choice lives in this browser's `localStorage`, not in `data/`.

If the **whole laptop screen flickers**, not just the office tab, an unstable GPU driver reacting to a large continuously painted canvas is a likely cause. Since v0.3.1 that most plausible trigger is reduced, but it cannot guarantee that a faulty driver or piece of hardware is fixed. Do this:

1. If the display is still usable, choose **Pengaturan → Visual → Ringan**. If not, close the mexoffice tab and stop its server with `Ctrl+C` if needed.
2. Restart the browser or laptop, open mexoffice again, and choose **Ringan**.
3. Update the GPU driver and browser. If it still happens, try another browser to separate a browser problem from a driver problem.
4. If the screen still flickers without mexoffice open, check the laptop's driver and hardware; that is outside what this office can repair.

## 8. Using the office

- Drag to move the camera; click the floor to walk.
- Click the same room three times quickly to zoom in, then enter its 360° interior.
- Click an employee to chat (no tools), or open **Chat** for direct history, groups, files, voice notes, and tasks from the same conversation.
- **Kerja → Tugas** (tasks) for real work with tools, queues, and permission cards.
- Every feature comes from six menus: Kantor, Chat, Tim, Kerja, Alat, and the profile with Pengaturan at the bottom. The flat wide-screen sidebar folds to an icon rail or hides outright, then returns from one small button in the top bar. Phone navigation is Kantor, Chat, Tim, Kerja, and Lainnya. The slim top bar is always visible, clean view included.
- **Kerja** holds Tugas, Rapat, Papan, and Delegasi. **Alat** holds Harness, Skill, MCP Katalog, and MCP Saya.
- **Tim → Skill & alat** to install skills and MCP tools for one employee.
- **Kerja → Rapat** (meeting) to gather everyone; each person speaks through their own brain, and follow-ups can run as tasks.
- **Alat → Harness** for brains, permissions, and office memory.
- **Kerja → Papan** for notes, **Pengaturan** for your name, office, look, worship room, prayer-schedule city, interface animation, and Otomatis/Ringan/Tajam visual quality.
- Keyboard: WASD or arrow keys, `E` to interact, `Esc` to close a panel or go back.

The worship room can be a mosque, church, Chinese temple, Hindu temple, vihara, or a quiet room. For the mosque, prayer times are calculated from the chosen city and may differ by a few minutes from the official local schedule.

## Local data and security

- `data/office.json` — profile, employees, your own skills, memory, notes, task trees, meetings, chat groups and history, file metadata, queues, notifications, and chat settings.
- `data/chat-files/` — image, document, voice-note, and chat-output bytes.
- `data/config.json`: harnesses, models, endpoints, local keys, the last test or call result per configuration, and MCP servers including their tokens, env, and headers.
- `data/workspace/` — employee workspaces, unless you change them.

The visual-quality, interface-animation, sidebar-shape, and pinned-conversation settings are stored separately in the browser's `localStorage`. The `data/` folder is in `.gitignore`. Keys are never sent back to the browser and never enter the repo. CLI logins stay with the CLIs; the OpenBot token is read when a task runs and is not stored. To back up, stop the server and copy the `data/` folder.

By default the server only listens on `127.0.0.1`. mexoffice has no login or multi-user support, and employees can run tools on your computer within your permissions — **do not expose this server directly to the internet**.

Upgrading from v0.1: your active provider becomes the main harness and its key carries over; existing employees follow the main harness until you give them a brain of their own. Upgrading from v0.2: existing employees start with no skills or MCP tools, old tasks become roots of their own trees, and queued tasks continue from their queue. Upgrading from v0.3.0 does not change your data; visuals start on Otomatis until you choose another mode. Upgrading to v0.3.2 changes no data either — only the interface shell is tidied. Upgrading to v0.3.3 is the same: no data changes, only panels that now close and the clean office view. Upgrading to v0.3.4 changes no data either; interface animation starts on Hidup until you choose Dikurangi, and your system reduced-motion request always wins. Upgrading to v0.3.5 changes no data either — only the interface design language becomes a white, black, and soft-gray dashboard. Upgrading to v0.3.6 is the same: no data changes, the bottom chat column is removed, the sidebar starts full until you fold or hide it, and the top bar becomes slim and always visible. Upgrading to v0.3.7 changes no data either — only the shell becomes frameless capsules and the menus split into full pages and floating panels; your chosen sidebar shape still reads back. Upgrading to v0.3.8 changes no data either: only the capsule geometry, radius ladder, shadows, and type hierarchy of the shell and visible pages are fixed. Upgrading to v0.3.9 adds empty chat, empty capability corrections, and notification/transcription settings without deleting existing employees, tasks, meetings, notes, or memory. Upgrading to v0.3.10 changes no office or chat data; the conversation list moves into the sidebar, the saved sidebar shape still reads back, and pins start empty until you pin a conversation. Upgrading to v0.3.11 also changes no data, server behaviour, or sidebar and pin preferences; only the browser interface structure and colours change, and the chat filter starts on Semua. Upgrading to v0.3.12 deletes no employees, chats, tasks, or old settings. Harness status records start empty because older versions did not store proof of the last test, so a complete route starts as Belum dites until it is tested or used once. Upgrading to v0.3.13 deletes no employees, chats, tasks, skills, manual MCP servers, or old settings. The menus merge in the browser, the catalog starts unconnected, and the MCP server limit rises from 12 to 32 so catalog and manual servers fit together. Upgrading to v0.3.14 deletes no employees, chats, tasks, groups, skills, MCP servers, or old settings. Old messages start without a quote and without an employee read mark, because that data was never stored; two ticks only light up for jobs that start after the upgrade. Upgrading to v0.3.15 changes no data, server behaviour, chat history, drafts, or pins; only where the bubbles sit and how large the chat list rows are in the browser.

## Verification

```bash
node scripts/verify.mjs
```

Runs the server with temporary data plus mocks of every HTTP format, fake CLIs, a fake OpenBot, a local stdio MCP program, and a mock HTTP MCP endpoint, then checks the v0.2 regression and v0.3: stdio/HTTP MCP and its permission cards, an employee without a tool being refused, example and custom skills, mixed-brain delegation, queues, task trees, every delegation limit, meeting follow-ups, memory, and the absence of the tour recording. For v0.3.1, the same script imports the visual-quality module used by the bundle and proves the 30/20/60 FPS caps under 240 Hz input, DPR and total-pixel ceilings, adaptive resolution steps, hidden-tab/panel pauses, one loop per scene, interior destruction. For v0.3.2, the same checks prove one main navigation holding every menu (sidebar and bottom bar from the same definition), no floating feature buttons scattered over the office stage, one consistent panel, the permission card on the top layer, and the light visual modes unchanged. For v0.3.3, the same script imports the interface-state module used by the bundle and proves every panel closes from the same menu, Kantor, and `Esc`, clean view closes every interface layer, the `H` shortcut never fights a text field, and the source/bundle prove the labelled Tutup button, the tappable outside, the phone thumb button, the one show-interface button, and the permission card still on top. For v0.3.4, the same script imports the motion module the bundle and canvas use and proves the animation setting, the system `prefers-reduced-motion` winning, durations collapsing to zero, and the bubble motion windows staying bounded — then reads the real CSS to prove every keyframe and transition touches transform and opacity only, panels, cards, clean view, and indicators share one motion language, and no new render loop exists. For v0.3.5, the same script reads the real source and CSS bundle to prove the white-black-gray tokens, the labelled sidebar with its black active pill and real status, the rounded stage, floating panel cards, statistics and stacked avatars, the rounded phone bottom bar, the white-framed dangerous permission card, and a dashboard that stays light at office night. For v0.3.6, the same script imports the interface-state module used by the bundle and proves the sidebar folds to an icon rail, opens back up, hides outright, and returns, plus a clean view whose top bar stays — then reads the real source and bundle to prove the bottom chat column is gone, the emotes keep one small button, the sidebar choice is stored locally, the one-line top bar has no way to be hidden, the phone bottom bar stays, and the permission card is still on top. For v0.3.7, the same script imports the menu split the bundle uses and proves Tim, Delegasi, Harness, and Pengaturan replace the office area while Skill & MCP, Tugas, Rapat, and Papan float without pausing the canvas — then reads the real source and bundle to prove the stage frame is gone, the sidebar and top-bar capsules are in the CSS bundle, the icon rail never draws a scrollbar and its active pill fits by width arithmetic, a hidden sidebar lets the top bar extend left, and the permission card is still on top. For v0.3.8, the same script reads the CSS numbers from source and bundle and proves the 100/76px rail uses 50/38px radii, the 56px top bar uses a 28px radius, sidebar arc centres coincide at every width, the dark background exists only in the office area, the top bar has no drop shadow, the 12px gap disappears when the sidebar hides, the phone capsule is in the bundle, and work-surface radii are only 16/20/24px. For v0.3.9, the same script runs direct and group chat end to end with mock brains: mentions, maximum responders, cooldown, room groups, busy/disconnected status, unread marks, vision images and refusal/transfer, TXT/DOCX/PDF extraction, file limits and privacy, mock local transcription, file and voice replies, tasks and dangerous permission from chat, queue restart, and the bundled CSS for an absolute top capsule in a transparent column. For v0.3.10, the same script imports the chat-mode state used by the bundle and proves Chat replaces and restores the full, rail, and hidden sidebar, search and pins do not duplicate conversations, phones start on the list, the chat sidebar is wider than the menu at both breakpoints, rail/menu/chat insets and arc centres are concentric, ellipsis previews and the safe list track are in the bundle, and the thread header and Pesan/Tugas switch connect to their real surfaces. For v0.3.11, the capsule checks are replaced by the Figma structure from the module, source, and bundle: Semua/Langsung/Grup filters, the flat sidebar and bars, real activity and profile, columned settings, the empty harness state, phone navigation, soft charcoal and warm paper tokens, calculated AA contrast, and no dominant dense black or hard white in the interface theme. For v0.3.12, the same mocks prove the initial state of all 12 routes without an invented connection, drafts that do not overwrite saved status, 12 successful tests, model, endpoint, key, and CLI command changes, HTTP and CLI failures without key leakage, a Belum dites chat becoming Terhubung from its real call, and the exact status surviving a restart. Source and bundle checks also prove that important text in the full sidebar, rail, chat, top bar, and phone wraps in full, one-line previews have a safe line height, and main and employee indicators appear in Harness, the sidebar, rail, top bar, phone, Tim, Tugas, dialogue, and chat. For v0.3.13, the same script imports the exact menu and catalog used by the browser and server, proves exactly six menus, the Kerja and Alat tabs, floating panels and full pages, 22 presets with exact commands or endpoints, search and category filtering, required fields, and the honest OAuth paths. Context7 connects through a mock `npx` and Figma through a mock HTTP server on its official desktop port; a Brave failure, Slack refusal, ticked employees, secret non-leakage, and the state after restart are also checked. If port 3845 is already used by real Figma, verification stops with a message to close it instead of silently skipping the HTTP test. For v0.3.14, the same script imports the clean-thread module the bundle uses and proves drafts per conversation, the one-line header status, ticks from server state, and date separators; the chat mocks prove a quote only comes from the same conversation and reaches the employee context and task brief, the read mark only appears when the employee job starts, a message that wakes nobody keeps one tick, and both survive a restart. Source and bundle checks prove the office top bar is gone in Chat, the slim thread header carries no brain or badges, the one-line composer has no large switch, and the small task line, long press, and Enter to send are real. For v0.3.15, the same script imports the list time stamp the bundle uses and proves today's clock, Kemarin, short dates, and no invented stamp for a conversation without a message. Source and bundle checks also prove the message column is no longer locked in the middle, employee bubbles sit left and the owner's right at 65 to 75%, and the same direct and group rows on desktop and phone stay compact two-line rows with no brain, connection badge, or online status. Linux/macOS.

## Rebuilding from source

Ordinary users do not need this. To change the TypeScript/React source, install Bun, then:

```bash
bun install
bun run typecheck
bun run build
npm start
```

Source lives in `src/`, the dependency-free local server in `server.mjs`, and the ready-to-run bundle in `public/`. Library sprites are embedded as base64 in `src/assets.ts` so the package stays text files only.

## License

You may use it for yourself or your own organisation's internal needs, and change it for your own needs. **You may not sell it**, rent it, relicense it, or put it in a paid product or service.

Read [LICENSE](LICENSE) for the full text.
