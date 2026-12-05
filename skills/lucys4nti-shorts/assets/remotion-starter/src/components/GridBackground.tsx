import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { ThemeConfig } from "../types";

interface GridBackgroundProps {
  theme: ThemeConfig;
}

/**
 * Architectural studio canvas replicating the InsiderForce off-white dotted/crosshair grid
 * with soft top/bottom edge fade and bottom-center watermark.
 */
export const GridBackground: React.FC<GridBackgroundProps> = ({ theme }) => {
  const frame = useCurrentFrame();
  // Subtle micro-drift so the canvas feels alive without distracting the viewer
  const driftY = interpolate(frame % 600, [0, 600], [0, 96]);

  const cellSize = 96;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.canvasBg,
        overflow: "hidden",
      }}
    >
      {/* Architectural Grid Layer */}
      <svg
        width="100%"
        height="120%"
        style={{
          position: "absolute",
          top: -96 + driftY * 0.25,
          left: 0,
          opacity: 0.78,
        }}
      >
        <defs>
          <pattern
            id="insider-arch-grid"
            width={cellSize}
            height={cellSize}
            patternUnits="userSpaceOnUse"
          >
            {/* Thin architectural grid lines */}
            <path
              d={`M ${cellSize} 0 L 0 0 0 ${cellSize}`}
              fill="none"
              stroke={theme.gridColor}
              strokeWidth="1.2"
            />
            {/* Intersection dot */}
            <circle cx="0" cy="0" r="2.6" fill="#D4D4D8" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#insider-arch-grid)" />
      </svg>

      {/* Soft studio radial vignette fading the grid cleanly near edges */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 85% 65% at 50% 48%, rgba(247,247,247,0) 45%, ${theme.canvasBg} 96%)`,
          pointerEvents: "none",
        }}
      />

      {/* Subtle top & bottom clean fades for YouTube Shorts UI breathing room */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 220,
          background: `linear-gradient(to bottom, ${theme.canvasBg} 15%, rgba(247,247,247,0) 100%)`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 300,
          background: `linear-gradient(to top, ${theme.canvasBg} 25%, rgba(247,247,247,0) 100%)`,
          pointerEvents: "none",
        }}
      />

      {/* Centered bottom watermark above YouTube handle area */}
      {theme.watermark ? (
        <div
          style={{
            position: "absolute",
            bottom: 185,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: theme.fontFamily,
            fontSize: 34,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            color: "rgba(17, 17, 17, 0.16)",
            userSelect: "none",
          }}
        >
          {theme.watermark}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
