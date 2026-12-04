# WeftCut marketing site — shared fact sheet & content spec

This file records the product facts and content spec for the selected site. Facts here
come from the WeftCut product repository. Do not invent features.

## Product facts

- Name: **WeftCut** — "A cross-platform desktop video editor where AI agents are first-class citizens."
- One-liner: Connect Claude, Cursor, or any MCP client — and audit its edits to your timeline live.
- Core differentiator (THE story): most editors bolt AI on as a feature. WeftCut
  exposes the editor *as* a tool surface — a localhost MCP server (streamable
  HTTP) with the full catalog of editing tools. The intelligence lives outside;
  the app bundles no models. **Everything an agent can do, you can do** — it is
  also a complete editor for humans.
- Working principle: **the agent does the work, the human audits it.** Handing
  the timeline to an agent only pays off if checking its work is cheaper than
  doing it by hand, so review is part of the editor. Timeline diff and Tacks
  exist for this reason; any page that describes agent editing should say how
  the user reviews the result, not only that edits are visible or undoable.
- Repo: https://github.com/WeftCut/WeftCut (link in nav + footer + OSS section)
- License: MIT (app); bundles FFmpeg (LGPL decode libs / GPL CLI sidecar).
- Platform: desktop, cross-platform (macOS / Windows / Linux), Electron shell.
- Minimum OS for the release builds: Windows 10 (x64); macOS 13 on Apple Silicon
  (Electron 44's floor); x86_64 Linux with glibc 2.28 (the app's
  `GLIBC_FLOOR`, enforced at pack time). Name only Ubuntu 22.04 as the example
  distro: it is the one the Linux build has actually been tested on.

## Agent capability (section 1 — hero story)

- Built-in MCP server, streamable HTTP on `127.0.0.1:<port>/mcp`, bearer-token
  auth, DNS-rebinding protection, localhost only.
- A growing MCP catalog: place/trim/split clips,
  `auto_split_by_shot`, `detect_pauses` / `remove_pauses`, restyle titles, keyframes with easing,
  effect chains, groups, markers, captions (`apply_subtitles` SRT/VTT/ASS),
  motifs, checkpoints, undo/redo, Tacks (`create_tacks`), `render_frames`,
  `check_composition`, export (`start_export`). There is no `dry_run`: a call
  commits whole or is refused whole, and a refusal names its cause.
- `begin_agent_session` starts a work session for a batch: a Pre-agent
  checkpoint, the review baseline pinned to it, the switch to Agent view
  (preview, compact timeline, Agent panel with Activity / Tacks / Changes) and,
  by default, a lock on the user's undo with the reason shown; Unlock is the
  user's. Every agent call is recorded in Activity and tagged in history.
- Edits land in the UI in real time — the human keeps editing alongside.
- When a session ends the app checks the cut against craft rules with a right
  answer (title hold, caption line length, text off-screen…) and hands
  `hard`/`warning` findings back to the agent once. Nothing blocks the user.
- Styles: a project's `TASTE.md` (in the project folder; the app only reads it)
  selects a style package — built-in `weftcut-default` or `clipping`, or the
  user's own — and overrides its tokens (palette, fonts, text roles, captions,
  Motif props). New text, captions and Motifs take the tokens at creation;
  `restyle_to_taste` resets placed layers. Built-in Motifs: Lower Third,
  Countdown, Text FX, and the clipping set (Headline, Stamp, Paper, Sticker).
- A Motif an agent writes is a project Motif: it lives in the project folder,
  plays at once, and each revision is an undoable edit. Saving it to the
  library is a proposal (`install_motif`) the user approves or rejects in the
  Motifs panel. Do not call it a draft.
- Timeline diff compares the current project with its review baseline (project
  opening or last Approve all). Added, removed and modified entities have
  before/after details and timeline highlights. Agent changes are the default;
  the user can include their own. Approve all advances the whole baseline;
  Revert all restores it as one undoable edit. Both include the user's changes.
- Tacks are temporary review items over time ranges: notes, issues or questions
  an agent creates for the user. They appear in the panel and review lane,
  follow their covered content, and become outdated when playback in the range
  changes across any track. Users can resolve, dismiss or convert to a marker;
  agents can read statuses and receive feedback about affected open Tacks.
  On main but not in 0.9.0 (keep off the site until a release ships it): the
  user creates Tacks too (N + drag) and either side replies in a thread.
- Activity, review baseline and Tacks last only for the current project opening.
  Tacks are not saved or exported and their management does not enter undo.
- Review example: ask for Tacks on candidate pauses, review the passages, tell
  the agent which to cut, then inspect Timeline diff and approve or revert.
