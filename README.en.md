# mexoffice v0.1

An isometric virtual office that runs locally on your computer. It starts **empty**: no employees, tasks, meeting minutes, or notes. You choose each character, name them, and write their job description for your own work.

Versi Bahasa Indonesia: [README.md](README.md)

## What v0.1 includes

- A complete isometric office with work areas, labs, robotics, meeting rooms, a control room, servers, an atrium, a studio, a lounge, and a team meeting room.
- A rear wing with a universal worship room, gym, swimming pool, and rooftop garden.
- 360° camera interiors for the rooms.
- A day-night cycle that follows your real clock.
- A character library containing Robot Muse and seven other characters, all without employee names or built-in job descriptions.
- Uploads for employee characters and your own character.
- Employees you can chat with, assign text tasks to, and bring into meetings based on the job descriptions you wrote.
- Locally stored sticky notes, tasks, and meeting minutes.
- Direct providers: **OpenAI, Anthropic, Gemini, and OpenRouter**.
- Office or single-room tour recording, up to 90 seconds, targeting a file below 25 MB.
- A worship room that can be a mosque, church, Chinese temple, Hindu temple, Buddhist temple, or quiet room. The mosque calculates prayer times for the selected city.

## Run it

Requirements:

- Node.js 18 or newer.
- A modern browser. The 360° interiors and tour recording need WebGL/MediaRecorder; a recent Chrome or Safari is recommended.

The browser bundle is included, so using v0.1 does **not** require `npm install`.

```bash
git clone https://github.com/duero003/mexoffice.git
cd mexoffice
npm start
```

Or directly:

```bash
node server.mjs
```

Then open:

```text
http://127.0.0.1:4173
```

Keep the terminal running while you use the office. Press `Ctrl+C` to stop.

If port 4173 is busy:

```bash
PORT=4174 npm start
```

In Windows PowerShell:

```powershell
$env:PORT=4174; npm start
```

## 1. Configure a provider

Click **Provider** at the top of the office and choose one:

| Provider | Default base URL |
| --- | --- |
| OpenAI | `https://api.openai.com/v1` |
| Anthropic | `https://api.anthropic.com/v1` |
| Gemini | `https://generativelanguage.googleapis.com/v1beta` |
| OpenRouter | `https://openrouter.ai/api/v1` |

Enter:

1. The **API key** from your account.
2. The exact **model** name from your provider.
3. A **base URL** only if you use your own gateway or server. Otherwise, keep the default.
4. Click **Jadikan aktif** if this is the provider you want to use.
5. Click **Tes koneksi**, then **Simpan pengaturan**.

The interface is currently in Indonesian. mexoffice deliberately does not lock in a default model name because model names change. The connection test sends one very short prompt and may use a small amount of provider quota.

The local server stores API keys in `data/config.json`. That file is covered by `.gitignore`, and the key is never sent back to the browser after saving. You can also use a `.env` file based on `.env.example`, but never commit a real `.env`.

## 2. Add employees and job descriptions

Click **Tambah karyawan** in the starter guide or open **Tim**.

1. Choose Robot Muse/Character 1–7 from the library, or upload your own image.
2. Enter the employee's name.
3. Enter a title if you want one.
4. Write the job description: responsibilities, expected output, response style, and limits.
5. Click **Masukkan ke kantor**.

Example job description:

```text
Handle administration, clean up meeting notes, and create follow-up
lists. Answer briefly, group work by priority, and always ask when a
date or owner is unclear.
```

A character only becomes an employee after this step. The same name and job description are used for chat, tasks, and meetings. Employees can be edited or removed from the team panel.

Version 0.1 supports up to **8 employees**, matching the employee chairs in the meeting room.

For uploads, a full-body single character with a transparent background works best, preferably PNG or WebP. Images are downscaled automatically and stored locally. A GIF becomes a still image.

## 3. Use the office

- Drag to move the camera.
- Click the floor to walk.
- Click the same room three times quickly to zoom into it, then choose **Masuk** for its 360° interior.
- Click an employee to chat.
- **Tugas** asks one employee for a complete text deliverable.
- **Rapat** gathers every employee and stores the discussion, decisions, and follow-ups.
- **Papan** is the sticky-note board.
- **Karakterku** controls your name, office, generic/uploaded character, worship room, and prayer city.
- **Rekam tur** records the full office or one room.
- Keyboard: WASD/arrow keys to walk, `E` to interact, and `Esc` to go back.

## v0.1 task limits

Chat, tasks, and meetings use your chosen AI provider through the local server. Version 0.1 task results are **text**.

Employees cannot automatically:

- read files on your computer;
- browse the internet;
- create or edit images, video, or audio;
- send messages or email;
- upload, pay, or change another application.

If work needs source material or current data, paste that material into the task. The built-in prompt asks employees to be honest about these limits and not invent sources, numbers, or URLs, but you should still review provider output.

The lab and robotics rooms are visual parts of the office in v0.1. Their monitors do not claim that a text task is operating real equipment.

## Local data and security

The server creates `data/` when data is first saved:

- `data/office.json` — profile, employees, notes, tasks, and meetings.
- `data/config.json` — providers, models, base URLs, and local API keys.

Both are covered by `.gitignore`. To back up the office, stop the server and copy `data/` somewhere safe. Never share `data/config.json` or `.env`.

By default, the server only listens on `127.0.0.1`. mexoffice v0.1 has no login or multi-user support, so **do not expose it directly to the internet** without additional authentication and protection.

## Tour recording

Available durations are 20, 35, 60, and 90 seconds. Bitrate adapts to the duration and targets a file below 25 MB. After recording, the UI shows the actual file size; browser encoders can vary slightly by device. The video has no audio, and the control panels are not included in the file.

## Rebuild from source

Regular users do not need this. To change the TypeScript/React source, install Bun, then run:

```bash
bun install
bun run typecheck
bun run build
npm start
```

Source lives in `src/`, the dependency-free local runtime server is `server.mjs`, and the ready-to-run bundle is in `public/`. Library sprites are embedded as base64 in `src/assets.ts` so the package remains text-only.

## v0.1 notes

- One local office, one user, up to 8 employees.
- You choose the provider and model; API costs belong to your account.
- No file access, browsing, external tools, or file deliverables from tasks.
- Prayer times are astronomical calculations from city-centre coordinates and may differ by a few minutes from local official schedules.
- The starting data is genuinely empty. There are no built-in employees, job descriptions, tasks, minutes, notes, or API keys.

## License

You may use mexoffice for yourself or your own organization's internal needs and modify it for your own needs. **You may not sell it**, rent it out, sublicense it, or include it in a paid product or service.

See [LICENSE](LICENSE) for the full terms.
