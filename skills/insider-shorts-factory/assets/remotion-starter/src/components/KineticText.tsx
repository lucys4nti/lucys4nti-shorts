import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { KineticWord, ThemeConfig } from "../types";

interface KineticTextProps {
  words: KineticWord[];
  theme: ThemeConfig;
  durationInFrames: number;
  fontSize?: number;
  align?: "center" | "left";
  maxWidth?: number;
}

/**
 * Progressive kinetic typography matching InsiderForce:
 * - Unspoken words appear muted gray, snapping to crisp bold black as spoken.
 * - Mixes regular lowercase connectors with ALL-CAPS bold emphasis & dark pills.
 */
export const KineticText: React.FC<KineticTextProps> = ({
  words,
  theme,
  durationInFrames,
  fontSize = 62,
  align = "center",
  maxWidth = 920,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const currentSec = frame / fps;
  // Leave a small 12% tail margin so the last word lights up before the cut
  const activeSpanSec = Math.max(0.4, (durationInFrames / fps) * 0.85);

  // Group words into explicit lines based on `lineBreakAfter`
  const lines: KineticWord[][] = [[]];
  words.forEach((w) => {
    lines[lines.length - 1].push(w);
    if (w.lineBreakAfter) {
      lines.push([]);
    }
  });

  let runningIndex = 0;

  return (
    <div
      style={{
        width: "100%",
        maxWidth,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        alignItems: align === "center" ? "center" : "flex-start",
        gap: 10,
        fontFamily: theme.fontFamily,
      }}
    >
      {lines.map((line, lineIdx) => {
        if (line.length === 0) return null;
        return (
          <div
            key={lineIdx}
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: align === "center" ? "center" : "flex-start",
              alignItems: "baseline",
              gap: "14px 16px",
              lineHeight: 1.08,
            }}
          >
            {line.map((word) => {
              const idx = runningIndex++;
              const autoStartSec = (idx / Math.max(1, words.length)) * activeSpanSec;
              const triggerSec = word.startSec ?? autoStartSec;
              const triggerFrame = triggerSec * fps;

              const progress = spring({
                frame: frame - triggerFrame,
                fps,
                config: { damping: 18, stiffness: 280, mass: 0.6 },
              });

              const isActive = currentSec >= triggerSec;
              const variant = word.variant ?? "regular";

              const scale = interpolate(progress, [0, 1], [0.96, 1]);
              const opacity = isActive
                ? interpolate(progress, [0, 1], [0.45, 1])
                : 0.38;

              const baseColor =
                variant === "accent"
                  ? theme.accentColor
                  : variant === "pill"
                    ? "#FFFFFF"
                    : isActive
                      ? theme.textPrimary
                      : theme.textMuted;

              const computedFontSize =
                variant === "regular" ? fontSize * 0.86 : fontSize;

              const fontWeight =
                variant === "bold" || variant === "accent" || variant === "pill"
                  ? 800
                  : 500;

              return (
                <span
                  key={idx}
                  style={{
                    display: "inline-block",
                    fontSize: computedFontSize,
                    fontWeight,
                    letterSpacing: variant === "bold" ? "-0.03em" : "-0.02em",
                    color: baseColor,
                    opacity: variant === "pill" ? 1 : opacity,
                    transform: `scale(${scale})`,
                    backgroundColor:
                      variant === "pill"
                        ? isActive
                          ? theme.textPrimary
                          : "#52525B"
                        : "transparent",
                    padding: variant === "pill" ? "6px 20px 10px" : "0",
                    borderRadius: variant === "pill" ? 16 : 0,
                    boxShadow:
                      variant === "pill"
                        ? "0 14px 30px rgba(0,0,0,0.14)"
                        : "none",
                  }}
                >
                  {word.text}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