- Optional analysis: local shot/pause detection and frame comparison;
  transcription and scene description use downloaded local engines or configured
  cloud providers. The installer includes no model weights. Cloud analysis sends
  requested audio or frames to the chosen provider. That is the user's own
  configuration, not something WeftCut does: copy may say plainly that WeftCut
  uploads nothing, and need not restate the cloud option each time.
- Export: from the app's export dialog, or by an agent (`start_export`, presets,
  status with the finished output path). Both share one job queue.
- Recommended connection: stdio through the `weftcut` command the app installs
  (`weftcut mcp`, since 0.8), which follows app restarts, port changes and token
  rotation, and can start the app when it is closed. Settings → Agent supplies
  a "Copy setup prompt" the agent configures itself from, and per-client
  configuration. HTTP-direct is the fallback:

```json
{
  "mcpServers": {
    "weftcut": {
      "url": "http://127.0.0.1:50831/mcp",
      "headers": { "Authorization": "Bearer <token>" }
    }
  }
}
```

## NLE capability (section 2 — proof it's a real editor)

- A/B-roll timeline with filmstrips and waveforms; frame-aligned editing with
  SMPTE timecode; blade/trim/move; cross-track groups with auto-paired A/V.
- Keyframes with bézier easing and an in-timeline curve editor.
- Effects: per-clip chains (blur, chroma key with live eyedropper).
- Titles & captions: styled text layers; SRT/VTT/ASS import as editable caption
  layers; corpus-wide restyle in one undo step.
- Motifs: parameterized motion graphics (titles, 2D drawings, 3D scenes) rendered
  pixel-identically in preview and export.
- Audio: role-based mixing (dialogue/music/effects), gain, pan, fades,
  sample-accurate export via Rust mixer.
- Preview: PixiJS v8 + WebCodecs compositing, Rust decode engine, optional
  proxies, dropped-frame transport indicator.
- Export: H.264 / HEVC / AV1 up to 10-bit, ProRes/DNxHR, hw/sw encoders,
  streamed muxing; export ranges.
- Find anything: Ctrl+K palette over commands/media/clips/captions/markers
  (with pinyin support).

## How it's built (small section)

Electron + React 19 · PixiJS v8 + WebCodecs · Rust core via napi-rs (decode,
audio, jobs, media analysis) · FFmpeg (LGPL in-process decode, GPL CLI encode) ·
mediabunny containers · MCP over streamable HTTP.

## Voice & tone

- **Product page, not tech report.** Surface capabilities only — what the user
  can do, never how it's implemented. No tool/function names, no protocol
  plumbing (tokens, ports, localhost servers), no tech-stack section in visible
  copy. Allowed because users look for them: export formats (H.264/HEVC/AV1/
  ProRes, 10-bit), platforms, MIT/free, "MCP" as a one-word open-standard
  mention, Claude/Cursor as examples.
- Confident, precise, engineer-to-engineer. No hype adjectives. Short sentences.
- Show, then tell: every claim pairs with real footage.
- **Exception — the hero session replay.** The demo terminal is an agent-CLI
  replay of the real session: it shows the actual tool names, compacted args
  (µs→s, ids dropped), ✓/✗ status and latency, plus the agent's own narration
  lines. Authenticity IS the point there — errors and recoveries stay in.
  Everywhere else the no-tool-names rule still applies.
- English copy. Code identifiers in monospace.

## Required blocks (each variant interprets freely)

1. Nav: wordmark + anchor links + GitHub link w/ star icon.
2. Hero: headline, subhead, primary CTA (GitHub), secondary CTA (Docs), hero
   media (agent demo video) — paired with the synced replay of the real
   `assets/agent-session.json` transcript, drawn the way Claude Code's terminal
   draws it (`>` brief, `⏺` messages and tool calls, `⎿` results, errors and
   the closing summary; click any line to seek).
3. "Agent-native" section: the differentiator as product promises — capability
   first (example prompts, the editing vocabulary, live edits on the real
   timeline), the connect-in-a-minute promise kept to one line (Settings →
   Agent, copy, paste — never a step-by-step walkthrough), you audit the work
   (Timeline diff, Tacks; checkpoint + undo underneath), it can look and listen
   (optional shot/pause/transcription). No JSON snippet, no tool counts.
4. "A complete NLE" section: feature grid with real screenshots/clips.
5. "At the speed of ideas" epilogue: an outcome-led product close built around
   momentum, focus, and control. Close with a two-column product CTA and a
   prominent "Open source · MIT" philosophy card; do not include install, build,
   or usage instructions.
6. Footer: GitHub, docs (link repo /docs), license note, copyright 2026 WeftCut contributors.

## SEO/GEO requirements

- Static HTML, generated localized pages, semantic tags (header/main/section/article/footer,
  one h1, descriptive h2s), fast: no frameworks, vanilla JS only.
- `<title>` + meta description per page; Open Graph + Twitter card meta (use
  assets/shots/editor-hero.png as og:image); canonical link.
