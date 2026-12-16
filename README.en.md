# mexoffice v0.2 — a harness office

mexoffice is a **harness office**: like Hermes Agent, OpenClaw, or OpenBot, except the harness is a living isometric office. Every employee is a real agent with their own brain, tools, memory, and workspace folder. The office coordinates who does what, the meetings, the permission cards, and the results.

On first launch the office is **empty**: no employees, tasks, minutes, notes, or memory. You choose the main harness, pick the characters, name them, and write their job descriptions for your own work. The office interface is in Indonesian.

Versi Bahasa Indonesia: [README.md](README.md)

## What v0.2 contains — the harness foundation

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

## Roadmap

Version by version, each one really working:

- **v0.2 — harness foundation** (this release): every brain path, main harness plus per-employee brains, tool permissions, employee and office memory.
- **v0.3 — capabilities**: skills and MCP tools per employee, delegation between employees, meetings as the place the team aligns on big work.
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

Click **Harness** at the top of the office. Pick a path, fill in its settings, make it the main harness, test the connection, then save. Every new employee uses this main harness automatically.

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

**An honest note on testing:** the Hermes, OpenClaw, and OpenBot paths are implemented from each project's official documentation and verified against local mocks of those APIs (see `scripts/verify.mjs`), the same way providers and CLIs that need an account are. Nothing in this release claims to have been tested against a real account or installation — the connection-test button is what proves it on your computer. External harnesses also have their own tools and permissions; set those in the harness itself too, because mexoffice's permission cards cover the actions mexoffice runs.

## 2. Add employees, job descriptions, and brains

Click **Tambah karyawan** in the setup guide or the **Tim** (team) button.

1. Pick the Muse robot or a library character, or upload your own image.
2. Enter the name, an optional title, and the job description.
3. Leave the brain on "follow the main harness", or give this employee a different one.
4. Leave tool permissions on the office setting, or set their own.
5. The workspace folder may stay empty — each employee gets their own subfolder in the office workspace (`data/workspace` by default).
6. Add them to the office.

This version holds at most **8 employees**, matching the meeting-room seats. Uploads look best as one full-body character on a transparent background, PNG or WebP.

## 3. Tool permissions

The **Harness** button holds the office permission mode; each employee can override it in the team panel.

- **Tanya semua** (ask for everything, the default) — every tool action asks first.
- **Tanya yang berbahaya** (ask for the dangerous things) — reading files and listing folders is free; writing files and terminal commands ask.
- **Bebas** (free) — the employee works on their own in their workspace.

In every mode, **dangerous actions always ask and cannot be switched off**: deleting files, destructive terminal commands, leaving the workspace, sending data out, installing, pushing to GitHub, and anything that spends money. The permission card appears in the office with the exact action — the path, the full file content, or the terminal command — and the employee stops and waits until you approve or refuse. A refused action does not run, and that is recorded in the task result.

Free mode means you trust that employee in their workspace. Terminal command classification is a fence, not a perfect sandbox — for work you do not trust, use ask-for-everything.

## 4. Memory

- **Office memory** lives under the Harness button: every employee reads it, and meeting decisions are added to it automatically.
- **Employee memory** lives in each employee's editor in the team panel: their task results are added automatically.

Both are plain text you can view, edit, or delete at any time. There is no hidden memory.

## 5. Using the office

- Drag to move the camera; click the floor to walk.
- Click the same room three times quickly to zoom in, then enter its 360° interior.
- Click an employee to chat (no tools).
- **Tugas** (tasks) for real work with tools and permission cards.
- **Rapat** (meeting) to gather everyone; each person speaks through their own brain.
- **Papan** for notes, **Karakterku** for your name, office, look, worship room, and prayer-schedule city.
- Keyboard: WASD or arrow keys, `E` to interact, `Esc` to go back.

The worship room can be a mosque, church, Chinese temple, Hindu temple, vihara, or a quiet room. For the mosque, prayer times are calculated from the chosen city and may differ by a few minutes from the official local schedule.

## Local data and security

- `data/office.json` — profile, employees, memory, notes, tasks, meetings.
- `data/config.json` — harnesses, models, endpoints, and local keys.
- `data/workspace/` — employee workspaces, unless you change them.

All of it is in `.gitignore`. Keys are never sent back to the browser and never enter the repo. CLI logins stay with the CLIs; the OpenBot token is read when a task runs and is not stored. To back up, stop the server and copy the `data/` folder.

By default the server only listens on `127.0.0.1`. mexoffice has no login or multi-user support, and employees can run tools on your computer within your permissions — **do not expose this server directly to the internet**.

Upgrading from v0.1: your active provider becomes the main harness and its key carries over; existing employees follow the main harness until you give them a brain of their own.

## Verification

```bash
node scripts/verify.mjs
```

Runs the server with temporary data plus mocks of every HTTP format, fake CLIs, and a fake OpenBot, then checks the empty office, main harness, per-employee brains, the three permission modes, dangerous actions always asking, memory, a mixed-brain meeting, and the absence of the tour recording. Linux/macOS.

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
