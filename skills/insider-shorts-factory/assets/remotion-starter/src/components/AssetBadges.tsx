import React from "react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ThemeConfig } from "../types";

interface StarburstPortraitProps {
  portraitSrc?: string;
  starburstColor?: string;
  badgeLabel?: string;
}

/**
 * High-contrast B&W cutout portrait layered over an orange vector starburst,
 * replicating InsiderForce's signature Hook #1 aesthetic.
 */
export const StarburstPortrait: React.FC<StarburstPortraitProps> = ({
  portraitSrc,
  starburstColor = "#D97757",
  badgeLabel,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.9 },
  });

  const spin = interpolate(frame, [0, 180], [0, 35]);
  const scale = interpolate(pop, [0, 1], [0.72, 1]);

  // Build 16-point starburst polygon points
  const points: string[] = [];
  const spikes = 16;
  const cx = 260;
  const cy = 260;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? 245 : 155;
    const angle = (i * Math.PI) / spikes;
    points.push(
      `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`,
    );
  }

  return (
    <div
      style={{
        position: "relative",
        width: 520,
        height: 520,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${scale})`,
      }}
    >
      {/* Rotating Terracotta Starburst */}
      <svg
        width={520}
        height={520}
        viewBox="0 0 520 520"
        style={{
          position: "absolute",
          transform: `rotate(${spin}deg)`,
          filter: "drop-shadow(0 24px 45px rgba(217, 119, 87, 0.28))",
        }}
      >
        <polygon points={points.join(" ")} fill={starburstColor} />
      </svg>

      {/* B&W High-Contrast Cutout Circle / Portrait */}
      <div
        style={{
          width: 340,
          height: 340,
          borderRadius: "50%",
          overflow: "hidden",
          border: "8px solid #FFFFFF",
          boxShadow: "0 26px 60px rgba(0,0,0,0.22)",
          backgroundColor: "#18181B",
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {portraitSrc ? (
          <Img
            src={
              portraitSrc.startsWith("http")
                ? portraitSrc
                : staticFile(portraitSrc)
            }
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "grayscale(100%) contrast(1.28)",
            }}
          />
        ) : (
          /* Clean stylized monochrome silhouette placeholder when no photo is provided */
          <svg width="240" height="240" viewBox="0 0 240 240" fill="none">
            <circle cx="120" cy="86" r="46" fill="#E4E4E7" />
            <path
              d="M36 228C36 177.19 73.608 140 120 140C166.392 140 204 177.19 204 228"
              fill="#E4E4E7"
            />
          </svg>
        )}
      </div>

      {/* Die-cut sticker pill badge */}
      {badgeLabel ? (
        <div
          style={{
            position: "absolute",
            bottom: 24,
            backgroundColor: "#111111",
            color: "#FFFFFF",
            padding: "12px 26px",
            borderRadius: 999,
            border: "4px solid #FFFFFF",
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: "0.02em",
            boxShadow: "0 16px 32px rgba(0,0,0,0.22)",
            transform: "rotate(-3deg)",
          }}
        >
          {badgeLabel}
        </div>
      ) : null}
    </div>
  );
};

interface IconBadgeProps {
  label: string;
  subLabel?: string;
  theme: ThemeConfig;
}

export const IconBadge: React.FC<IconBadgeProps> = ({
  label,
  subLabel,
  theme,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 240 },
  });

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 18,
        padding: "18px 32px",
        borderRadius: 999,
        backgroundColor: "#FFFFFF",
        boxShadow:
          "0 24px 50px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.05)",
        transform: `scale(${interpolate(pop, [0, 1], [0.8, 1])})`,
        fontFamily: theme.fontFamily,
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 16,
          backgroundColor: theme.accentColor,
          color: "#FFFFFF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 900,
          fontSize: 28,
        }}
      >
        ✦
      </div>
      <div>
        <div
          style={{
            fontSize: 32,
            fontWeight: 800,
            color: theme.textPrimary,
            lineHeight: 1.1,
          }}
        >
          {label}
        </div>
        {subLabel ? (
          <div style={{ fontSize: 21, color: "#6B7280", fontWeight: 500 }}>
            {subLabel}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export const ConnectorArrow: React.FC<{ color: string; height?: number }> = ({
  color,
  height = 110,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const draw = spring({
    frame: frame - 4,
    fps,
    config: { damping: 20, stiffness: 180 },
  });

  const lineLen = height * draw;

  return (
    <svg width="40" height={height} viewBox={`0 0 40 ${height}`}>
      <line
        x1="20"
        y1="0"
        x2="20"
        y2={Math.max(0, lineLen - 14)}
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="10 10"
      />
      <polygon
        points={`8,${lineLen - 16} 32,${lineLen - 16} 20,${lineLen}`}
        fill={color}
        opacity={draw}
      />
    </svg>
  );
};

interface MacbookMockupProps {
  screenTitle: string;
  screenSubtitle: string;
  floatingBadges: string[];
  showLoadingBar?: boolean;
  theme: ThemeConfig;
}

export const MacbookMockup: React.FC<MacbookMockupProps> = ({
  screenTitle,
  screenSubtitle,
  floatingBadges,
  showLoadingBar,
  theme,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame: frame - 3,
    fps,
    config: { damping: 16, stiffness: 190 },
  });

  const pct = Math.round(
    interpolate(frame, [6, 52], [18, 98], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  return (
    <div
      style={{
        position: "relative",
        width: 820,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `translateY(${interpolate(enter, [0, 1], [70, 0])}px) scale(${interpolate(enter, [0, 1], [0.9, 1])})`,
        fontFamily: theme.fontFamily,
      }}
    >
      {/* Floating fanned badges around the laptop */}
      {floatingBadges.map((badge, i) => {
        const badgeSpring = spring({
          frame: frame - (8 + i * 5),
          fps,
          config: { damping: 14, stiffness: 220 },
        });
        const isLeft = i % 2 === 0;
        const xOffset = isLeft ? -355 : 355;
        const yOffset = -42 + i * 145;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: yOffset,
              left: "50%",
              transform: `translateX(calc(-50% + ${xOffset * badgeSpring}px)) rotate(${isLeft ? -5 : 5}deg) scale(${badgeSpring})`,
              backgroundColor: "#FFFFFF",
              padding: "14px 24px",
              borderRadius: 18,
              boxShadow:
                "0 22px 46px rgba(0,0,0,0.14), 0 0 0 1px rgba(0,0,0,0.05)",
              fontSize: 25,
              fontWeight: 800,
              color: theme.textPrimary,
              zIndex: 5,
              whiteSpace: "nowrap",
            }}
          >
            <span style={{ color: theme.accentColor, marginRight: 8 }}>●</span>
            {badge}
          </div>
        );
      })}

      {/* Laptop Lid / Screen */}
      <div
        style={{
          width: 680,
          height: 410,
          backgroundColor: "#0F0F12",
          borderRadius: "24px 24px 8px 8px",
          padding: 18,
          boxShadow: "0 36px 80px rgba(0,0,0,0.22)",
          border: "2px solid #27272A",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 12,
            background: "linear-gradient(160deg, #18181B 0%, #09090B 100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 36,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: 42,
              fontWeight: 800,
              color: "#FFFFFF",
              letterSpacing: "-0.02em",
            }}
          >
            {screenTitle}
          </div>
          <div
            style={{
              marginTop: 12,
              fontSize: 24,
              color: "#A1A1AA",
            }}
          >
            {screenSubtitle}
          </div>
          {showLoadingBar ? (
            <div style={{ width: "78%", marginTop: 30 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 18,
                  color: "#A1A1AA",
                  fontFamily: "monospace",
                  marginBottom: 8,
                }}
              >
                <span>LOADING...</span>
                <span style={{ color: theme.accentColor }}>{pct}%</span>
              </div>
              <div
                style={{
                  height: 10,
                  borderRadius: 999,
                  backgroundColor: "#27272A",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    backgroundColor: theme.accentColor,
                  }}
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Laptop Base */}
      <div
        style={{
          width: 790,
          height: 22,
          borderRadius: "4px 4px 18px 18px",
          background: "linear-gradient(to bottom, #E4E4E7, #A1A1AA)",
          boxShadow: "0 20px 40px rgba(0,0,0,0.18)",
        }}
      />
    </div>
  );
};