- JSON-LD `SoftwareApplication` schema (name, description, applicationCategory
  "MultimediaApplication", operatingSystem "macOS, Windows, Linux", offers free,
  license MIT, url = repo).
- A visible FAQ section (3-5 Q&As, e.g. "Is WeftCut free?", "Which agents can I
  connect?", "Does it work without an agent?", "What platforms?") — good for GEO.
- robots.txt + sitemap.xml at site root (homepage and documentary pages in both languages).
- Images: width/height attrs, lazy loading below the fold, descriptive alt text.
- Videos: muted+playsinline+loop for ambient, controls for demos, poster attr.

## Brand tokens

- Icon colors: #6696E6 (primary blue), #5B7196 (slate blue).
- App dark palette (from ui-tokens.md): bg #0c0e12, card #111419, popover #1c2028,
  sunken #08090b, raised #181c23, track lane #14171d, border-soft #252a34,
  border #363e4b, ring/accent #3b82f6, success #46c46a, warning #f0a020,
  keyframe-yellow #facc15, destructive #f87171. Radius: 4/6/8px.
- App font stack: UI sans (Inter-ish); use system stacks or self-host nothing —
  system-ui is fine; mono: ui-monospace/SFMono.

## Assets (all under assets/)

- assets/video/agent-session.mp4 (+ .webm, poster agent-session-poster.jpg):
  full agent demo — one real MCP session ("Aurora Ridge" teaser: canvas-art
  footage aurora/ridgeline/lakeside/embers), CDP screen capture of the live
  app, idle time between calls cut; ends with the finished cut playing back.
- assets/video/nle-tour.mp4 (+ .webm, poster): human NLE interactions (~74s) on
  the Aurora Ridge demo project, recaptured 2026-12-04 on app main over a CDP
  screencast — playback, ruler scrub, zoom, pre-compose into a Group (open it,
  then undo), blade split, trim, keyframe lane, effect chain, Ctrl-K to the
  export dialog. Two stretches of an internal "decode resolution" status-bar
  line were covered with the status line shown just before them.
- assets/agent-session.json: the real session transcript in terminal shape
  (prompt, agent messages, every tool call with its MCP display name, raw
  params and clipped `⎿` result, errors, closing summary) with timestamps
  remapped to the compressed video timeline.
- assets/shots/*.webp: 1600×852 screenshots. Recaptured 2026-12-04 on app main
  (2370f0001) with `npm run shots` from one invented demo project, "Aurora
  Ridge" (procedurally rendered footage, scripted captions, a "Demo agent" MCP
  client for the agent edits): editor-hero, timeline-closeup (1554×300 crop),
  curve-editor, effects, captions, mixer, search-palette, export, and
  agent-review (Agent view, Changes tab). The older captures (connect-agent,
  motif-live, agent-mode, eyedropper, timeline-review.png) were removed with
  this refresh: nothing referenced them.
- assets/video/motif-portrait.mp4 (+ motif-portrait-poster.jpg): 4.8-second
  excerpt (10.25–15.05 s) from the existing WeftCut 能力展示 project export.
  A 2D portrait draws stroke by stroke, including hair and accessories.
  Silent H.264, 1280×720 at 60 fps. Plays once in Scene 02, with controls and replay.
  The original Motif exposes stroke color/weight, outline/details and draw_seconds.
- assets/shots/motif-portrait-controls.png: user-supplied 303×266 screenshot
  of the WeftCut Attribute panel's Props section for the showcase portrait.
  Shows Accent, Caption, Detail Mode, Draw Seconds (4.2), Stroke Color
  (#8c9eff), and Stroke Width (8). Scene 02 displays this actual editable
  parameter panel with click-to-enlarge, rather than rendered variants.
- assets/video/motif-showcase.mp4 (+ poster): archived Text FX / lower-third /
  countdown example; no longer the homepage showcase.
- assets/shots/motif-text-fx.png: transparent frame retained from the real Motif
  capture path.
- assets/icon.svg: the app icon (copy from repo).
- assets/editor.png, assets/agent-edit.gif, assets/search-palette-doc.png: copies of
  the repo's docs/assets images (already public in the README).

## Final design

**"Cinematic Timeline" (SELECTED — now the site root, `index.html`).** Film-editor
romance: Georgia serif display headlines with letterspaced small-caps kickers,
hairline film-ruler dividers, SCENE-numbered sections. Hero: centered copy, then
the agent demo as one unit — bare frameless video (left) beside the synced
action terminal (right), both at matched height in a fixed 2.92:1 unit on desktop.
Opening Scene (agent demo) → Scene 01 agent-native → Scene 02 Motifs / code as
motion → Scene 03 "the human cut" (nle-tour) → Epilogue "at the speed of ideas"
product finale → Post-credits FAQ.
