# LucyS4nti Shorts — 2.5D Motion-Design Agent Skill

An open-source **Claude Code / Agent Skill** representing the exact **[@LucyS4nti](https://www.youtube.com/@LucyS4nti)** production pipeline for high-retention **2.5D UI motion-design YouTube Shorts**:
- **Remotion React starter** (architectural dot-grid canvas, progressive kinetic typography, floating 2.5D cards, MacBook mockups, starburst portraits, whip/zoom transitions)
- **Automated TTS voiceover & procedural SFX pipeline** (`edge-tts` + `ffmpeg` silence trimming + synthesized `pop`/`whoosh`/`ding` SFX)
- **2-page PDF Field Guide generator** (matching your video's comment-keyword CTA, rendered via headless Chrome + GitHub Pages portal pattern)

---

## Install (Works Across Claude Code, Antigravity, Cursor, Codex & Gemini CLI)

### Option 1 — Universal Skills CLI (`skills.sh`)
```bash
npx skills add lucys4nti/lucys4nti-shorts
```

### Option 2 — Claude Code Plugin Marketplace
```text
/plugin marketplace add lucys4nti/lucys4nti-shorts
/plugin install lucys4nti-shorts@lucys4nti-agent-skills
```

### Option 3 — Manual Copy
Clone or copy `skills/lucys4nti-shorts/` into:
- Workspace scope: `.agents/skills/lucys4nti-shorts/` or `.claude/skills/lucys4nti-shorts/`
- Global scope: `~/.agents/skills/lucys4nti-shorts/` or `~/.claude/skills/lucys4nti-shorts/`

---

## What’s Inside `skills/lucys4nti-shorts/`

```text
skills/lucys4nti-shorts/
├── SKILL.md                          # Step-by-step agent runbook & validation checklist
├── references/
│   ├── visual-style-guide.md         # 2.5D UI palette, safe margins, transitions, scene types
│   ├── script-formula.md             # 0-3s hook, retention cadence & comment-CTA structure
│   └── lead-magnet-spec.md           # 2-page Field Guide PDF & GitHub Pages sharing spec
├── scripts/
│   ├── generate_audio.py             # Portable edge-tts + ffmpeg silence-trim + SFX generator
│   └── generate_pdf_guide.py         # Portable Chrome headless 2-page PDF generator
└── assets/
    └── remotion-starter/             # Ready-to-copy Remotion 4.x TypeScript starter project
```

## Example Usage Prompt
Once installed, just ask your coding agent:
> *"Use the `lucys4nti-shorts` skill to create a 35-second YouTube Short on the Top 3 Open-Source Local LLM Tools, render the MP4 with voiceover + SFX, and generate a matching 2-page PDF field guide."*

---

## License
MIT — free to customize for your own YouTube Shorts, Reels, or TikTok channels. Created by [@LucyS4nti](https://www.youtube.com/@LucyS4nti).
