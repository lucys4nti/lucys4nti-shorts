---
name: insider-shorts-factory
description: >-
  End-to-end production workflow for creating high-retention 2.5D UI motion-design YouTube Shorts, Reels, and TikToks (InsiderForce style) using Remotion, edge-tts voiceovers, procedural SFX, and 2-page PDF lead-magnet field guides. Use when the user asks to create short-form tech, AI, or cybersecurity videos, generate kinetic typography Shorts, build a Remotion video template, or package video resources as PDF guides and a GitHub portal.
---

# Insider Shorts Factory

Produce high-retention **2.5D UI motion-design Shorts** (`1080×1920 @ 30fps`) with synchronized voiceovers, procedural sound effects, and matching **2-page PDF Field Guides**.

Read the files in `./references/` on demand when designing visuals, scripts, or lead-magnet PDFs.

---

## Prerequisites
- **Node.js 20+** (for Remotion 4.x)
- **Python 3.10+** with `edge-tts` (`pip install edge-tts`)
- **FFmpeg** on `PATH` (for silence trimming & audio inspection)
- **Chrome or Chromium** (for Remotion rendering & headless `--print-to-pdf` field guides)

---

## Step-by-Step Workflow

### 1. Bootstrap the Remotion Project (if not already present)
Copy `./assets/remotion-starter/` into the user's target video folder and install dependencies:
```bash
npm install
npm run typecheck
```
- Always customize `theme.watermark` and `theme.accentColor` in `src/data/*.ts`.
- **Important:** Remotion `<Composition id>` values only allow `[a-zA-Z0-9-]` (never underscores `_`).

### 2. Research & Fact-Check Before Writing
- Verify every tool name, GitHub `owner/repo` URL, and CLI command before including it in a Short or PDF guide. Never invent repository paths or stats.
- Keep cybersecurity and OSINT scripts strictly defensive, educational, and scoped to authorized systems.

### 3. Write Script & Storyboard (InsiderForce Formula)
See [script-formula.md](./references/script-formula.md) and [visual-style-guide.md](./references/visual-style-guide.md):
- **0.0s Hook:** Open directly on a contrarian or high-utility claim (`hook-device` or `hook-portrait`) with zero polite intro.
- **Kinetic Typography:** Alternate lowercase `regular` connectors with ALL-CAPS `bold`, `accent`, or dark `pill` keywords.
- **Constant Motion:** Keep each scene ~3–6s (`bullets-compare`, `list-card`, `diagram-flow`).
- **Comment CTA:** End cleanly on `cta-end` with a single uppercase keyword (`HARNESS`, `OSINT`, `DOCKER`, etc.) to drive saves and comments.

### 4. Generate Voiceover & Procedural SFX
Use the portable generator [generate_audio.py](./scripts/generate_audio.py):
- Synthesizes per-scene MP3s via `edge-tts` (`en-US-BrianNeural` or chosen voice, `rate="+18%"`).
- Trims leading/trailing silence with `ffmpeg` (`silenceremove`) so cuts have zero dead air.
- Synthesizes clean `pop.wav`, `whoosh.wav`, and `ding.wav` SFX into `public/sfx/`.
- Outputs `manifest.json` with exact `durationSec = raw_dur + 0.16` per scene so Remotion sequences match speech lengths automatically.

### 5. Typecheck, Render & Visually Spot-Check
1. Run `npm run typecheck` (`tsc --noEmit`).
2. Render a preview still (`npx remotion still src/index.ts <CompId> out/preview.png --frame=55`) and inspect it visually when adding new text lengths or layouts to verify zero overlap and safe Shorts margins (`220px` top, `270px` bottom).
3. Render the final MP4 (`npx remotion render src/index.ts <CompId> out/<slug>.mp4`) and verify both `h264 1080x1920` and `aac 48kHz stereo` streams with `ffmpeg -i out/<slug>.mp4`.

### 6. Generate Matching 2-Page PDF Field Guide (Optional / Recommended)
If the Short includes a comment-keyword CTA, generate a real 2-page PDF Field Guide using [generate_pdf_guide.py](./scripts/generate_pdf_guide.py) (spec in [lead-magnet-spec.md](./references/lead-magnet-spec.md)).
- Always pass an isolated `--user-data-dir` per headless Chrome worker when rendering multiple PDFs in parallel.
- Host PDFs and a searchable `docs/index.html` portal in a dedicated GitHub repository (separate from heavy `node_modules/` and `out/*.mp4` files).

---

## Validation Checklist
- [ ] `tsc --noEmit` passes with exit code `0`.
- [ ] Final MP4 contains both video (`1080×1920`) and audio (`AAC`) streams.
- [ ] Preview frame confirms no UI badge or text clipping inside YouTube Shorts safe zones.
- [ ] Any referenced GitHub/tool links and CLI commands were verified.
