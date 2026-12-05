import { ShortConfig } from "../types";

export const DEMO_SHORT: ShortConfig = {
  id: "InsiderShort",
  fps: 30,
  width: 1080,
  height: 1920,
  theme: {
    canvasBg: "#F7F7F7",
    gridColor: "#E4E4E7",
    textPrimary: "#111111",
    textMuted: "#9CA3AF",
    accentColor: "#D97757",
    watermark: "@yourchannel",
    fontFamily:
      "'Inter', 'SF Pro Display', 'Segoe UI', system-ui, -apple-system, sans-serif",
  },
  scenes: [
    {
      id: "scene-1-hook",
      type: "hook-device",
      durationSec: 3.5,
      transition: "pop-zoom",
      words: [
        { text: "The secret", variant: "regular" },
        { text: "BEHIND TOP", variant: "bold", lineBreakAfter: true },
        { text: "AI agents", variant: "regular" },
        { text: "ISN'T THE MODEL", variant: "pill" },
      ],
      screenTitle: "Agent = LLM + Harness",
      screenSubtitle: "Same model · 10x better output",
      floatingBadges: ["Memory", "Tools / MCP", "Loop"],
      showLoadingBar: false,
    },
    {
      id: "scene-2-bullets",
      type: "bullets-compare",
      durationSec: 3.5,
      transition: "whip-up",
      words: [
        { text: "An LLM alone", variant: "regular" },
        { text: "is just a", variant: "regular", lineBreakAfter: true },
        { text: "BRAIN WITH NO HANDS", variant: "accent" },
      ],
      bullets: [
        { text: "The model reasons" },
        { text: "The HARNESS executes", highlight: true },
        { text: "Terminal, files & tests" },
      ],
    },
    {
      id: "scene-3-cta",
      type: "cta-end",
      durationSec: 3.0,
      transition: "whip-left",
      words: [
        { text: "Want the", variant: "regular" },
        { text: "FULL GUIDE?", variant: "bold" },
      ],
      keyword: "GUIDE",
      subtext: "Comment this word for the 2-page PDF & links",
    },
  ],
};
