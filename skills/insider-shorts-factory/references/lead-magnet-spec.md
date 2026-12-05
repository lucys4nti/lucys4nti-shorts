# 2-Page PDF Field Guide & GitHub Portal Spec

When a Short uses a comment-keyword CTA, deliver real value with a clean 2-page PDF Field Guide + searchable GitHub Pages hub.

## 2-Page PDF Structure
- **Page 1 (Strategy & Links):** Header pills (`@YourChannel · Field Guide #NN` + `KEYWORD`), Title/Subtitle, **Why This Matters** technical briefing, **Comparison at a Glance** 4-column table, and **Verified Links & Repositories** cards.
- **Page 2 (Execution & Defense):** **4-Step Quickstart**, dark macOS-dot **Commands & Quick Config** block, **Common Pitfalls to Avoid**, and **30-Second Audit Checklist**.

## Headless Chrome PDF Rules
- Set `@page { size: A4; margin: 0; }` and wrap each page in `.page { width: 210mm; min-height: 297mm; padding: 12mm 14mm; }` with `.page-break` between Page 1 and Page 2 so the dot-grid fills edge-to-edge.
- Always pass an isolated `--user-data-dir` per worker when running Chrome headless in parallel to avoid profile lock collisions.

## GitHub Sharing Repo Pattern
- Keep the public guides repo separate from your Remotion render workspace (no `node_modules/` or `out/*.mp4`).
- Include: `README.md` (keyword lookup table), `guides/*.md`, `pdfs/*.pdf`, `INDEX.json` (for n8n/bot auto-replies), and `docs/index.html` (searchable GitHub Pages portal with `#KEYWORD` anchors).
